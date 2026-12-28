-- Default cover artwork for the Career Intelligence report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/career-report-cover.png'
 WHERE title = 'Career Intelligence' AND cover_image IS NULL;
