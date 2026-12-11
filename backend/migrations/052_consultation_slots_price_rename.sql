-- 051 was already applied (via a long-running dev server's auto-reload)
-- before its price_paise -> price rename landed in the file — migrations
-- never get re-run once recorded, so fix the live column here instead of
-- editing 051 after the fact. Rupees, not paise (see 051's own comment).
--
-- Idempotent on purpose: 051 now creates the column as `price` directly, so a
-- database built from scratch never has `price_paise` and a bare RENAME would
-- fail there. The rename only runs where the old column really exists (a
-- database that applied the earlier 051). Databases where this migration is
-- already recorded as applied never run it again, so production is untouched.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'consultation_slots' AND column_name = 'price_paise'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'consultation_slots' AND column_name = 'price'
  ) THEN
    ALTER TABLE consultation_slots RENAME COLUMN price_paise TO price;
  END IF;
END $$;
