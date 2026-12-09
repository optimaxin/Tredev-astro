-- Birth-details snapshot the user fills in at checkout time, captured so
-- staff/the astrologer can see it against the slot before the session.
ALTER TABLE consultation_slots ADD COLUMN booking_details JSONB;
