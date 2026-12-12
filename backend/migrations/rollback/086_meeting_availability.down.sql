DELETE FROM consultation_slots WHERE type = 'in_person';
DELETE FROM payments WHERE purpose = 'MEETING_BOOKING';
ALTER TABLE payments DROP CONSTRAINT payments_purpose_check;
ALTER TABLE payments ADD CONSTRAINT payments_purpose_check
  CHECK (purpose IN ('STORE_ORDER', 'REPORT_PURCHASE', 'WALLET_RECHARGE', 'CONSULTATION', 'CONSULTATION_EXTEND', 'SLOT_BOOKING'));
ALTER TABLE consultation_slots DROP CONSTRAINT consultation_slots_type_check;
ALTER TABLE consultation_slots ADD CONSTRAINT consultation_slots_type_check CHECK (type IN ('chat', 'voice', 'video'));
DROP TABLE meeting_half_hours;
DROP TABLE meeting_rates;
DROP TABLE meeting_availability;
