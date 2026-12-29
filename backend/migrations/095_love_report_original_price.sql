-- Struck-through "was" price for the Love & Relationships report. Only fills it
-- in when none has been set, so an admin-entered price is never overwritten.
UPDATE astrology_reports
   SET original_price = 999
 WHERE title = 'Love & Relationships' AND original_price IS NULL;
