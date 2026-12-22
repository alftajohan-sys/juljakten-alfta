# Juljaktens Kontrollcentral — Cloudflare Workers, D1 & Access Setup Guide

> **Review status:** Public production telemetry is **disabled** (`endpoint: null`) in `v394.html`. Do **not** activate production tracking or deploy the final Christmas Eve game until Johan explicitly approves.

## 1. Architecture & Privacy Summary

- **Separate Worker & D1 database (`kontrollcentral/`):** Keeps all event analytics and prize planning completely outside the static game bundle (`dist/`).
- **Strict endpoint separation:**
  - **Public ingestion only:** `POST /api/ingest/event` (CORS-restricted to the approved production Pages origin, strict 1 KB JSON allowlist, ephemeral in-memory rate limiting, zero IP storage).
  - **Private administration (Cloudflare Access + Worker JWT verification):** `/`, `/api/admin/summary`, `/api/admin/export.csv`, `/api/admin/prizes`, `/api/admin/settings`. Fails closed (`401`/`403`/`503`) if Cloudflare Access is unconfigured or if the signed JWT does not match Johan's email and Application AUD tag.
- **Privacy by design:**
  - Strictly opt-in consent on the title screen; declining or ignoring causes **zero** telemetry calls and **zero** restriction on gameplay or diploma creation.
  - **Zero PII transmitted or stored:** never sends children's names, actual diploma reference codes (`JJ26-...`), email addresses, device fingerprints, or persistent IP addresses.
  - **Anti-inflation & idempotency:** Refreshes, retries, diploma reprints, and spelling corrections reuse opaque IDs (`startId`, `(profileId, missionId)`, `(profileId, diplomaSlotId)`) so counts never inflate, while each newly added sibling diploma receives its own opaque `telemetrySlotId` and counts individually.
  - **Automatic exclusion:** `?dev=1`, company previews, staging hosts, GitHub Pages dev builds, `localhost`, and automated QA (`navigator.webdriver` / headless browsers) are excluded automatically.
  - **Fault isolation:** Telemetry uses fire-and-forget async requests with a 4-second abort timeout; any failure is silently ignored and can never interrupt gameplay or diploma generation.

---

## 2. Capacity & Cloudflare Plan Verification (400 Concurrent Players & 2,000 Launch Burst)

### Verified Cloudflare Plan Limits

| Service | Free Tier Limit | Workers Paid ($5/month) |
|---|---|---|
| **Cloudflare Workers** | 100,000 requests/day, 10 ms CPU/req | 10,000,000 requests/month included |
| **Cloudflare D1 (SQLite)** | 5,000,000 rows read/day, 100,000 rows written/day, 500 MB/DB | 25B rows read/mo, 50M rows written/mo, 5 GB |
| **Cloudflare Zero Trust Access** | 50 users/seats ($0) — Johan needs 1 seat | $7/user/mo above 50 seats |

### Expected Event Load Calculation

Per full player playthrough (~45 minutes active tab visibility):
- `start`: 1 request (idempotent per genuine start)
- `heartbeat`: 1 request every 10 minutes while `document.visibilityState === 'visible'` → ~4 requests
- `minigame_complete`: up to 16 requests (1 per unique mini-game per browser profile)
- `game_complete`: 1 request (idempotent per profile)
- `diploma_created`: ~1.3 requests average (including sibling diplomas)
- **Total per full completion:** ~23–24 requests; ~8 requests for partial sessions.

| Scenario | Worker Requests | D1 Rows Written (~1.6/req) | D1 Rows Read (indexed) | % of Cloudflare Free Daily Quota |
|---|---|---|---|---|
| **400 concurrent players (1-hour peak)** | ~10,000 req/hr (~2.8 req/s) | ~16,000 writes/hr | ~400–2,000 rows/refresh | **10% req / 16% writes** |
| **Christmas Eve launch day (2,000 profiles: 1,200 full + 800 partial)** | ~35,200 req/day | ~56,300 writes/day | ~1.5M reads/day (1-min auto-refresh × 12 h) | **35% req / 56% writes / 30% reads** |
| **Safe Free-tier ceiling before upgrading** | ~85,000 req/day (~3,500–4,000 daily profiles) | ~90,000 writes/day | 5,000,000 reads/day | Upgrade to Workers Paid ($5/mo) only if viral traffic exceeds ~3,500 daily players |

