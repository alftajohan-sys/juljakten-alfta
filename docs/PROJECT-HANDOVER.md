# Juljakten i Alfta — senior game director handover

Snapshot: 19 December 2026. Target release: Christmas Eve morning, 24 December 2026 (Swedish local time). Owner: Johan Åslund. Goal: a polished, free, child-friendly, Swedish-language local Christmas adventure with recognizable Alfta businesses and places, not a generic holiday village. No advertising or commercial monetization. Do not announce prizes until Johan approves.

## 1. Canonical baseline and workflow

- GitHub repository: https://github.com/alftajohan-sys/juljakten-alfta
- Actual game as of handover: **v359.html** / [Play v3.59](https://alftajohan-sys.github.io/juljakten-alfta/v359.html).
- Rollback builds: v3.58 at `59cd74b5e27f19499004cd78b666e329ce65490e`, v3.57 at `ca046224e25e8bbd4c16ac3891fcf5a35fe33a02`. Keep both for rollback.
- Branch separation (see `docs/DEPLOYMENT.md` and `docs/STAGING-SETUP.md`): `main` serves numbered development builds on GitHub Pages; `staging` serves isolated Cloudflare staging previews (`juljakten-alfta-staging.pages.dev`, `noindex` + optional Access protection) via `node scripts/export-production.mjs --staging`; a dedicated `production` branch is reserved for explicitly approved public releases exported to Cloudflare Pages (`juljakten-alfta.pages.dev`) via `node scripts/export-production.mjs --production` gated by `scripts/release-config.json` (non-circular `approvedSourceCommit` + `approvedBuildSha256`) and locked immutable hashes in `scripts/immutable-asset-registry.json`. Do not use the historical `index.html` as starting source and do not promote to `production` without explicit owner signoff.
- When a task arrives, inspect HEAD and the highest current numbered HTML referenced by the latest game commit. Increment the version (e.g. `v360.html`), copy the latest main HTML, version changed modules and update imports. No previous release modifications. Single coherent push; verify actual deployment.
- No bundler or backend. Serve the repository over HTTP. As of v3.59, official Three.js 0.170.0 (`three.module.min.js`, `GLTFLoader.js`, `BufferGeometryUtils.js`, `LICENSE`) is vendored locally in `vendor/three-0.170.0/` using a single runtime instance with zero external runtime CDN dependencies. QA dependencies in `qa/` remain dev-only.

## 2. Story / game direction

**Mysteriet med den försvunna kontrollen.** A malfunctioning snow cannon has buried parts of Alfta. Its control unit is missing. Players explore town, help 16 local businesses/places and earn equipment needed for a final rescue at Nabban. Friendly Christmas tone, Swedish UI, familiar geography, no spoilers in public marketing.

Current quest implementation has an open-order backpack, directions option, animated player-relative directional arrow/wayfinder, 16 unique mission rewards, and an existing four-stage equipment selection finale UI. This does **not** mean the final experience is approved: Johan has specific plans for a hidden snowy bend and wants to design the finale later. Do not add a finale trigger, NPC, machine, new equipment, puzzle or new story without his design. Preserve existing progression until instructed how to integrate it.

The newly walkable northeastern snow corridor was identified from the screenshot and tested programmatically, but still needs Johan's location confirmation. Approximate world path from (1990,-1880) via (2010,-2030), (2160,-2230), (2340,-2470), (2525,-2700) to (2690,-2840). Do not change the rest of the snow-wall collision. `SECRET_NORTH=3010` extends the existing northern bounds only for the northeast branch (x >= 1550 and inside the polygon); separate inexpensive snow floor instead of enlarging the painted ground texture. The route contains no newly added finale content.

## 3. Architecture and version map

`v359.html` is the primary world source (inline scripts/styles, 2D fallback, async 3D bootstrap using vendored `vendor/three-0.170.0/`, renderer, 40-degree orthographic follow camera, building geometry, roads, decorations, snow, player, entry triggers, HUD, movement, deferred music boot, quest integration).
- World coordinates x/z; most legacy 2D collision code calls the z coordinate y. `buildings`, `hits(b,x,y)`, `blocked(x,y)`, `snowBoundary`, `snowInside`, `driftBlocked`, `waterBlocked`, `makeEntrancePrompt`, `near*` are key anchors. Do not confuse local meshes (sometimes rotated by Pi) with world-space entrance positions. `W=4300,H=3550,WEST=1050,NORTH=2050,SECRET_NORTH=3010`.
- `adventure/quest-v5.js`: mission list and entrance locations, intros/cutscenes, backpack, progress, completion, final stage state, saved data. `adventure/wayfinding-v1.js`: navigation and entrance radii. `adventure/scenes/`: intro art. Use existing state, IDs and data contract instead of parallel save system. New quest version must preserve `juljakten.adventure.v1`.
- Entry flow: `quest.intro(id)` -> lazy import module -> set active/suspend map -> start function(T, renderer, onExit) -> completion event `juljakten:mission-complete` with `detail.id` -> clean up and returnToMap. Exact wrapper varies by mini-game; inspect before edits. Completion only on actual win, once, not on premature exit. Escape/exit/re-entry must release animation frames, pointer captures, listeners and dispose owned renderer/meshes/textures/audio. Never dispose the main map renderer.
- `intro-v1/intro-v3.js` and intro art: main start sequence with progressive scene preloading (zero title-screen eager preload; Scene 1 loads during title fadeout, Scenes 2–4 preload sequentially ahead of playback with slow-network boundary hold). Main theme `Hidden Winter Village.mp3` defers loading via `data-src` + `preload="none"` until `Starta Spelet`; workshop soundtrack `Wrench & Whistle.mp3`; restore main theme on exit and respect music toggle. Browser audio starts on interaction.
- `minigames/mobile-orientation-v1.js`: request native fullscreen/orientation lock if supported, physical rotation prompt otherwise. `input-comfort-v1.js`: floating stick, dead zone, pointer IDs, instant press. `instruction-ui-v2.js`: common instruction panel. Map/dev camera zoom remains accessible for testing; disable for release with owner's permission. Responsive controls must use pointer events, not only mouse events.
- Snow perimeter optimization v3.52: cull tiles outside view; ground classifier packed (~2 bits/pixel), downsample texture depending on device; no massive invisible exterior mesh. Maintain mobile performance and existing snow appearance.

## 4. All 16 current missions

These files are the actual imports of v358, not the older variants. Entrance coordinates and reward mapping are authoritative in quest-v5.js. UI text is Swedish. Preserve task lengths and established mechanics unless a new request says otherwise.

| ID / location | Active module in minigames/ | Established gameplay |
|---|---|---|
| wash: Woxnadalens Bilservice | wash-v14-quest.js | First-person pressure washing, 32 dirt spots, spray and progress, hint for last five, mechanic Stånk-Tommy, distinct music. Recent visual polish. |
| ica: ICA Alftahallen | ica-checkout-v12-quest.js | 10 customers, scan items, totals, card payment input with wrong total rejection, branded bag, reward. |
| ekmans: Ekmans Hem & Färg | ekmans-checkout-v8-quest.js | Same 10-customer structure with shop-specific products, art/signage and bag. |
| grill: Grillhuset | grill-cooking-v10-quest.js | Prepare/serve orders. Preserve existing pacing. Latest exterior v3.58 small roof sign; entrance beneath it, near world (1190,867). |
| pizza: Alfta Restaurang & Pizzeria | pizza-cooking-v10-quest.js | 5 pizzas: sauce, cheese, toppings, peel, bake, box, serve. |
| school: Alftaskolan | school-run-v12-cutscene.js | Three-lane chase, 3 lives, jump, power slide, elf trip and backpack handover to Vilda. Recent model art and wardrobe improvement. |
| apotek: Apoteket | apotek-sort-v3-quest.js | Sort exactly 60 pills, 20 per color, three glass jars. |
| rek: Rekonomerna | rekonomerna-office-v5-quest.js | Sort documents, stamp with feedback, paper clips into jars. |
| lin: Linbageriet | lin-clean-v10-quest.js | Bakery chaos cleanup/current mini-game; original holiday imp intro animation. Earlier kneading prototype is NOT current. |
| flora: Interflora | flora-pixel-v9-quest.js | Build 5 Christmas groups; approved look/mechanics. |
| permia: Permia Inredningar | permia-assembly-v4-quest.js | Assemble furniture using part selection/slots; five existing recipes. |
| napoli: Napoli | napoli-boxes-v2-quest.js | 6 pizza boxes with fold sequence (not the older ATV delivery plan). |
| sport: Alfta Sporthall | sporthall-straff-v5-quest.js | Innebandy penalties, 5 goals; aim and shoot. |
| ok: OKQ8 | okq8-fritz-v5-quest.js | Fritz bus/target challenge, 5 hits; aim/shoot controls. |
| gnutt: Bobo & Gnuttarna | gnuttarna-julpynt-v3-quest.js | 14 decoration steps; house must look undecorated until completion and remain decorated thereafter. |
| hem: Hemköp | hemkop-varumottagning-v2-quest.js | 5 pallets, hook and deliver to bays. *External dependency note:* line 29 makes an optional best-effort fetch to `upload.wikimedia.org/.../Hemkop_logo.svg` with an embedded offline-safe canvas wordmark fallback; preserve fallback now and remove external URL completely during final release polish. |

Shared checkout art: `checkout-illustrated-v2.js` uses original 2D customer atlas `minigames/assets/checkout-customers-v1.webp` with depth-tested mesh, 3D fallback, viewport-aware up-to-22% larger portraits. Maintain customers behind counter and UI. `checkout-bag-v1.js` uses real open gusseted kraft-paper bag, branded front, handles and two-stage grocery arc/drop that occludes goods. `checkout-polish-v2.js` shared materials/camera. Bakery imp artwork `minigames/assets/bakery-imp-v1.webp`. Do not replace approved art just to standardize or make assets visually flatter.

## 5. Approved town work: protect these decisions

Town is an original stylized 3D recreation with warm, cozy Swedish winter atmosphere, recognizable real Alfta building massing/signage; buildings and roads intentionally scaled relative to true geography. Maintain the approved 40-degree orthographic perspective. Preserve: ICA corner entrance, parking behind and two side roads, bus turn/stop south; Ekmans next to ICA; Långgatan two sidewalks, beveled curbs, crossings, Voxnan bridge; Alftaskolan's corridor/building wings, library/cafeteria entrances, parking and roundabouts; Sporthallen; Maxim restaurant; Interflora fence/benches; Hemköp and its two parking lots; parent house, white villa and apartments; old school; Centrumhuset exterior/parking; Napoli and Alfta Restaurang & Pizzeria; Permia fence; workshop; Alfta Kyrka cemetery layout/fences; Alfta Vårdcentral two entrances; railway crossings; exterior snow piles and collision. No replacement with generic buildings. Christmas trees/presents thoughtfully placed, no blue with gold/yellow (owner's color rule); readable signage, ambient snowfall, footprints, walking sounds.

