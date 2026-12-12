-- In-person meetings are a full working day (8 hours), not 30/60 minutes:
-- they get one "full day" rate (duration_minutes = 480) and occupy 16
-- consecutive half-hours. Online formats stay 30/60.
ALTER TABLE meeting_rates DROP CONSTRAINT meeting_rates_duration_minutes_check;
DELETE FROM meeting_rates WHERE type = 'in_person' AND duration_minutes <> 480;
ALTER TABLE meeting_rates ADD CONSTRAINT meeting_rates_duration_minutes_check CHECK (duration_minutes IN (30, 60, 480));
ALTER TABLE meeting_rates ADD CONSTRAINT meeting_rates_type_duration_check CHECK ((type = 'in_person') = (duration_minutes = 480));
