# Juljakten i Alfta — Cloudflare Staging Setup & Verification Guide (v3.59)

This guide sets up a **free, isolated Cloudflare Pages staging environment** for `v3.59` without touching or exposing the permanent public production URL (`production` branch remains locked with `approvedProductionBuild: null`).

---

## 1. Environment Separation Overview

| Environment | Git Branch | Cloudflare Pages Project | URL (Free `*.pages.dev`) | Export Command | Status |
|---|---|---|---|---|---|
| **Development** | `main` | *(GitHub Pages)* | `https://alftajohan-sys.github.io/juljakten-alfta/v359.html` | Static root | Active |
| **Staging** | `staging` | `juljakten-alfta-staging` | `https://juljakten-alfta-staging.pages.dev/` | `node scripts/export-production.mjs --staging` | **Set up now** |
| **Production** | `production` *(not yet created)* | `juljakten-alfta` *(create only at launch approval)* | `https://juljakten-alfta.pages.dev/` | `node scripts/export-production.mjs --production` | **Locked (`null`)** |

- **Why a separate staging Pages project?**
  1. Staging gets its own isolated origin (`juljakten-alfta-staging.pages.dev`), so staging test saves in `localStorage` never mix with production and staging deploys can never touch the public launch URL.
  2. Staging automatically emits `X-Robots-Tag: noindex, nofollow` in `_headers` and `Disallow: /` in `robots.txt` so search engines do not index staging.
  3. Staging can be gated behind free Cloudflare Access (Email One-Time-PIN) so only Johan and authorized testers can open it.

---

## 2. Step-by-Step Setup for Johan (100% Free — No Card Required)

### Step A — Create a free Cloudflare account
1. Open `https://dash.cloudflare.com/sign-up`.
2. Enter your email address and a strong password, then verify your email.
3. Choose the **Free** plan when prompted. Do **not** purchase a domain or paid add-ons.

### Step B — Connect GitHub and create the Staging Pages project
1. In the left sidebar of the Cloudflare Dashboard, click **Workers & Pages**.
2. Click **Create** → switch to the **Pages** tab → click **Connect to Git**.
3. Click **Connect GitHub**, sign in to `alftajohan-sys`, and grant Cloudflare Pages access to the `alftajohan-sys/juljakten-alfta` repository.
4. Select **`alftajohan-sys/juljakten-alfta`** and click **Begin setup**.
5. Fill in the exact staging project settings:
   - **Project name:** `juljakten-alfta-staging` *(keeps `juljakten-alfta` reserved for the permanent public launch URL)*
   - **Production branch (of this staging project):** `staging`
   - **Framework preset:** `None`
   - **Build command:** `node scripts/export-production.mjs --staging`
   - **Build output directory:** `dist`
6. Expand **Environment variables (advanced)** → **Add variable**:
   - Variable name: `NODE_VERSION`
   - Value: `22`
7. Click **Save and Deploy**.
8. Wait ~30–60 seconds for the build log to print `EXPORT OK (staging): v359.html -> dist/index.html` and finish deploying. Note the resulting staging URL (e.g., `https://juljakten-alfta-staging.pages.dev/`).

### Step C — Protect Staging Access (Practical Free Protection)
Staging already blocks search crawlers (`X-Robots-Tag: noindex, nofollow` + `robots.txt`). To also prevent casual visitors from opening staging before Christmas Eve:

1. In Cloudflare Dashboard → **Workers & Pages → `juljakten-alfta-staging` → Settings → General → Access Policy**, click **Enable Access Policy** (uses Cloudflare Zero Trust **Free** plan — up to 50 users at \$0; requires adding a free Zero Trust team name if prompted; note Cloudflare Zero Trust may ask for a payment method for anti-abuse verification on the \$0 Free tier—if you prefer not to enter a card, keep the staging URL private/unlisted and rely on `noindex` + `robots.txt` instead).
2. If enabling Access Policy: create an **Allow** rule with **Emails** containing only Johan's email address (and any invited tester). Visitors will receive a one-time email login PIN before staging loads.
3. Never share the staging URL publicly on social media or community channels.

