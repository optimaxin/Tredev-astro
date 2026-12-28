-- The live Career Intelligence report already carried an older uploaded cover, so
-- migration 089 (fill-only-if-empty) left it in place. This one replaces it once
-- with the current artwork. Admins can still upload a different cover afterwards.
UPDATE astrology_reports
   SET cover_image = '/images/career-report-cover.png'
 WHERE title = 'Career Intelligence';
