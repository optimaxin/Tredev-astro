-- Token Meter completeness: every model invocation gets its own row.
--
-- Problem (role audit 2026-11-18): ai_usage is keyed on (request_id, role) and
-- its upsert keeps the FIRST successful row. One chat turn can make several
-- main-role calls — the answer, a repair, a language rewrite, a grammar
-- correction, a Bolt validation fallback — so every call after the first
-- success was silently dropped: 1,799 successful calls in 1,528 of 5,305
-- requests in the ledger. Failed attempts were overwritten by the success.
--
-- Fix, additive only:
--
-- 1. ai_usage_calls: one row per invocation, keyed by the writer's call_id,
--    written once and never updated (failed attempts included). This is the
--    complete record; a replayed ledger cannot double count (ON CONFLICT
--    (call_id) DO NOTHING).
-- 2. ai_usage keeps its contract — one summary row per (request_id, role),
--    which the admin dashboard and the ai_evaluations join rely on — but the
--    writer now ADDS each call into it (tokens, cost, `calls`) in the same
--    transaction as the call row, and secondary purposes get their own role
--    key ('job-main-turn:repair', ':language_rewrite', ':grammar_correction',
--    ':validation_fallback'), so role = 'job-main-turn' is still the answer.
--
-- Historical rows are not touched: purpose stays NULL ("legacy") and calls
-- defaults to 1. No constraint or index on ai_usage changes. Rollback:
-- migrations/rollback/059_ai_usage_calls.down.sql (non-destructive).

CREATE TABLE IF NOT EXISTS ai_usage_calls (
  id              BIGSERIAL PRIMARY KEY,
  call_id         TEXT NOT NULL,
  request_id      TEXT NOT NULL,
  role            TEXT NOT NULL,
  -- answer | repair | language_rewrite | grammar_correction |
  -- validation_fallback | classify | evaluate | grounding_verify
  purpose         TEXT,
  attempt         INTEGER NOT NULL DEFAULT 0,
  route           TEXT,
  prompt_version  TEXT,

  user_id          TEXT,
  conversation_id  TEXT,

  provider         TEXT NOT NULL,
  -- `model` is what the provider reported serving; `requested_model` what was asked for.
  model            TEXT NOT NULL,
  requested_model  TEXT,

  input_tokens        INTEGER,
  output_tokens       INTEGER,
  total_tokens        INTEGER,
  cached_input_tokens INTEGER,
  reasoning_tokens    INTEGER,

  input_cost_usd  NUMERIC(14, 8) NOT NULL DEFAULT 0,
  output_cost_usd NUMERIC(14, 8) NOT NULL DEFAULT 0,
  total_cost_usd  NUMERIC(14, 8) NOT NULL DEFAULT 0,
  actual_cost_usd NUMERIC(14, 8),
  input_price_per_million  NUMERIC(12, 6),
  output_price_per_million NUMERIC(12, 6),
  fx_rate_usd_inr          NUMERIC(12, 6),

  latency_ms    INTEGER,
  status        TEXT NOT NULL DEFAULT 'success',
  error_code    TEXT,
  error_message TEXT,
  fallback_used BOOLEAN NOT NULL DEFAULT FALSE,
  traffic_source TEXT NOT NULL DEFAULT 'user',

  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS ai_usage_calls_call_id_key ON ai_usage_calls (call_id);
CREATE INDEX IF NOT EXISTS ai_usage_calls_request_idx ON ai_usage_calls (request_id);
CREATE INDEX IF NOT EXISTS ai_usage_calls_created_idx ON ai_usage_calls (created_at);
CREATE INDEX IF NOT EXISTS ai_usage_calls_purpose_created_idx ON ai_usage_calls (purpose, created_at);

-- Summary-row additions. NULL purpose = a row written before this migration.
ALTER TABLE ai_usage ADD COLUMN IF NOT EXISTS purpose TEXT;
-- How many invocations were added into this summary row.
ALTER TABLE ai_usage ADD COLUMN IF NOT EXISTS calls INTEGER NOT NULL DEFAULT 1;
