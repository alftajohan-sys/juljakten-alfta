-- Juljaktens Kontrollcentral — Cloudflare D1 (SQLite) Schema
-- Privacy-by-design: NO names, NO emails, NO diploma reference codes, NO IP addresses, NO device fingerprints.
-- Every event write is idempotent so refreshes, retries, reprints, and spelling corrections never inflate counts.

CREATE TABLE IF NOT EXISTS profiles (
  profile_id     TEXT PRIMARY KEY,          -- Opaque client-generated random UUID (stored only after opt-in consent)
  first_seen_at  INTEGER NOT NULL,          -- Unix epoch ms
  last_seen_at   INTEGER NOT NULL,          -- Unix epoch ms (used for 15-min active session estimate)
  first_day      TEXT NOT NULL,             -- Europe/Stockholm YYYY-MM-DD
  started_count  INTEGER NOT NULL DEFAULT 0,
  completed_at   INTEGER,                   -- Unix epoch ms when game_complete first recorded
  completed_day  TEXT,                      -- Europe/Stockholm YYYY-MM-DD
  diploma_count  INTEGER NOT NULL DEFAULT 0 -- Number of distinct reported diploma slots for this profile
);

CREATE INDEX IF NOT EXISTS idx_profiles_last_seen ON profiles(last_seen_at);
CREATE INDEX IF NOT EXISTS idx_profiles_completed_at ON profiles(completed_at);

CREATE TABLE IF NOT EXISTS game_starts (
  start_id    TEXT PRIMARY KEY,             -- Opaque per-start UUID (prevents refresh/retry inflation)
  profile_id  TEXT NOT NULL,
  day_key     TEXT NOT NULL,                -- Europe/Stockholm YYYY-MM-DD
  created_at  INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_game_starts_day ON game_starts(day_key);

CREATE TABLE IF NOT EXISTS minigame_completions (
  profile_id    TEXT NOT NULL,
  mission_id    TEXT NOT NULL,              -- Validated against the 16 approved Juljakten mission IDs
  day_key       TEXT NOT NULL,              -- Europe/Stockholm YYYY-MM-DD
  completed_at  INTEGER NOT NULL,
  PRIMARY KEY (profile_id, mission_id)      -- Strictly 1 completion per mission per browser profile
);

CREATE INDEX IF NOT EXISTS idx_minigame_mission ON minigame_completions(mission_id);

CREATE TABLE IF NOT EXISTS diploma_reports (
  profile_id       TEXT NOT NULL,
  diploma_slot_id  TEXT NOT NULL,           -- Opaque telemetry UUID (NOT the actual diploma ref; survives spelling edits & reprints)
  day_key          TEXT NOT NULL,           -- Europe/Stockholm YYYY-MM-DD
  created_at       INTEGER NOT NULL,
  PRIMARY KEY (profile_id, diploma_slot_id) -- Reprints & spelling fixes are idempotent; each new sibling gets a new slot ID
);

CREATE INDEX IF NOT EXISTS idx_diploma_reports_day ON diploma_reports(day_key);

CREATE TABLE IF NOT EXISTS daily_stats (
  day_key            TEXT PRIMARY KEY,      -- Europe/Stockholm YYYY-MM-DD (e.g. 2026-12-24 .. 2026-12-28)
  unique_profiles    INTEGER NOT NULL DEFAULT 0,
  game_starts        INTEGER NOT NULL DEFAULT 0,
  completed_games    INTEGER NOT NULL DEFAULT 0,
  diplomas_reported  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS prize_pledges (
  id             TEXT PRIMARY KEY,
  company_name   TEXT NOT NULL,
  gift_type      TEXT NOT NULL,
  confirmed_qty  INTEGER NOT NULL DEFAULT 0 CHECK (confirmed_qty >= 0),
  notes          TEXT NOT NULL DEFAULT '',
  created_at     INTEGER NOT NULL,
  updated_at     INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  INTEGER NOT NULL
);

-- Default configurable reserve percentage for prize planning estimates (15%)
INSERT OR IGNORE INTO admin_settings (key, value, updated_at)
VALUES ('reserve_pct', '15', 0);