- **Note on hard Free-tier caps:** If a Free-tier daily D1 cap were ever reached, D1 returns an error for telemetry writes until 00:00 UTC, while the game itself continues running at 100% speed with zero player-visible errors.

---

## 3. Step-by-Step Cloudflare Setup for Johan (When Ready to Activate)

### Step 1: Create the D1 Database & Apply Schema
1. Install or run Wrangler (`npx wrangler login` with Johan's Cloudflare account).
2. Create the database:
   ```sh
   npx wrangler d1 create juljakten-kontrollcentral-db
   ```
3. Copy the returned `database_id` into `kontrollcentral/wrangler.toml`.
4. Apply the schema remotely:
   ```sh
   npx wrangler d1 execute juljakten-kontrollcentral-db --remote --file=kontrollcentral/schema.sql
   ```

### Step 2: Deploy the Kontrollcentral Worker
1. Deploy from `kontrollcentral/`:
   ```sh
   cd kontrollcentral
   npx wrangler deploy
   ```
2. Note the deployed Worker hostname, e.g. `https://juljakten-kontrollcentral.<account>.workers.dev` (or a custom subdomain such as `kontrollcentral.<domain>`).

### Step 3: Protect the Admin Dashboard with Cloudflare Access (Zero Trust Free)
1. Open **Cloudflare Dashboard → Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. Create **Application 1 — Private Admin Dashboard & API**:
   - **Name:** `Juljaktens Kontrollcentral`
   - **Application domain:** your Worker host (e.g., `juljakten-kontrollcentral.<account>.workers.dev`), **Paths:** leave root `/` (covers `/` and `/api/admin/*`).
   - **Policy:** `Allow` → Include **Emails** → enter Johan's email address only (1 of 50 free seats).
   - Save and copy the **Application Audience (AUD) Tag** and your **Team Domain** (`<team>.cloudflareaccess.com`).
3. Create **Bypass rule for Public Ingestion ONLY**:
   - Add a second self-hosted application (or path policy) for the exact path `/api/ingest/event` with Action: **Bypass** (Everyone), so player browsers can POST anonymous events without an Access login prompt while `/` and `/api/admin/*` remain strictly locked behind Cloudflare Access.
   - *(Defense in depth: even if an Access rule is ever misconfigured, the Worker independently verifies the RS256 `Cf-Access-Jwt-Assertion` signature, `iss`, `aud`, `exp`, and `ALLOWED_ADMIN_EMAILS` on every admin route!)*

### Step 4: Configure Worker Variables & Redeploy
In `kontrollcentral/wrangler.toml` (or Cloudflare Dashboard → Workers → `juljakten-kontrollcentral` → Settings → Variables):
- `CF_ACCESS_TEAM_DOMAIN` = `<your-team>.cloudflareaccess.com`
- `CF_ACCESS_AUD` = `<your-access-app-aud-tag>`
- `ALLOWED_ADMIN_EMAILS` = `<johan's email>`
- `ALLOWED_ORIGINS` = `https://juljakten-alfta.pages.dev` *(your permanent public production Pages origin)*
- `DEV_BYPASS_ACCESS` = `false`

Redeploy (`npx wrangler deploy`) and verify:
- Visiting `/` in an incognito window prompts for Cloudflare Access login.
- Signing in as Johan opens **Juljaktens Kontrollcentral** with live D1 stats (`0` across all metrics before launch).
- Visiting `/api/admin/summary` without a valid Access JWT returns `401`.

### Step 5: Activate Production Telemetry in the Final Approved Game Build (Only After Approval)
In the final approved Christmas Eve build (never in staging or dev builds), set `window.__JUL_TELEMETRY_ENDPOINT__ = 'https://<your-worker-host>/api/ingest/event'` (or pass `endpoint` directly in the final approved build). All exclusion guards (`?dev=1`, staging, GitHub Pages, company previews, `webdriver`) remain active automatically.

---

## 4. Synthetic Preview vs Live Production Isolation

- **Preview URL (GitHub Pages):** `kontrollcentral/preview.html` renders the exact same dashboard interface using hardcoded, clearly labeled **synthetic example data** (`SYNTETISK FÖRHANDSVISNING`).
- Changes made to sponsors or reserve percentages in `preview.html` exist only in browser memory and **never** contact Cloudflare D1 or mix with real event statistics.
