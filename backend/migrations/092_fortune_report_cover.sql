-- Default cover artwork for the Fortune & Wealth report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/fortune-report-cover.png'
 WHERE title = 'Fortune & Wealth' AND cover_image IS NULL;
