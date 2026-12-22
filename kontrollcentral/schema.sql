-- Juljaktens Kontrollcentral — Production-Hardened Cloudflare D1 (SQLite) Schema
-- Privacy-by-design: NO names, NO emails, NO diploma reference codes, NO IP addresses, NO device fingerprints.
-- Reliability-by-design:
--   * All event tables are idempotent source-of-truth tables using WITHOUT ROWID to minimize D1 indexed writes.
--   * No separate denormalized counter columns that can drift during interrupted or concurrent writes.
--   * Every ingestion write executes inside an atomic D1 db.batch() transaction.
--   * Distinguishes daily NEW browser profiles (profiles.first_day) from daily ACTIVE unique browser profiles (daily_active_profiles).
--   * Strictly scoped to the Christmas event reporting period: 2026-12-24 .. 2026-12-28 (Europe/Stockholm).

CREATE TABLE IF NOT EXISTS profiles (
  profile_id     TEXT PRIMARY KEY,          -- Opaque client-generated random UUID (stored only after opt-in consent)
  first_seen_at  INTEGER NOT NULL,          -- Unix epoch ms
  last_seen_at   INTEGER NOT NULL,          -- Unix epoch ms (throttled updates every 3 min for 15-min active estimate)
  first_day      TEXT NOT NULL,             -- Europe/Stockholm YYYY-MM-DD (used for Daily NEW browser profiles)
  completed_at   INTEGER,                   -- Unix epoch ms when game_complete first recorded
  completed_day  TEXT                       -- Europe/Stockholm YYYY-MM-DD
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_profiles_last_seen ON profiles(last_seen_at);

CREATE TABLE IF NOT EXISTS daily_active_profiles (
  day_key     TEXT NOT NULL,                -- Europe/Stockholm YYYY-MM-DD (2026-12-24 .. 2026-12-28)
  profile_id  TEXT NOT NULL,
  PRIMARY KEY (day_key, profile_id)         -- Exact daily ACTIVE unique browser profiles (new + returning)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS game_starts (
  start_id    TEXT PRIMARY KEY,             -- Stable per-start UUID (prevents refresh/retry inflation)
  profile_id  TEXT NOT NULL,
  day_key     TEXT NOT NULL,                -- Europe/Stockholm YYYY-MM-DD
  created_at  INTEGER NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS minigame_completions (
  profile_id    TEXT NOT NULL,
  mission_id    TEXT NOT NULL,              -- Validated against the 16 approved Juljakten mission IDs
  day_key       TEXT NOT NULL,              -- Europe/Stockholm YYYY-MM-DD
  completed_at  INTEGER NOT NULL,
  PRIMARY KEY (profile_id, mission_id)      -- Strictly 1 completion per mission per browser profile
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS diploma_reports (
  profile_id       TEXT NOT NULL,
  diploma_slot_id  TEXT NOT NULL,           -- Opaque telemetry UUID (NOT actual diploma ref; survives spelling edits & reprints)
  day_key          TEXT NOT NULL,           -- Europe/Stockholm YYYY-MM-DD
  created_at       INTEGER NOT NULL,
  PRIMARY KEY (profile_id, diploma_slot_id) -- Reprints & spelling fixes are idempotent; each new sibling gets a new slot ID
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS prize_pledges (
  id             TEXT PRIMARY KEY,
  company_name   TEXT NOT NULL,
  gift_type      TEXT NOT NULL,
  confirmed_qty  INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_qty >= 0),
  notes          TEXT NOT NULL DEFAULT '',
  created_at     INTEGER NOT NULL,
  updated_at     INTEGER NOT NULL
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS admin_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
) WITHOUT ROWID;

-- Default configurable reserve percentage for prize planning estimates (15%)
INSERT OR IGNORE INTO admin_settings (key, value, updated_at)
VALUES ('reserve_pct', '15', 0);
