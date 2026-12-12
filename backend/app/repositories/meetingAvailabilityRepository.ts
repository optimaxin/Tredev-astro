import { query, queryOne, withTransaction } from '../core/db.ts';
import type { Executor } from '../core/db.ts';
import { HALF_MS, buildBlocks, halvesForBooking } from '../services/meetingSchedule.ts';
import type { Block, Window } from '../services/meetingSchedule.ts';
import type { ConsultationSlot } from './consultationSlotRepository.ts';

export type MeetingType = 'chat' | 'voice' | 'video' | 'in_person';
export const MEETING_TYPES: readonly MeetingType[] = ['chat', 'voice', 'video', 'in_person'];
// 480 = a full in-person day (8 working hours); online formats are 30 or 60.
export type MeetingDuration = 30 | 60 | 480;

export interface AvailabilityWindow { id: string; astrologerId: number; startAt: number; endAt: number; createdAt: number }
export interface MeetingRate { type: MeetingType; durationMinutes: MeetingDuration; price: number }

interface WindowRow { id: string; astrologer_id: number; start_at: string; end_at: string; created_at: string }
const windowFromRow = (r: WindowRow): AvailabilityWindow => ({
  id: r.id, astrologerId: r.astrologer_id, startAt: Number(r.start_at), endAt: Number(r.end_at), createdAt: Number(r.created_at),
});

// Windows that still have time left (a window that ended is history).
export async function listWindows(astrologerId: number, now: number, executor?: Executor): Promise<AvailabilityWindow[]> {
  const rows = await query<WindowRow>(
    'SELECT * FROM meeting_availability WHERE astrologer_id = $1 AND end_at > $2 ORDER BY start_at ASC',
    [astrologerId, now], executor,
  );
  return rows.map(windowFromRow);
}

