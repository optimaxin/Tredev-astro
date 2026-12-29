-- Default cover artwork for the Year Ahead report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/year-ahead-report-cover.png'
 WHERE title = 'Year Ahead' AND cover_image IS NULL;