Småstadsliv characters have user-reported written permission; preserve Stånk-Tommy, Fritz and relevant references. Bobo/Gnuttarna character models and corresponding intro were approved before later decoration gating fix. Do not infer permission for unrelated copyrighted characters/music/levels; use original or authorized assets. Vilda is the owner's daughter; preserve character identity.

## 6. Most recent work and actual acceptance status

- v3.52: optimized massive snow-wall geometry and memory; dev zoom kept.
- v3.53–55: shortened specified task counts, enhanced store visuals, mobile controls, landscape and pointer responsiveness. Real phone feel still needs user test.
- v3.56: improved checkout art to 2D customer portraits in 3D shops, bakery intro animation, workshop visuals and quest-gated exterior decorations. User then requested larger NPCs and better bags.
- v3.57: portrait scaling, open branded paper bags, pack animation, school model improvements, northeast passage collision/floor extension. Automated tests passed: checkout full 10-customer workflow incl. wrong payments, pharmacy 60 real pointer drags, school chase controls and scripted ending, route through corridor and 16 mission entrance navigation. **Actual browser/device art approval and exact secret-area confirmation outstanding.**
- v3.58: removed oversized Grillhuset rear board, retained small roof board, placed entry below small sign on camera-facing kiosk wall; adjusted collision to exact main plus kiosk footprints and quest location. Automated path/collision checks passed. Visual placement awaiting owner approval.
- v3.59: release infrastructure & loading optimization — vendored Three.js 0.170.0 + GLTFLoader locally (`vendor/three-0.170.0/`, single runtime instance, zero external CDN dependencies), deferred `Hidden Winter Village.mp3` until user start, replaced eager intro preload with progressive scene loading (`intro-v1/intro-v3.js`, cutting initial title-screen wire load from ~5.59 MB to ~0.47 MB), added zero-dependency production export script (`scripts/export-production.mjs`) with approval gate (`scripts/release-config.json`), safe Cloudflare `_headers` caching, deployment manifest + checksums, local capacity harness (`qa/capacity-local.mjs`), and branch separation workflow (`docs/DEPLOYMENT.md`). No gameplay, art, map, or finale changes. Public Cloudflare production deployment held pending owner approval.

