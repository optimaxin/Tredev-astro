import { query, queryOne } from '../core/db.ts';
import type { ConsultationType } from '../models/types.ts';

export interface MeetingRequest {
  id: string;
  astrologerId: number;
  userId: string;
  requestedAt: number;
  durationMinutes: number;
  type: ConsultationType;
  note: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  confirmedSlotId: string | null;
  staffNote: string | null;
  createdAt: number;
  decidedAt: number | null;
}

export interface MyMeetingRequest extends MeetingRequest {
  astrologerName: string;
  astrologerTitle: string;
}

interface Row {
  id: string; astrologer_id: number; user_id: string; requested_at: string; duration_minutes: number;
  type: ConsultationType; note: string | null; status: MeetingRequest['status']; confirmed_slot_id: string | null;
  staff_note: string | null; created_at: string; decided_at: string | null;
}

const fromRow = (r: Row): MeetingRequest => ({
  id: r.id, astrologerId: r.astrologer_id, userId: r.user_id, requestedAt: Number(r.requested_at),
  durationMinutes: r.duration_minutes, type: r.type, note: r.note, status: r.status,
  confirmedSlotId: r.confirmed_slot_id, staffNote: r.staff_note, createdAt: Number(r.created_at),
  decidedAt: r.decided_at === null ? null : Number(r.decided_at),
});

export async function insertMeetingRequest(input: Omit<MeetingRequest, 'status' | 'confirmedSlotId' | 'staffNote' | 'decidedAt'>): Promise<MeetingRequest> {
  const row = await queryOne<Row>(
    `INSERT INTO astrologer_meeting_requests (id, astrologer_id, user_id, requested_at, duration_minutes, type, note, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [input.id, input.astrologerId, input.userId, input.requestedAt, input.durationMinutes, input.type, input.note, input.createdAt]
  );
  return fromRow(row!);
}

export async function listRequestsForAstrologer(astrologerId: number): Promise<MeetingRequest[]> {
  const rows = await query<Row>(
    'SELECT * FROM astrologer_meeting_requests WHERE astrologer_id = $1 ORDER BY created_at DESC',
    [astrologerId]
  );
  return rows.map(fromRow);
}

export interface MeetingRequestWithUser extends MeetingRequest {
  userName: string;
  userEmail: string;
  userPhone: string | null;
}

// Staff need to know WHO is asking, not just the bare request — a plain
// user_id is useless for actually following up on an approval/rejection.
export async function listRequestsForAstrologerWithUser(astrologerId: number): Promise<MeetingRequestWithUser[]> {
  const rows = await query<Row & { user_name: string; user_email: string; user_phone: string | null }>(
    `SELECT r.*, u.name AS user_name, u.email AS user_email, u.phone_number AS user_phone
     FROM astrologer_meeting_requests r JOIN users u ON u.id = r.user_id
     WHERE r.astrologer_id = $1 ORDER BY r.created_at DESC`,
    [astrologerId]
  );
  return rows.map(r => ({ ...fromRow(r), userName: r.user_name, userEmail: r.user_email, userPhone: r.user_phone }));
}

export async function listMyMeetingRequests(userId: string): Promise<MyMeetingRequest[]> {
  const rows = await query<Row & { astrologer_name: string; astrologer_title: string }>(
    `SELECT r.*, a.name AS astrologer_name, a.title AS astrologer_title
     FROM astrologer_meeting_requests r JOIN astrologers a ON a.id = r.astrologer_id
     WHERE r.user_id = $1 ORDER BY r.created_at DESC`,
    [userId]
  );
  return rows.map(r => ({ ...fromRow(r), astrologerName: r.astrologer_name, astrologerTitle: r.astrologer_title }));
}

export async function findMeetingRequest(id: string): Promise<MeetingRequest | undefined> {
  const row = await queryOne<Row>('SELECT * FROM astrologer_meeting_requests WHERE id = $1', [id]);
  return row ? fromRow(row) : undefined;
}

// Guarded by `status = 'PENDING'` so a request can only ever be decided
// once — a second approve/reject click (or a staff race) finds no row.
export async function approveMeetingRequest(id: string, confirmedSlotId: string, staffNote: string | null, decidedAt: number): Promise<MeetingRequest | undefined> {
  const row = await queryOne<Row>(
    `UPDATE astrologer_meeting_requests SET status = 'APPROVED', confirmed_slot_id = $2, staff_note = $3, decided_at = $4
     WHERE id = $1 AND status = 'PENDING' RETURNING *`,
    [id, confirmedSlotId, staffNote, decidedAt]
  );
  return row ? fromRow(row) : undefined;
}

export async function rejectMeetingRequest(id: string, staffNote: string | null, decidedAt: number): Promise<MeetingRequest | undefined> {
  const row = await queryOne<Row>(
    `UPDATE astrologer_meeting_requests SET status = 'REJECTED', staff_note = $2, decided_at = $3
     WHERE id = $1 AND status = 'PENDING' RETURNING *`,
    [id, staffNote, decidedAt]
  );
  return row ? fromRow(row) : undefined;
}
