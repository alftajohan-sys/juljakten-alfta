# Juljaktens Kontrollcentral — Production-Hardened Cloudflare Workers, D1 & Access Setup Guide

> **Activation gate:** Public production telemetry is **disabled** (`endpoint: null`) in `v397.html`. Do **not** deploy the Worker, activate live tracking, or deploy the final Christmas Eve game until Johan explicitly approves.

## 1. Architecture & Production-Readiness Guarantees

- **Strict endpoint separation:**
  - **Public ingestion only:** `POST /api/ingest/event` (CORS origin allowlist, 1 KB strict JSON allowlist, explicit PII rejection, volatile hourly-salted in-memory rate limiting, zero IP storage).
  - **Preflight-free browser requests:** `adventure/telemetry-v2.js` sends JSON using CORS-safelisted `Content-Type: text/plain;charset=UTF-8`, generating **0 browser `OPTIONS` preflight requests** (the Worker still supports `application/json` + `OPTIONS` fallback).
  - **Private administration (Cloudflare Access + Worker RS256 JWT verification):** `/`, `/api/admin/summary`, `/api/admin/export.csv`, `/api/admin/prizes`, `/api/admin/settings`. Fails closed (`401`/`403`/`503`) if Access is unconfigured or if the token does not match Johan's email and AUD tag.
- **Atomic & drift-free D1 storage (`kontrollcentral/schema.sql`):**
  - Every ingestion request executes inside a single atomic **`db.batch()` SQLite transaction** against idempotent `WITHOUT ROWID` source-of-truth tables (`profiles`, `daily_active_profiles`, `game_starts`, `minigame_completions`, `diploma_reports`).
  - There are **no separate denormalized counter columns** that can drift during interrupted or concurrent requests.
- **Ack-gated client delivery with bounded retries (`adventure/telemetry-v2.js`):**
  - Events are **never** marked acknowledged in `localStorage` until the server returns HTTP `2xx`.
  - Transient network/5xx/429 failures remain in a bounded local `pending` queue (max 32 entries) with **stable idempotent IDs** (`startId`, `missionId`, `diplomaSlotId`) and exponential backoff (`15s`, `60s`, `180s`, max 4 attempts), automatically flushing on `online` / tab visibility without duplicating server counts.
- **Reporting period enforcement (24–28 December 2026, `Europe/Stockholm`):**
  - Both ingestion (`handleIngest`) and reporting queries (`buildSummary`) strictly enforce `2026-12-24` through `2026-12-28` in `Europe/Stockholm`. Events outside this window write **0 rows** to D1 and never appear in event totals.
- **Daily profile clarity:**
  - Explicitly separates **Nya webbläsarprofiler** (first seen on that Stockholm date, `profiles.first_day`) from **Aktiva unika webbläsarprofiler** (unique profiles with any activity on that date including returning players, `daily_active_profiles`), and labels browser profiles separately from individual people.
- **Privacy & fault isolation:**
  - Opt-in consent on `#julStart`; declining/ignoring sends zero requests and imposes zero restrictions on gameplay or diplomas.
  - Zero names, actual diploma reference codes (`JJ26-...`), emails, fingerprints, or persisted IPs.
  - Excludes `?dev=1`, staging hosts, GitHub Pages dev builds, company previews, `localhost`, and automated QA (`webdriver` / headless).

---

## 2. Verified Cloudflare Quota Estimates (Indexed Writes, Refresh Frequency & Zero Preflights)

### Applicable Cloudflare Plan Limits

| Service | Free Tier Limit | Workers Paid ($5/month) |
|---|---|---|
| **Cloudflare Workers** | **100,000 requests/day**, 10 ms CPU/req | 10,000,000 requests/month included |
| **Cloudflare D1 (SQLite)** | **5,000,000 rows read/day**, **100,000 rows written/day**, 500 MB/DB | 25B rows read/mo, 50M rows written/mo, 5 GB |
| **Cloudflare Zero Trust Access** | **50 users/seats ($0)** — Johan uses 1 seat | $7/user/mo above 50 seats |

### Exact Indexed D1 Write Accounting (D1 meters table writes + every updated secondary index!)

Every event table uses `WITHOUT ROWID` and **zero redundant secondary indexes** (only `idx_profiles_last_seen` exists on `profiles.last_seen_at`, and `last_seen_at` updates are write-throttled to at most once every **3 minutes** during gameplay — still exact for a 15-minute active window!):

| Event | Avg Count (Full 45-min Session) | Worker Requests (incl. Preflight) | Exact Indexed D1 Rows Written |
|---|---:|---:|---:|
| `start` (first event of day) | 1 | 1 (0 preflight via `text/plain`) | `profiles` insert (1 table + 1 `last_seen` idx = 2) + `daily_active_profiles` (1) + `game_starts` (1) = **4** |
| `minigame_complete` | 16 | 16 (0 preflight) | `minigame_completions` (1 × 16 = 16) + throttled `last_seen_at` (~10 × 2 = 20) = **36** |
| `heartbeat` (every 10 min, visible tab only) | ~4 | 4 (0 preflight) | Only writes if `last_seen_at` > 3 min old (~2 × 2) = **4** |
| `game_complete` | 1 | 1 (0 preflight) | `profiles` update (1 table write; no secondary index on `completed_day`) = **1** |
| `diploma_created` (incl. siblings) | ~1.3 | 1.3 (0 preflight) | `diploma_reports` (1 × 1.3) = **1.3** |
| **Total per full completion** | **~23.3 events** | **~23.3 reqs (0 OPTIONS)** | **~46.3 indexed D1 writes** |
| **Total per partial session (~3 mini-games)** | **~6 events** | **~6 reqs (0 OPTIONS)** | **~13 indexed D1 writes** |

