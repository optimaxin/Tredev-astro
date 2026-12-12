// Pure scheduling logic for availability-window meetings (no DB access, so it
// is trivially testable). A staff-entered window is split into 1-hour blocks
// from its start time; each block is two 30-minute halves a user can book
// individually, or both together as a full hour. A trailing 30 minutes that
// doesn't fill a whole hour becomes a half-only block.

export const HALF_MS = 30 * 60_000;
export const HOUR_MS = 60 * 60_000;

export interface Window { startAt: number; endAt: number }

export interface Half { startAt: number; free: boolean }
export interface Block {
  startAt: number;
  endAt: number;
  halves: Half[];
  /** true when the whole hour (both halves) can be booked. */
  hourFree: boolean;
}

/** Union of overlapping/touching windows, sorted — so overlapping windows never produce conflicting block grids. */
export function mergeWindows(windows: Window[]): Window[] {
  const sorted = [...windows].sort((a, b) => a.startAt - b.startAt);
  const out: Window[] = [];
  for (const w of sorted) {
    const last = out[out.length - 1];
    if (last && w.startAt <= last.endAt) last.endAt = Math.max(last.endAt, w.endAt);
    else out.push({ ...w });
  }
  return out;
}

export function buildBlocks(windows: Window[], isBusy: (halfStartAt: number) => boolean, now: number): Block[] {
  const blocks: Block[] = [];
  for (const w of mergeWindows(windows)) {
    for (let t = w.startAt; t + HALF_MS <= w.endAt; t += HOUR_MS) {
      const halfStarts = t + HOUR_MS <= w.endAt ? [t, t + HALF_MS] : [t];
      const halves = halfStarts.map(s => ({ startAt: s, free: s > now && !isBusy(s) }));
      if (!halves.some(h => h.free)) continue;
      blocks.push({
        startAt: t,
        endAt: t + halves.length * HALF_MS,
        halves,
        hourFree: halves.length === 2 && halves.every(h => h.free),
      });
    }
  }
  return blocks;
}

export const FULL_DAY_MINUTES = 480; // 8 working hours — the in-person meeting length
const FULL_DAY_HALVES = FULL_DAY_MINUTES / 30;

/** The 16 consecutive free halves of a full-day booking starting at `startAt`, or null. */
function halvesForFullDay(blocks: Block[], startAt: number): number[] | null {
  const free = new Map<number, boolean>();
  for (const b of blocks) for (const h of b.halves) free.set(h.startAt, h.free);
  const out: number[] = [];
  for (let i = 0; i < FULL_DAY_HALVES; i++) {
    const s = startAt + i * HALF_MS;
    if (free.get(s) !== true) return null;
    out.push(s);
  }
  return out;
}

/** Start times at which a whole 8-hour in-person day can currently be booked (non-overlapping, earliest first). */
export function fullDayOptions(blocks: Block[]): { startAt: number; endAt: number }[] {
  const out: { startAt: number; endAt: number }[] = [];
  let lastEnd = 0;
  for (const b of [...blocks].sort((a, c) => a.startAt - c.startAt)) {
    if (b.startAt < lastEnd) continue;
    if (halvesForFullDay(blocks, b.startAt)) {
      const endAt = b.startAt + FULL_DAY_MINUTES * 60_000;
      out.push({ startAt: b.startAt, endAt });
      lastEnd = endAt;
    }
  }
  return out;
}

/** The 30-minute halves a booking of `durationMinutes` starting at `startAt` would occupy, or null if the request isn't on the block grid / currently free. */
export function halvesForBooking(blocks: Block[], startAt: number, durationMinutes: number): number[] | null {
  if (durationMinutes === FULL_DAY_MINUTES) return halvesForFullDay(blocks, startAt);
  if (durationMinutes === 60) {
    const b = blocks.find(x => x.startAt === startAt);
    return b && b.hourFree ? b.halves.map(h => h.startAt) : null;
  }
  if (durationMinutes === 30) {
    for (const b of blocks) {
      const h = b.halves.find(x => x.startAt === startAt);
      if (h) return h.free ? [h.startAt] : null;
    }
  }
  return null;
}
