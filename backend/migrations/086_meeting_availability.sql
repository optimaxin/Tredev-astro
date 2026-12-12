-- Availability-window based 1:1 meeting scheduling (Raghav booking page).
--
-- Staff add a window ("9 Dec, 5:00 PM to 9:00 PM"); the server splits it into
-- 1-hour blocks (each block = two 30-minute halves), and the user books either
-- a half-hour or the whole hour in the format they like. The price comes from
-- a rate card (format x duration) that staff can change at any time, so it is
-- NOT stored on the window.

CREATE TABLE meeting_availability (
  id TEXT PRIMARY KEY,
  astrologer_id INTEGER NOT NULL REFERENCES astrologers(id) ON DELETE CASCADE,
  start_at BIGINT NOT NULL,
  end_at BIGINT NOT NULL,
  created_at BIGINT NOT NULL,
  CHECK (end_at > start_at)
);
CREATE INDEX idx_meeting_availability_astrologer ON meeting_availability(astrologer_id, start_at);

-- Rate card. A missing row means that format/duration is simply not offered.
-- Plain rupees (integer), same convention as consultation_slots.price.
CREATE TABLE meeting_rates (
  astrologer_id INTEGER NOT NULL REFERENCES astrologers(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('chat', 'voice', 'video', 'in_person')),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (30, 60)),
  price INTEGER NOT NULL CHECK (price > 0),
  PRIMARY KEY (astrologer_id, type, duration_minutes)
);

-- Every booked meeting is a consultation_slots row (so "my sessions", staff
-- lists and emails keep working) plus one row per 30-minute half it occupies.
-- The primary key is the double-booking guard: two payments racing for the
-- same half can't both insert, and the loser is refunded.
CREATE TABLE meeting_half_hours (
  astrologer_id INTEGER NOT NULL REFERENCES astrologers(id) ON DELETE CASCADE,
  start_at BIGINT NOT NULL,
  slot_id TEXT NOT NULL REFERENCES consultation_slots(id) ON DELETE CASCADE,
  PRIMARY KEY (astrologer_id, start_at)
);
CREATE INDEX idx_meeting_half_hours_slot ON meeting_half_hours(slot_id);

-- In-person meetings are a new slot format.
ALTER TABLE consultation_slots DROP CONSTRAINT consultation_slots_type_check;
ALTER TABLE consultation_slots ADD CONSTRAINT consultation_slots_type_check
  CHECK (type IN ('chat', 'voice', 'video', 'in_person'));

-- Allows purpose = 'MEETING_BOOKING' (paying for a window-based meeting).
ALTER TABLE payments DROP CONSTRAINT payments_purpose_check;
ALTER TABLE payments ADD CONSTRAINT payments_purpose_check
  CHECK (purpose IN ('STORE_ORDER', 'REPORT_PURCHASE', 'WALLET_RECHARGE', 'CONSULTATION', 'CONSULTATION_EXTEND', 'SLOT_BOOKING', 'MEETING_BOOKING'));
