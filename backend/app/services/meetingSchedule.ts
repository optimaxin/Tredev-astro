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

/** The 30-minute halves a booking of `durationMinutes` starting at `startAt` would occupy, or null if the request isn't on the block grid / currently free. */
export function halvesForBooking(blocks: Block[], startAt: number, durationMinutes: number): number[] | null {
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