export async function insertWindow(w: AvailabilityWindow): Promise<AvailabilityWindow> {
  const row = await queryOne<WindowRow>(
    `INSERT INTO meeting_availability (id, astrologer_id, start_at, end_at, created_at)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [w.id, w.astrologerId, w.startAt, w.endAt, w.createdAt],
  );
  return windowFromRow(row!);
}

export async function deleteWindow(id: string, astrologerId: number): Promise<boolean> {
  const rows = await query('DELETE FROM meeting_availability WHERE id = $1 AND astrologer_id = $2 RETURNING id', [id, astrologerId]);
  return rows.length > 0;
}

export async function listRates(astrologerId: number, executor?: Executor): Promise<MeetingRate[]> {
  const rows = await query<{ type: MeetingType; duration_minutes: number; price: number }>(
    'SELECT type, duration_minutes, price FROM meeting_rates WHERE astrologer_id = $1 ORDER BY type, duration_minutes',
    [astrologerId], executor,
  );
  return rows.map(r => ({ type: r.type, durationMinutes: r.duration_minutes as MeetingDuration, price: Number(r.price) }));
}

// The whole rate card is replaced in one go: a (type, duration) with a null
// price is removed (= not offered), the rest are upserted. Already-paid
// bookings keep the price they were charged — it lives on their slot row.
export async function saveRates(
  astrologerId: number,
  rates: { type: MeetingType; durationMinutes: MeetingDuration; price: number | null }[],
): Promise<MeetingRate[]> {
  await withTransaction(async client => {
    for (const r of rates) {
      if (r.price === null) {
        await query('DELETE FROM meeting_rates WHERE astrologer_id = $1 AND type = $2 AND duration_minutes = $3', [astrologerId, r.type, r.durationMinutes], client);
      } else {
        await query(
          `INSERT INTO meeting_rates (astrologer_id, type, duration_minutes, price) VALUES ($1, $2, $3, $4)
           ON CONFLICT (astrologer_id, type, duration_minutes) DO UPDATE SET price = EXCLUDED.price`,
          [astrologerId, r.type, r.durationMinutes, r.price], client,
        );
      }
    }
  });
  return listRates(astrologerId);
}

// Busy = a half that's already part of a window-based booking, or that falls
// inside any other paid slot (e.g. one created from an approved meeting
// request) — those occupy real calendar time too.
async function loadBusy(astrologerId: number, now: number, executor?: Executor): Promise<(halfStartAt: number) => boolean> {
  const halves = await query<{ start_at: string }>(
    'SELECT start_at FROM meeting_half_hours WHERE astrologer_id = $1 AND start_at >= $2', [astrologerId, now - HALF_MS], executor,
  );
  const taken = new Set(halves.map(h => Number(h.start_at)));
  const slots = await query<{ scheduled_at: string; duration_minutes: number }>(
    `SELECT scheduled_at, duration_minutes FROM consultation_slots
     WHERE astrologer_id = $1 AND booked_by_user_id IS NOT NULL AND scheduled_at + duration_minutes * 60000 > $2
       AND id NOT IN (SELECT slot_id FROM meeting_half_hours WHERE astrologer_id = $1)`,
    [astrologerId, now], executor,
  );
  const intervals = slots.map(s => ({ from: Number(s.scheduled_at), to: Number(s.scheduled_at) + s.duration_minutes * 60_000 }));
  return (h: number) => taken.has(h) || intervals.some(i => h < i.to && h + HALF_MS > i.from);
}

export async function getOpenBlocks(astrologerId: number, now: number, executor?: Executor): Promise<Block[]> {
  const windows = await listWindows(astrologerId, now, executor);
  const isBusy = await loadBusy(astrologerId, now, executor);
  return buildBlocks(windows as Window[], isBusy, now);
}

export async function isBookable(astrologerId: number, startAt: number, durationMinutes: MeetingDuration, now: number): Promise<boolean> {
  return halvesForBooking(await getOpenBlocks(astrologerId, now), startAt, durationMinutes) !== null;
}

// Creates the booked consultation_slots row and claims its halves atomically.
// Returns undefined when the time is no longer free (someone else got there
// first, or staff changed the window) — the caller refunds in that case.
export async function bookMeeting(input: {
  id: string; astrologerId: number; startAt: number; durationMinutes: MeetingDuration; type: MeetingType;
  price: number; userId: string; now: number; bookingDetails: Record<string, unknown> | null;
}): Promise<ConsultationSlot | undefined> {
  return withTransaction(async client => {
    // Serialise bookings per astrologer so the free-check and the inserts
    // below can't interleave with another booking for the same calendar.
    await query('SELECT pg_advisory_xact_lock($1)', [input.astrologerId], client);
    const halves = halvesForBooking(await getOpenBlocks(input.astrologerId, input.now, client), input.startAt, input.durationMinutes);
    if (!halves) return undefined;
    const row = await queryOne<{
      id: string; astrologer_id: number; scheduled_at: string; duration_minutes: number; type: MeetingType; price: string;
      booked_by_user_id: string; booked_at: string; created_at: string; booking_details: Record<string, unknown> | null;
    }>(
      `INSERT INTO consultation_slots (id, astrologer_id, scheduled_at, duration_minutes, type, price, booked_by_user_id, booked_at, booking_details, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $8) RETURNING *`,
      [input.id, input.astrologerId, input.startAt, input.durationMinutes, input.type, input.price, input.userId, input.now,
        input.bookingDetails ? JSON.stringify(input.bookingDetails) : null],
      client,
    );
    for (const h of halves) {
      await query('INSERT INTO meeting_half_hours (astrologer_id, start_at, slot_id) VALUES ($1, $2, $3)', [input.astrologerId, h, input.id], client);
    }
    const r = row!;
    return {
      id: r.id, astrologerId: r.astrologer_id, scheduledAt: Number(r.scheduled_at), durationMinutes: r.duration_minutes,
      type: r.type, price: Number(r.price), bookedByUserId: r.booked_by_user_id, bookedAt: Number(r.booked_at),
      createdAt: Number(r.created_at), bookingDetails: r.booking_details ?? null,
    } as ConsultationSlot;
  });
}
