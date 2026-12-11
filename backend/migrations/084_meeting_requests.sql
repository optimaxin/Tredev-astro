-- A user-proposed date/time for a 1:1 meeting, reviewed by staff before any
-- real consultation_slots row (and therefore anything payable) exists —
-- built for the Raghav booking page's "request a time that works for you"
-- flow, which sits in front of the existing pre-made-slot booking rather
-- than replacing it. Keyed by astrologer_id generically like everything
-- else here, in case it's useful beyond the Featured persona later.
CREATE TABLE astrologer_meeting_requests (
  id TEXT PRIMARY KEY,
  astrologer_id INTEGER NOT NULL REFERENCES astrologers(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_at BIGINT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('chat', 'voice', 'video')),
  note TEXT,
  -- PENDING: awaiting staff review. APPROVED: staff created a real slot
  -- (confirmed_slot_id) — the user can now pay for it, same SLOT_BOOKING
  -- payment flow as any other slot. REJECTED: staff declined; staff_note
  -- may explain why.
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  confirmed_slot_id TEXT REFERENCES consultation_slots(id) ON DELETE SET NULL,
  staff_note TEXT,
  created_at BIGINT NOT NULL,
  decided_at BIGINT
);

CREATE INDEX idx_meeting_requests_astrologer ON astrologer_meeting_requests(astrologer_id, status, created_at DESC);
CREATE INDEX idx_meeting_requests_user ON astrologer_meeting_requests(user_id, created_at DESC);