*(Browser preflight note: Using `Content-Type: text/plain;charset=UTF-8` eliminates ~2,000–6,000 `OPTIONS` preflight Worker requests/day that `application/json` would otherwise trigger across browsers.)*

### Dashboard Read Accounting (API Refresh Frequency, Hidden-Tab Pause & 60s Server Cache)

Each uncached `GET /api/admin/summary` scans the 5-day source tables (for 2,000 Christmas Eve profiles: ~2,000 `profiles` + ~2,500 `daily_active_profiles` + ~2,400 `game_starts` + ~22,000 `minigame_completions` + ~1,600 `diploma_reports` + ~20 `prize_pledges` ≈ **~30,500 D1 rows read per uncached refresh**).
- The Worker caches the summary in memory for **60 seconds** (invalidated immediately on prize/settings edits and bypassed only on manual `Uppdatera nu`).
- Default auto-refresh is **10 minutes (`600s`, recommended)** and **automatically pauses whenever the Kontrollcentral tab is hidden** (`visibilitychange`), resuming cleanly when the tab becomes visible again. Options are `Av`, `2 min`, `5 min`, `10 min (rek.)`, `15 min`.

### Scenario Capacity Matrix vs. Cloudflare Free Tier

| Scenario | Worker Requests | Indexed D1 Rows Written | D1 Rows Read (Dashboard @ 10-min refresh, paused when hidden) | Free Tier Status |
|---|---:|---:|---:|---|
| **400 concurrent players (1-hour peak)** | ~9,500 req/hr (~2.6 req/s, 0 OPTIONS) | ~18,500 writes/hr | 6 refreshes × ~12k rows = ~72k reads/hr | **Well inside Free Tier** (9.5% req, 18.5% writes, 1.4% reads) |
| **Christmas Eve — 1,000 profiles** (600 full + 400 partial, 8h visible tab) | ~16,400 req/day | ~33,000 writes/day | 48 refreshes × ~15k = ~720k reads/day | **Well inside Free Tier** (16% req, 33% writes, 14% reads) |
| **Christmas Eve burst — 2,000 profiles** (1,200 full + 800 partial, 12h visible tab) | ~32,800 req/day | ~66,000 writes/day | 72 refreshes × ~30.5k = **~2.20M reads/day** | **Fits Free Tier cleanly** (33% req, 66% writes, 44% reads) |
| **Viral spike — 3,000+ profiles** or 12h at 2-min refresh | ~49,000 req/day | ~99,000+ writes/day | ~11.0M reads/day at 2-min polling | Upgrade to **Workers Paid ($5 for December)** for 50M writes / 25B reads |

> **Practical recommendation for Johan:**
> - With the **10-minute default auto-refresh + hidden-tab pause**, even a **2,000-player Christmas Eve burst with Kontrollcentral open visibly for 12 hours** stays comfortably inside **Cloudflare Free ($0)** (33% requests, 66% indexed writes, 44% reads).
> - If viral traffic approaches 2,500–3,000+ players in a single day or Johan prefers rapid 2-minute polling all day, enabling **Workers Paid ($5 for December only)** raises D1 limits to **25 billion reads/mo** and **50 million writes/mo** — eliminating any risk of hitting a daily Free cap.
> - Regardless of plan, if any quota error ever occurs, the game client drops telemetry silently after bounded retries with **zero impact on gameplay or diplomas**.

---

## 3. Step-by-Step Cloudflare Setup (Only After Johan Approves)

1. **Create D1 database & apply schema:**
   ```sh
   npx wrangler login
   npx wrangler d1 create juljakten-kontrollcentral-db
   # Paste returned database_id into kontrollcentral/wrangler.toml
   npx wrangler d1 execute juljakten-kontrollcentral-db --remote --file=kontrollcentral/schema.sql
   ```
2. **Deploy Worker:**
   ```sh
   cd kontrollcentral
   npx wrangler deploy
   ```
3. **Configure Cloudflare Zero Trust Access (Free, 1 of 50 seats):**
   - Self-hosted app on Worker host covering `/` (protects `/` and `/api/admin/*`) → **Allow** Johan's email only. Copy **Team Domain** and **Application AUD Tag**.
   - Add a **Bypass** policy strictly for exact path `/api/ingest/event` so player browsers can POST anonymous telemetry without an Access login wall.
4. **Set Worker variables in `kontrollcentral/wrangler.toml` (or Dashboard) & redeploy:**
   - `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD`, `ALLOWED_ADMIN_EMAILS`, `ALLOWED_ORIGINS = "https://juljakten-alfta.pages.dev"`, `DEV_BYPASS_ACCESS = "false"`.
5. **Activate live telemetry ONLY after final Christmas Eve approval:**
   - Set `window.__JUL_TELEMETRY_ENDPOINT__ = 'https://<your-worker-host>/api/ingest/event'` in the final approved production build only.

---

## 4. Synthetic Preview Isolation

- `kontrollcentral/preview.html` renders the exact same UI using clearly labeled hardcoded synthetic data (`SYNTETISK FÖRHANDSVISNING`). It never contacts Cloudflare D1 and never mixes with real event statistics.
