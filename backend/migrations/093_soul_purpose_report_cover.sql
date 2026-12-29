-- Default cover artwork for the Soul Purpose report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/soul-purpose-report-cover.png'
 WHERE title = 'Soul Purpose' AND cover_image IS NULL;