## 7. Priority before release (owner to confirm)

1. P0: confirm the secret passage location with Johan and receive the finale design; implement only then. Gate finale correctly, preserve progress, test early/late/reload/re-entry, and protect spoilers.
2. P0: complete end-to-end live QA from new game through all 16 missions and finale (including alternate mission order), invalid input, exits/restarts, save/reload, win replay. Fix game-breaking issues first.
3. P0: real Android Chrome and iOS Safari testing where available (portrait/landscape, right-stick aim, shoot, joystick, swipe, drag/drop, responsive transitions, touch cancellation/multitouch). Compare feel and visibility, not merely code presence.
4. P1: owner visual approval of latest checkout NPC/bag, school, workshop, Linbageriet animations, Bobo decoration state, and Grillhuset placement. Improve only requested weaknesses, keep approved content.
5. P1: performance and resource QA on real mobile; no long stalls, unsafe memory growth or slow first interaction; maintain culled wall. Review audio transition, contrast, readable UI, progress feedback.
6. Release gate: finalize public entry, hide dev HUD/zoom/collision tools (not before approval), clean placeholder/draft labels, remove the optional Wikimedia logo fetch in `minigames/hemkop-varumottagning-v2-quest.js` (keeping local/embedded wordmark so zero third-party network calls remain), check title/metadata, release links, all assets/copyright permissions, audio and accessibility. Confirm no ads, no unapproved sponsor/prize claims. Explicit owner signoff before making the public launch link.

## 8. Reporting and handoff after each change
Record version + commit + short owner issue, altered files, exact tests (pass/fail/not run), screenshots at desktop/mobile, remaining limitations, regression risks, rollback version, and whether owner visual approval is pending. Do not call something approved because it passed code tests. Keep `README.md` current baseline after approved releases; do not overwrite historical version files.
