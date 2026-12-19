# Juljakten regression harness
Run from the repository root with Node.js 20+ (modern LTS), npm, and an internet connection to install test-only dependencies:
```sh
npm --prefix qa install
npm --prefix qa test -- v359.html
```
To test the exported production bundle locally (400 / 1,000 / 2,000 burst sessions strictly on `127.0.0.1`):
```sh
node scripts/export-production.mjs v359.html --preview
node qa/capacity-local.mjs
```
Specify the exact latest candidate HTML in the second command. It discovers its active JavaScript imports. This suite is for v3.58 architecture and later compatible builds; if structure changes, update instrumentation adapters deliberately with tests still enforcing the agreed contract. During an approved redesign, adjust assertions only to the owner's new specification.

To verify an authorized Cloudflare staging deployment (single-client HTTP/header/ETag check, no load test):
```sh
node qa/verify-staging.mjs https://juljakten-alfta-staging.pages.dev/
```
Tests run syntax/dependency traversal; immutable asset non-overwrite verification (`scripts/immutable-asset-registry.json`); fixed baseline mission state and mini-game logic; extracted map collision/entrance routing; mock desktop and portrait checkout/payment and pharmacy drags; school intro, controls and scripted ending. Mock DOM/canvas and Three.js math are not real browser WebGL. Use docs/QA-CHECKLIST.md for actual playthroughs and visual/mobile acceptance. Route check does not recreate every decoration collider or the exact RNG state of the complete map.

Temporary instrumented modules are named `minigames/.qa-<pid>-*.mjs` and removed on normal process exit (if terminated forcibly, remove leftovers). They must not be committed. Do not import them from game code. The optional `JUL_THREE_FILE` environment variable lets a developer use an existing local Three.js 0.170.0 module rather than npm; normally leave it unset. No test dependencies are used by the game. Do not upload node_modules. Running tests does not commit or deploy anything.
