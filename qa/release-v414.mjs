#!/usr/bin/env node
/* Final Release Candidate v4.14 verification:
   - v414.html differs from v413.html ONLY by origin-gated production telemetry endpoint
   - Endpoint activates ONLY on https://juljakten-alfta.pages.dev (never on staging, GitHub Pages, localhost, previews, or ?dev=1)
   - Production Kontrollcentral wrangler.toml keeps TELEMETRY_ENABLED="false", DEV_BYPASS_ACCESS="false", and fail-closed Access */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const v413 = fs.readFileSync(path.join(root, 'v413.html'), 'utf8');
const v414 = fs.readFileSync(path.join(root, 'v414.html'), 'utf8');
const toml = fs.readFileSync(path.join(root, 'kontrollcentral/wrangler.toml'), 'utf8');

// 1. Strict diff check vs v413.html (zero game content changes!)
const expectedV414 = v413
 .replace('// Review build: endpoint stays null until Johan approves and activates production telemetry.', '// Final RC: verified production endpoint activates ONLY on https://juljakten-alfta.pages.dev (server-side TELEMETRY_ENABLED stays false until launch authorization).')
 .replace(
  ' const endpoint=window.__JUL_TELEMETRY_ENDPOINT__||null;',
  " const endpoint=window.__JUL_TELEMETRY_ENDPOINT__||(window.location.origin==='https://juljakten-alfta.pages.dev'?'https://juljakten-kontrollcentral.alfta-johan.workers.dev/api/ingest/event':null);"
 );
assert.equal(v414, expectedV414, 'v414.html must differ from v413.html ONLY by the origin-gated production telemetry endpoint');
assert.ok(fs.existsSync(path.join(root, 'v413.html')), 'v413.html rollback point must remain intact');

// 2. Kontrollcentral production config safety checks
assert.match(toml, /database_id\s*=\s*"39d10832-1273-43c5-b685-95deb285c7bf"/, 'Production D1 ID must be configured');
assert.match(toml, /ALLOWED_ORIGINS\s*=\s*"https:\/\/juljakten-alfta\.pages\.dev"/, 'Production origin allowlist must match official launch origin');
assert.match(toml, /TELEMETRY_ENABLED\s*=\s*"false"/, 'Production server-side TELEMETRY_ENABLED must remain false until launch authorization');
assert.match(toml, /DEV_BYPASS_ACCESS\s*=\s*"false"/, 'DEV_BYPASS_ACCESS must stay false');

// 3. Production release gate stays locked until Johan approves launch
const relCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/release-config.json'), 'utf8'));
assert.equal(relCfg.approvedProductionBuild, null, 'approvedProductionBuild must stay null until explicit launch authorization');

console.log('PASS release-v414 (origin-gated live endpoint wired, zero content changes, server TELEMETRY_ENABLED=false, production gate locked).');
