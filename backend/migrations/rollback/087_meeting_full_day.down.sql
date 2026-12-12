ALTER TABLE meeting_rates DROP CONSTRAINT meeting_rates_type_duration_check;
DELETE FROM meeting_rates WHERE duration_minutes = 480;
ALTER TABLE meeting_rates DROP CONSTRAINT meeting_rates_duration_minutes_check;
ALTER TABLE meeting_rates ADD CONSTRAINT meeting_rates_duration_minutes_check CHECK (duration_minutes IN (30, 60));
