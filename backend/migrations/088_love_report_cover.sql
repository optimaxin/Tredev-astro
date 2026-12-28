-- Default cover artwork for the Love & Relationships report. Only fills it in
-- when no cover has been set, so an admin-uploaded cover is never overwritten.
UPDATE astrology_reports
   SET cover_image = '/images/love-report-cover.png'
 WHERE title = 'Love & Relationships' AND cover_image IS NULL;