---

## 3. Authorized Small-Scale Staging Verification Checklist

Run **only** single-user checks below (no high-volume load testing against Cloudflare or GitHub).

### Automated Single-Client Header & Asset Check
From the repository root (if Access Policy is not blocking non-browser requests):
```sh
node qa/verify-staging.mjs https://juljakten-alfta-staging.pages.dev/
```
Verify all checks print `PASS`:
- [ ] **HTTPS:** Served over `https://` with valid Cloudflare TLS certificate (and `http://` redirects to `https://`).
- [ ] **Manifest:** `/deployment-manifest.json` reports `sourceBuild: "v359.html"`, `channel: "staging"`, `externalCdnFree: true`, `fileCount: 74`.
- [ ] **Noindex protection:** `/` returns `X-Robots-Tag: noindex, nofollow`, and `/robots.txt` returns `Disallow: /`.
- [ ] **Actual Cloudflare response & cache headers:**
  - `/` & `/index.html`: `Cache-Control: public, max-age=0, must-revalidate`
  - Versioned immutable files (`/vendor/three-0.170.0/three.module.min.js`, `/ekmans-v040.glb`, `/intro-v1/intro-v3.js`, `/adventure/quest-v5.js`): `Cache-Control: public, max-age=31536000, immutable`
  - Unversioned mutable assets (`/assets/juljakten-start.webp`, `/Hidden%20Winter%20Village.mp3`): `Cache-Control: public, max-age=3600, must-revalidate`
  - Inspect `cf-cache-status`, `content-encoding` (`br`/`gzip`), and exact transfer size of `ekmans-v040.glb` on live Cloudflare edge.

### Manual Browser & Mobile Verification (1 Desktop + 1 Mobile Device)
- [ ] **Cold startup (DevTools Network, Disable cache ON):**
  - Title screen transfers ~0.47–0.50 MB across 3 requests (`/`, `juljakten-start.webp`, `intro-v3.js`).
  - `Hidden Winter Village.mp3` and `intro-v1/assets/*.webp` do **not** start downloading until clicking **Starta Spelet**.
  - Clicking **Starta Spelet** starts music smoothly, plays Scene 1 with zero blank frames, and **Hoppa över intro** transitions cleanly to 3D Alfta (`3.59 — Lokal laddning & prestanda`, `3D prototype · 40° camera`, Ekmans GLB rendered).
  - **0 console errors, 0 failed HTTP requests.**
- [ ] **Warm startup (Disable cache OFF, normal reload):**
  - Reload `/` and confirm `/` revalidates (`304` or fast `200`) while immutable assets load from browser memory/disk cache.
- [ ] **External dependency blocking test:**
  - In Chrome DevTools → **Network → Request blocking**, block `cdn.jsdelivr.net`, `esm.sh`, and `upload.wikimedia.org`.
  - Reload and verify the entire 3D town, Ekmans GLB, intro, and Hemköp mini-game (with embedded offline red wordmark fallback) work with zero broken visuals or errors.
- [ ] **Mobile browser compatibility (Johan's Android Chrome + iOS Safari if available):**
  - Portrait (`390×844` / phone natural) and landscape: title screen, intro, 3D town, floating joystick, music toggle, `Ryggsäck`, and rotate button work without scrolling or clipped UI.
- [ ] **Save persistence (`localStorage`):**
  - Complete at least one mission (or verify existing staging save), reload the page, and confirm progress in `juljakten.adventure.v1` persists cleanly on `juljakten-alfta-staging.pages.dev`.
- [ ] **Rollback drill (on staging only!):**
  - Push a trivial non-gameplay staging test commit (or trigger a second staging deployment via Dashboard **Retry deployment**), then in **Deployments → previous deployment → `...` → Rollback to this deployment**, verify instant rollback succeeds and `localStorage` save progress remains intact after reload.
