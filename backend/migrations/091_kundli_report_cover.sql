-- Default cover artwork for the Premium Kundli report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/kundli-report-cover.png'
 WHERE title = 'Premium Kundli' AND cover_image IS NULL;
