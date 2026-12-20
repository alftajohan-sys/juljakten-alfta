# Release quality and regression checklist

**Status definition:** PASS = actually tested result; FAIL = reproduced defect; NOT RUN = untested; OWNER APPROVED = Johan explicitly accepts the feature. Automated mocks do not prove actual rendering, visual approval, device performance, audio quality or full gameplay. A build may pass the automated checks but fail release QA.

## Automated checks
From repo root: `npm --prefix qa install`, then `npm --prefix qa test -- v358.html` (replace with actual target build). See [qa/README](../qa/README.md). Run before committing. Keep contract tests current when changing implementation, not by weakening behavior assertions. If a planned change modifies the finale, adjust the baseline finale expectations to the approved new requirements.

Checks cover HTML/local imports and syntax, mission state and selected mini-game logic, 16 baseline entrance routes and northern collision, 10 customers each checkout on desktop and phone-size mocked canvas (including raycasts, wrong and correct payments), 60 pill drags, school phase/animation smoke. Route test recreates source collision with mock canvas; actual decorative collision and WebGL must be checked live. Optional extra test for portrait atlas. The school ending smoke jumps to the ending rather than playing every obstacle. Test on a real WebGL browser as well.

## P0: End-to-end game and state (release-blocking)
- [ ] Fresh browser session / clear only the test profile: intro starts, title and music, playable town, Swedish text, correct game version.
- [ ] Visit each actual entrance on foot (not teleporting in real acceptance), open intro, enter, exit early, re-enter and complete. All 16 earn exactly one unique reward; no premature rewards. Map controls resume; no stale overlay, sounds or frozen camera.
- [ ] Complete missions in both natural and varied order, confirm backpack counter and direction arrow always point to reachable selected mission. Test entrance at Grillhuset small kiosk; old location must no longer open it.
- [ ] Save after several missions, refresh, re-enter, verify no duplicates/corruption or lost progress. On Bobo & Gnuttarna, test fresh exterior undecorated; leave early, still undecorated; complete, see decorations, reload and see them remain.
- [ ] Test movement against all building footprints, bridge, water, pavements, railroad crossings, snow banks. Ensure no path through solid geometry, inaccessible facility or permanently stuck player.
- [ ] Walk the northeast hidden corridor to end and back, camera at normal zoom, no black holes/terrain seam, footprint and collision. Confirm exact intended location with owner. No finale feature additions without approved brief.
- [ ] Finale (current placeholder/equipment UI or replacement according to Johan): cannot complete before prerequisites, correct/incorrect actions have feedback, exit/refresh cannot strand progression, win stored once, replay/new-game/reset only as approved.

## P0: Mobile controls / viewport
Use actual Android Chrome (owner has Pixel), iOS Safari if available, plus desktop mouse/keyboard. Device emulation is supplementary, not a substitute.
- [ ] 390x844 and 360x640 portrait, 844x390 landscape, desktop 1280x720 & 1920x1080. Safe area, no clipped HUD, no hidden buttons or blocked game objects, no browser scrolling/zoom gestures during game.
- [ ] Native rotate / fullscreen button; if browser prevents lock, clear Swedish notice and physical rotation works. Rotate during gameplay and resize; controls/aim transform correctly, no lost progress. Leave and re-enter orientation states.
- [ ] Map and first-person stick: responsive on touch down, smooth diagonal, stable deadzone, no acceleration lag, maximum speed consistent. Hold movement and aim/shoot at same time; independent pointer IDs. Drop touch outside area, switch apps, cancel, lose capture, blur: no stuck movement or fire.
- [ ] OKQ8 and Sporthallen: aim and shoot easily in landscape; action buttons large enough, finger not obstructing targets; touch sensitivity, accurate aim, no ghost/double shots. Work with keyboard/mouse.
- [ ] School: swipe and on-screen controls both respond; lane change, jump and sliding, hit/lose lives/retry, ending handover. Model joints and collision remain consistent.
- [ ] Checkout: tap all products with correct hit targets; 10 customers x2, wrong keypad value rejected, correct accepted; NPC face and totals visible, bag opening and actual product occlusion. No tiny buttons.
- [ ] Apoteket: every pill draggable to matching jar, mismatched placement rejected, all 60, no lost pill, cancel and retry, finish.
- [ ] Drag/placement games: correct pointer coordinates when scaled or rotated, errors return object safely, progress not incremented twice.

