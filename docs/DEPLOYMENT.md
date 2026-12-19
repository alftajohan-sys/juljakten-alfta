# Juljakten i Alfta — Release & Deployment Workflow

## Branch & Hosting Architecture (100% Free Tier)

| Channel | Git Branch | Host | Public URL | Purpose |
|---|---|---|---|---|
| **Development** | `main` | GitHub Pages (legacy `/` build) | `https://alftajohan-sys.github.io/juljakten-alfta/vNNN.html` | Numbered dev/QA builds, rollback archive, and emergency backup |
| **Production** | `production` | Cloudflare Pages (Free plan) | `https://<project>.pages.dev/` (permanent public origin) | Public Christmas Eve launch (unlimited static bandwidth & global edge) |

- **No paid custom domain, database, paid tier, or backend is required.**
- **Origin & `localStorage` rule:** Browser `localStorage` (`juljakten.adventure.v1`) is scoped strictly by **origin** (`scheme + host + port`), not path. Serving every future approved release at `/` (`index.html`) on one permanent `*.pages.dev` origin preserves player progression across all updates and emergency hotfixes.

---

## Automated Production Export (`scripts/export-production.mjs`)

The zero-dependency export script builds a minimal static bundle in `dist/` (ignored by Git):

- **Local / preview export** (never deploys to production):
  ```sh
  node scripts/export-production.mjs v359.html --preview
  ```
- **Production build** (run by Cloudflare Pages on the `production` branch):
  ```sh
  node scripts/export-production.mjs --production
  ```

### Built-in Safety Gates
1. **Approval lock (`scripts/release-config.json`):** `--production` fails immediately unless `approvedProductionBuild` is explicitly set to a valid `vNNN.html`. On `main`, `approvedProductionBuild` remains `null` so an unapproved development build can never be deployed accidentally.
2. **Zero external runtime CDN enforcement:** Export fails if any external CDN (`cdn.jsdelivr.net`, `esm.sh`, `unpkg.com`, `cdnjs.cloudflare.com`) appears in the target HTML or active JS modules.
3. **Complete dependency & integrity checks:** Recursively discovers all active ES modules, external `<script src>` files, vendored Three.js 0.170.0 + `LICENSE`, intro artwork, all 16 mission scene cards and mini-game assets, audio, and GLB models; fails if any referenced file is missing; verifies SHA-256 checksums post-export; enforces Cloudflare Pages limits (≤ 25 MiB/file, ≤ 20,000 files, ≤ 100 `_headers` rules).
4. **Output contents (`dist/`):**
   - `dist/index.html` (promoted from the approved `vNNN.html`; source HTML is never modified)
   - Only active runtime files preserving relative paths (no historical `v*.html`, `qa/`, `docs/`, unused GLBs, or old module versions)
   - `dist/_headers` (safe Cloudflare Pages caching rules)
   - `dist/deployment-manifest.json` (file count, byte sizes, SHA-256 checksums, cache policy per file)

---

## Safe Caching Policy (`dist/_headers`)

- **HTML entry points (`/`, `/index.html`, `/*.html`, `/deployment-manifest.json`):** `Cache-Control: public, max-age=0, must-revalidate`. Ensures emergency fixes and rollbacks take effect immediately and prevents mismatched old HTML + new JS module combinations.
- **Reliably versioned files/directories only:** `Cache-Control: public, max-age=31536000, immutable` — applied strictly to pinned `vendor/three-0.170.0/*`, `minigames/assets/flora-v2/*`, and explicitly versioned `-vN` files (e.g., `ekmans-v040.glb`, `intro-v3.js`, `quest-v5.js`, active versioned mini-game modules). Because `AGENTS.md` requires incrementing filenames on every module/asset edit, these URLs never mutate in place.
- **Unversioned / mutable assets (default `/*`):** `Cache-Control: public, max-age=3600, must-revalidate` (covers MP3 audio, `assets/juljakten-start.webp`, unversioned `adventure/scenes/*.webp`, `intro-v1/assets/*.webp`, and `minigames/assets/permia/*`). Fast during a play session while safely revalidating updates within an hour.

---

## Cloudflare Pages Setup Instructions for Johan (When Approved)

> Do **not** promote or publish publicly until Johan explicitly approves the final release candidate.

1. Sign in to the free Cloudflare Dashboard (`https://dash.cloudflare.com/`).
2. Go to **Workers & Pages → Create → Pages → Connect to Git** and select `alftajohan-sys/juljakten-alfta`.
3. Configure the project:
   - **Project name:** choose the permanent public name (e.g., `juljakten-alfta`, giving permanent URL `https://juljakten-alfta.pages.dev/`).
   - **Production branch:** `production` *(not `main`!)*
   - **Framework preset:** None
   - **Build command:** `node scripts/export-production.mjs --production`
   - **Build output directory:** `dist`
   - **Environment variables:** `NODE_VERSION = 22` (or any Node 20+ LTS)
4. **Promoting an approved build (only after owner signoff):**
   - Create/update the `production` branch from the approved `main` commit.
   - Set `"approvedProductionBuild": "vNNN.html"` and `"approvedCommit"` in `scripts/release-config.json` on the `production` branch commit.
   - Push `production` to GitHub. Cloudflare Pages automatically runs `node scripts/export-production.mjs --production`, deploys `dist/`, and publishes `https://<project>.pages.dev/`.
5. **Pre-launch verification:** Open the live `*.pages.dev` URL on desktop and Android Chrome, confirm WebGL rendering, title transfer ~0.5 MB, `Cache-Control` headers in DevTools, 0 console/network errors, and reload `localStorage` persistence.

---

## Emergency Rollback & Backup Hosting

1. **Instant Cloudflare Pages rollback (Primary — preserves `localStorage`):**
   - In Cloudflare Dashboard → **Workers & Pages → `<project>` → Deployments**, open the previous known-good deployment's `...` menu and select **Rollback to this deployment**. Takes effect in seconds on the exact same origin.
2. **Git rollback on `production`:**
   - Reset/revert `production` to the prior approved commit (updating `scripts/release-config.json` if needed) and push.
3. **GitHub Pages emergency backup:**
   - `https://alftajohan-sys.github.io/juljakten-alfta/vNNN.html` remains continuously deployed from `main` as a free fallback.
   - *Caveat:* Because `alftajohan-sys.github.io` is a different browser origin from `*.pages.dev`, player `localStorage` saves do not transfer automatically between the two hosts. Use only if Cloudflare experiences an extended outage.

---

## Local Capacity Verification

Run strictly against `127.0.0.1` (never against public hosts):

```sh
node scripts/export-production.mjs v359.html --preview
node qa/capacity-local.mjs
```

`qa/capacity-local.mjs` serves `dist/` locally with production `_headers` and tests 400, 1,000, and 2,000 simulated startup bursts on loopback. Local tests validate static bundle integrity, header matching, and burst stability—they do **not** simulate internet RTT, TLS handshakes, mobile CPU/WebGL decoding, or Cloudflare's global edge PoPs.
