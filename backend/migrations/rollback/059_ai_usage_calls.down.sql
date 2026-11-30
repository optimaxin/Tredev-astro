-- Rollback for migrations/059_ai_usage_calls.sql. NOT run by the migration
-- runner (it only reads top-level migrations/*.sql); apply by hand, in one
-- transaction, AFTER rolling the ai-core writer back to the previous release.
--
-- Non-destructive on purpose:
-- * ai_usage keeps every row and both new columns. The previous writer never
--   names `purpose` or `calls`, so they are inert; dropping them would only
--   lose information. Rows with role 'job-main-turn:<purpose>' stay as
--   separate, correctly-summed rows and are harmless to the old dashboard.
-- * ai_usage_calls is RENAMED, not dropped, so the per-call history survives.
--
-- Re-applying 059 after this rollback creates a fresh, empty ai_usage_calls.
-- To keep the archived history instead, rename the archive (and its indexes)
-- back to the original names before the backend restarts; 059's
-- CREATE ... IF NOT EXISTS then leaves it in place.

BEGIN;

ALTER TABLE IF EXISTS ai_usage_calls RENAME TO ai_usage_calls_archived_059;
ALTER INDEX IF EXISTS ai_usage_calls_call_id_key RENAME TO ai_usage_calls_archived_059_call_id_key;
ALTER INDEX IF EXISTS ai_usage_calls_request_idx RENAME TO ai_usage_calls_archived_059_request_idx;
ALTER INDEX IF EXISTS ai_usage_calls_created_idx RENAME TO ai_usage_calls_archived_059_created_idx;
ALTER INDEX IF EXISTS ai_usage_calls_purpose_created_idx RENAME TO ai_usage_calls_archived_059_purpose_created_idx;

-- Lets the runner apply 059 again later.
DELETE FROM _migrations WHERE name = '059_ai_usage_calls.sql';

COMMIT;