## P1: Visual and gameplay review
Use screenshots/video of each changed scene and side-by-side last-approved version where relevant.
- [ ] Overall Alfta identity, road/roof/entrance/signage, snow/lighting, cozy holiday look; no broken textures, visible holes, clipping, flat accidental billboard artifacts, bad shadows, characters through counter, bags mirrored or goods hovering.
- [ ] ICA/Ekmans: enlarged original portraits align floor/behind counter, visible head, varied customers, decal text correctly oriented, open bag, visible groceries descend before disappearing, brand identity.
- [ ] Grillhuset: single small visible sign, actual accessible kiosk door/prompt under it, main board gone.
- [ ] School: detailed Vilda/elf/runner, animated arms/legs, slide, collision, expressive end handover; no skin/cloth intersections.
- [ ] Bakery intro: clean animation, no sudden jumps, tools visible, original troublemaker illustration matches art direction. Powerwash: cleanable spots not hidden/unreachable, water feedback, late hint, victory/return, Stånk-Tommy resemblance, garage detail.
- [ ] Every scene: instructions concise and Swedish, visible score/progress, feedback for actions, clear success and exit. Music/sounds not unexpectedly louder, start/stop/resume appropriate.
- [ ] Task length remains ICA/Ekmans 10 customers each; Apoteket 60 pills; all other existing lengths unchanged unless approved.

## P1: Performance and resilience
- [ ] Normal-camera movement on physical mid-range Android; observe frame pacing and input latency, quantify where tools permit. No claimed FPS without measurement.
- [ ] 5 repeated enter/exit cycles; inspect memory/listeners/renderers/audio, no rising unexplained loads, no overlapping animation loops, no game hang on failed import/asset.
- [ ] Keep snow wall optimized and normal camera release-tested; developer zoom is not a consumer feature. Test weak network / reload; asset URLs correct on GitHub Pages subpath.
- [ ] Validate browser console, network failures, missing 404 assets, broken imports, exceptions. Check reload/back button and pause after tab hidden.

## Release gate and report
- [ ] All P0 green with reproducible evidence, P1 accepted or explicitly deferred by owner. No speculative claims of "fully tested."
- [ ] Review exact live version and deployed commit. Make final public entry and hide debug controls only once authorized. No unapproved launch, prize or sponsor claims.
- [ ] Verify approved art and permissioned assets, no copied unrelated game assets, no secrets or personal data exposed. No ads or paywalls.
- [ ] Final release polish: remove the optional external Wikimedia logo fetch (`upload.wikimedia.org/.../Hemkop_logo.svg`) in `minigames/hemkop-varumottagning-v2-quest.js` (keeping its offline-safe embedded wordmark or a local permissioned asset) so zero third-party network calls remain anywhere in the game.
- [ ] Verify immutable asset registry (`scripts/immutable-asset-registry.json`) and non-circular production gate (`scripts/release-config.json`) pass cleanly before promoting to `production`.
- [ ] Owner accepts live build, keep rollback URL and stable source version. Send exact game URL, commit, deployment run and observed conclusion.

## v3.76 Feature Freeze Status (2026-12-20)
- **Automated QA (`npm --prefix qa test -- v376.html`):** PASS — 18/18 active checks passing (`syntax`, `immutable` 43 locked assets, `headers` 280 paths / 70 rules zero-overlap, `logic`, `routes` 16/16, `navigation` 16/16, `mobile-v363`, `dev-finale-v367`, `public-v372`, `minigame-init-v373`, `soundtracks-v375`, `sfx-v376`, `audio-v371` after updating intro check for `intro-v5.js`, `checkout` desktop & portrait, `school`).
- **Real-browser CDP verification (`v376.html`):** PASS — normal mode hides all dev HUD/finale panels (`noLightingGlobal: true`), `?dev=1` enables dev controls without v3.77 lighting panel, intro plays & skips cleanly, global mute persists and blocks SFX across reload, save intact, all 16 mini-games initialize & exit cleanly (`ERRORS: []`), Bilservice confirms `hasTommy: false` & `32` stains.
- **Production export preview (`node scripts/export-production.mjs v376.html --preview`):** PASS — `278` runtime files (`280` total with metadata), `64,567,172` bytes (`61.58 MiB`), `248` immutable versioned files, `0` leaked previews / QA files / v3.77 lighting files, SHA-256 `daa5ec149ecb96748dbfc35267eaa5f21090f8efb179863677ec3622998ea10d`.
- **Remaining before public launch:** Physical iOS/Android mobile audio/touch subjective check, real high-volume traffic test, Cloudflare production approval/deployment gate (`scripts/release-config.json`), and future diploma/prize system (if approved by Johan).

Use issue severity: P0 game-breaking/release blocker (cannot finish, save loss, unrecoverable crash, collision trap); P1 significant quality/mobile/performance flaw; P2 visual polish; P3 nice-to-have. Report actual repro steps, device/browser/version, expected/observed, screenshots, and whether reproducible. Do not mix several unrelated fixes just because they appeared in one review.
