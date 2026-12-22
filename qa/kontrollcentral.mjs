#!/usr/bin/env node
/* Production-readiness automated QA suite for Juljaktens Kontrollcentral.
   Covers:
   1. Cloudflare Access RS256 JWT enforcement & fail-closed checks
   2. Strict ingestion schema, Origin allowlist, text/plain preflight-free POST, and PII rejection
   3. Atomic db.batch() rollback guarantee (no partial counter drift on simulated mid-batch failure!)
   4. Daily NEW vs Daily ACTIVE unique browser profiles (with returning multi-day profiles)
   5. Strict 24–28 Dec 2026 (Europe/Stockholm) reporting window enforcement at ingestion AND query layers
   6. Idempotency (duplicate starts, mini-games, completions, diploma reprints/spelling edits) + individual siblings
   7. Prize management CRUD + reserve % planning calculation + UTF-8 BOM CSV export + 60s cache invalidation
   8. Ephemeral rate limiting + zero IP persistence
   9. telemetry-v2.js ack-gated persistence, bounded retries with stable IDs, text/plain Content-Type,
      exclusions (?dev=1, staging, GitHub Pages, previews, webdriver), and offline fault isolation. */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

import worker, { resetWorkerCachesForTest } from '../kontrollcentral/src/worker.js';
import { toStockholmDayKey, isWithinEventWindow } from '../kontrollcentral/src/constants.js';
import {
  createTelemetryClient,
  isTelemetryEnvironmentExcluded,
  TELEMETRY_STATE_KEY,
} from '../adventure/telemetry-v2.js';
import { generateTelemetrySlotId, saveDiplomas, loadDiplomas } from '../adventure/diploma-data-v2.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaSql = fs.readFileSync(path.join(root, 'kontrollcentral', 'schema.sql'), 'utf8');

// Cloudflare D1 adapter with genuine atomic SQLite transaction support for db.batch()!
function createMockD1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(schemaSql);
  let failOnBatchStep = -1;
  return {
    sqlite,
    setFailOnBatchStep(idx) { failOnBatchStep = idx; },
    prepare(sql) {
      const stmt = sqlite.prepare(sql);
      return {
        _sql: sql,
        _stmt: stmt,
        _params: [],
        bind(...params) {
          this._params = params;
          return this;
        },
        async run() {
          const r = stmt.run(...this._params);
          return { success: true, meta: { changes: Number(r.changes || 0) } };
        },
        async first() {
          const row = stmt.get(...this._params);
          return row === undefined ? null : row;
        },
        async all() {
          const results = stmt.all(...this._params);
          return { success: true, results };
        },
      };
    },
    async batch(stmts) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (let i = 0; i < stmts.length; i++) {
          if (i === failOnBatchStep) {
            failOnBatchStep = -1;
            throw new Error('Simulated mid-batch D1 interruption');
          }
          const r = stmts[i]._stmt.run(...stmts[i]._params);
          out.push({ success: true, meta: { changes: Number(r.changes || 0) } });
        }
        sqlite.exec('COMMIT');
        return out;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

function createMemoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

async function createTestAccessIssuer() {
  const kp = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify']
  );
  const pubJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  pubJwk.kid = 'test-kid-1';
  pubJwk.alg = 'RS256';
  pubJwk.use = 'sig';

  const b64u = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const signJwt = async (payload, kid = 'test-kid-1') => {
    const head = b64u({ alg: 'RS256', typ: 'JWT', kid });
    const body = b64u(payload);
    const input = `${head}.${body}`;
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(input));
    return `${input}.${Buffer.from(sig).toString('base64url')}`;
  };
  return { pubJwk, signJwt };
}

const db = createMockD1();
const { pubJwk, signJwt } = await createTestAccessIssuer();
const TEAM_DOMAIN = 'alfta-test.cloudflareaccess.com';
const AUD = 'aud-juljakten-test-2026';
const JOHAN_EMAIL = 'johan@alfta.test';

// Exact Europe/Stockholm (CET = UTC+1) boundary timestamps:
const BEFORE_EVENT_MS = Date.parse('2026-12-23T22:59:00Z'); // 2026-12-23 23:59 CET (OUTSIDE)
const DEC24_STOCKHOLM_MS = Date.parse('2026-12-23T23:30:00Z'); // 2026-12-24 00:30 CET (INSIDE)
const DEC25_STOCKHOLM_MS = Date.parse('2026-12-25T10:15:00Z'); // 2026-12-25 11:15 CET (INSIDE)
const DEC28_LATE_MS = Date.parse('2026-12-28T22:45:00Z');      // 2026-12-28 23:45 CET (INSIDE)
const AFTER_EVENT_MS = Date.parse('2026-12-28T23:05:00Z');     // 2026-12-29 00:05 CET (OUTSIDE)

assert.equal(toStockholmDayKey(BEFORE_EVENT_MS), '2026-12-23');
assert.equal(isWithinEventWindow(toStockholmDayKey(BEFORE_EVENT_MS)), false);
assert.equal(toStockholmDayKey(DEC24_STOCKHOLM_MS), '2026-12-24');
assert.equal(isWithinEventWindow(toStockholmDayKey(DEC24_STOCKHOLM_MS)), true);
assert.equal(toStockholmDayKey(DEC28_LATE_MS), '2026-12-28');
assert.equal(isWithinEventWindow(toStockholmDayKey(DEC28_LATE_MS)), true);
assert.equal(toStockholmDayKey(AFTER_EVENT_MS), '2026-12-29');
assert.equal(isWithinEventWindow(toStockholmDayKey(AFTER_EVENT_MS)), false);

function makeEnv(nowMs = DEC24_STOCKHOLM_MS, overrides = {}) {
  return {
    DB: db,
    ALLOWED_ORIGINS: 'https://juljakten-alfta.pages.dev',
    TELEMETRY_ENABLED: 'true',
    CF_ACCESS_TEAM_DOMAIN: TEAM_DOMAIN,
    CF_ACCESS_AUD: AUD,
    ALLOWED_ADMIN_EMAILS: JOHAN_EMAIL,
    JWKS_OVERRIDE: { keys: [pubJwk] },
    DEV_BYPASS_ACCESS: 'false',
    NOW_MS: String(nowMs),
    ...overrides,
  };
}

async function makeAdminToken(nowMs, overrides = {}) {
  const sec = Math.floor(nowMs / 1000);
  return signJwt({
    iss: `https://${TEAM_DOMAIN}`,
    aud: [AUD],
    email: JOHAN_EMAIL,
    iat: sec - 10,
    nbf: sec - 10,
    exp: sec + 3600,
    ...overrides,
  });
}

async function ingest(payload, {
  nowMs = DEC24_STOCKHOLM_MS,
  origin = 'https://juljakten-alfta.pages.dev',
  ip = '203.0.113.10',
  contentType = 'text/plain;charset=UTF-8',
  envOverrides = {},
} = {}) {
  const req = new Request('https://kontrollcentral.test/api/ingest/event', {
    method: 'POST',
    headers: { 'Content-Type': contentType, Origin: origin, 'CF-Connecting-IP': ip },
    body: JSON.stringify(payload),
  });
  return worker.fetch(req, makeEnv(nowMs, envOverrides));
}

// 1. Cloudflare Access security (fail closed)
{
  assert.equal((await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary'), makeEnv())).status, 401);
  assert.equal((await worker.fetch(new Request('https://kontrollcentral.test/'), makeEnv())).status, 401);
  const wrongEmail = await makeAdminToken(DEC24_STOCKHOLM_MS, { email: 'intruder@example.com' });
  assert.equal((await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', { headers: { 'Cf-Access-Jwt-Assertion': wrongEmail } }), makeEnv())).status, 403);
  const wrongAud = await makeAdminToken(DEC24_STOCKHOLM_MS, { aud: ['wrong-aud'] });
  assert.equal((await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', { headers: { 'Cf-Access-Jwt-Assertion': wrongAud } }), makeEnv())).status, 403);
  const uncfg = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary'), makeEnv(DEC24_STOCKHOLM_MS, { CF_ACCESS_AUD: 'REPLACE_WITH_AUD' }));
  assert.equal(uncfg.status, 503);
  const validTok = await makeAdminToken(DEC24_STOCKHOLM_MS);
  const dashRes = await worker.fetch(new Request('https://kontrollcentral.test/', { headers: { 'Cf-Access-Jwt-Assertion': validTok } }), makeEnv());
  assert.equal(dashRes.status, 200);
  assert.match(await dashRes.text(), /Nya profiler/);
  console.log('PASS Cloudflare Access RS256 JWT enforcement & fail-closed checks');
}

// 2. Event reporting window restriction (24–28 Dec 2026 Europe/Stockholm) at BOTH ingestion and query layers
{
  const preRes = await ingest({ event: 'start', profileId: 'prof_prelaunch01', startId: 'start_prelaunch01' }, { nowMs: BEFORE_EVENT_MS });
  assert.equal(preRes.status, 202);
  assert.equal((await preRes.json()).accepted, false, 'Pre-Dec-24 event must NOT be accepted into event tables');

  const postRes = await ingest({ event: 'start', profileId: 'prof_postevent01', startId: 'start_postevent01' }, { nowMs: AFTER_EVENT_MS });
  assert.equal(postRes.status, 202);
  assert.equal((await postRes.json()).accepted, false, 'Post-Dec-28 event must NOT be accepted into event tables');

  // Even if out-of-window rows somehow existed directly in DB, summary queries must strictly exclude them!
  db.sqlite.prepare(`INSERT INTO profiles VALUES ('prof_stray_dec23', ?, ?, '2026-12-23', ?, '2026-12-23')`).run(BEFORE_EVENT_MS, BEFORE_EVENT_MS, BEFORE_EVENT_MS);
  db.sqlite.prepare(`INSERT INTO game_starts VALUES ('start_stray_dec23', 'prof_stray_dec23', '2026-12-23', ?)`).run(BEFORE_EVENT_MS);
  db.sqlite.prepare(`INSERT INTO diploma_reports VALUES ('prof_stray_dec23', 'slot_stray_dec23', '2026-12-23', ?)`).run(BEFORE_EVENT_MS);
  db.sqlite.prepare(`INSERT INTO minigame_completions VALUES ('prof_stray_dec23', 'ica', '2026-12-23', ?)`).run(BEFORE_EVENT_MS);

  resetWorkerCachesForTest();
  const tok = await makeAdminToken(DEC24_STOCKHOLM_MS);
  const sum = await (await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary?fresh=1', {
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(DEC24_STOCKHOLM_MS))).json();
  assert.equal(sum.kpis.uniqueProfiles, 0, 'Out-of-window Dec 23 profile must be excluded from KPIs');
  assert.equal(sum.kpis.totalStarts, 0);
  assert.equal(sum.kpis.reportedDiplomas, 0);
  assert.equal(sum.minigames.find((m) => m.id === 'ica').completions, 0);
  console.log('PASS Strict 24–28 Dec 2026 Europe/Stockholm window restriction (ingestion + query)');
}

// 3. Atomic db.batch() rollback guarantee (interrupted write leaves ZERO partial state)
{
  db.setFailOnBatchStep(3); // fail right on game_starts insert AFTER profiles + daily_active_profiles
  let threw = false;
  try {
    await ingest({ event: 'start', profileId: 'prof_atomic_0001', startId: 'start_atomic_0001' }, { nowMs: DEC24_STOCKHOLM_MS });
  } catch {
    threw = true;
  }
  assert.equal(threw, true, 'Simulated mid-batch D1 failure should propagate');
  const profCheck = db.sqlite.prepare(`SELECT COUNT(*) AS c FROM profiles WHERE profile_id = 'prof_atomic_0001'`).get();
  const actCheck = db.sqlite.prepare(`SELECT COUNT(*) AS c FROM daily_active_profiles WHERE profile_id = 'prof_atomic_0001'`).get();
  const startCheck = db.sqlite.prepare(`SELECT COUNT(*) AS c FROM game_starts WHERE start_id = 'start_atomic_0001'`).get();
  assert.equal(profCheck.c, 0, 'Rolled-back atomic batch must leave zero partial profile row');
  assert.equal(actCheck.c, 0, 'Rolled-back atomic batch must leave zero partial daily_active row');
  assert.equal(startCheck.c, 0, 'Rolled-back atomic batch must leave zero partial game_starts row');
  console.log('PASS Atomic D1 db.batch() transaction rollback prevents partial-write drift');
}

// 4. PII rejection, text/plain simple POST, idempotency, AND Daily NEW vs Daily ACTIVE unique profiles
{
  const piiRes = await ingest({ event: 'diploma_created', profileId: 'prof_aaaaaaaaaaaa', diplomaSlotId: 'slot_aaaaaaaaaaaa', fullName: 'Elsa' });
  assert.equal(piiRes.status, 400);
  const badOrigin = await ingest({ event: 'start', profileId: 'prof_aaaaaaaaaaaa', startId: 'start_aaaaaaaaaaaa' }, { origin: 'https://evil.example' });
  assert.equal(badOrigin.status, 403);
  // Fail-closed ALLOWED_ORIGINS checks: empty list, wildcard, or missing Origin must ALL return 403!
  const emptyAllowed = await ingest({ event: 'start', profileId: 'prof_aaaaaaaaaaaa', startId: 'start_aaaaaaaaaaaa' }, { envOverrides: { ALLOWED_ORIGINS: '' } });
  assert.equal(emptyAllowed.status, 403, 'Empty ALLOWED_ORIGINS must fail closed with 403');
  const wildAllowed = await ingest({ event: 'start', profileId: 'prof_aaaaaaaaaaaa', startId: 'start_aaaaaaaaaaaa' }, { envOverrides: { ALLOWED_ORIGINS: '*' } });
  assert.equal(wildAllowed.status, 403, 'Wildcard ALLOWED_ORIGINS must fail closed with 403');
  const noOriginReq = new Request('https://kontrollcentral.test/api/ingest/event', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8', 'CF-Connecting-IP': '203.0.113.10' },
    body: JSON.stringify({ event: 'start', profileId: 'prof_aaaaaaaaaaaa', startId: 'start_aaaaaaaaaaaa' }),
  });
  assert.equal((await worker.fetch(noOriginReq, makeEnv())).status, 403, 'Missing Origin header must fail closed with 403');
  // Explicit server-side kill-switch: TELEMETRY_ENABLED=false or unset returns 202 accepted:false with ZERO D1 writes!
  const disabledRes = await ingest({ event: 'start', profileId: 'prof_disabled_0001', startId: 'start_disabled_0001' }, { envOverrides: { TELEMETRY_ENABLED: 'false' } });
  assert.equal(disabledRes.status, 202);
  const disabledBody = await disabledRes.json();
  assert.equal(disabledBody.accepted, false);
  assert.equal(disabledBody.reason, 'telemetry_disabled');
  const unsetRes = await ingest({ event: 'start', profileId: 'prof_disabled_0002', startId: 'start_disabled_0002' }, { envOverrides: { TELEMETRY_ENABLED: '' } });
  assert.equal((await unsetRes.json()).accepted, false);
  assert.equal(db.sqlite.prepare(`SELECT COUNT(*) AS c FROM profiles WHERE profile_id LIKE 'prof_disabled_%'`).get().c, 0, 'Disabled telemetry must write ZERO D1 rows');

  const p1 = 'prof_111111111111';
  const p2 = 'prof_222222222222';
  const s1 = 'start_111111111111';

  // Day 1 (Dec 24): Profile 1 starts, finishes 2 mini-games, completes game, creates 2 sibling diplomas (plus duplicate retries!)
  assert.equal((await ingest({ event: 'start', profileId: p1, startId: s1 }, { nowMs: DEC24_STOCKHOLM_MS })).status, 202);
  assert.equal((await (await ingest({ event: 'start', profileId: p1, startId: s1 }, { nowMs: DEC24_STOCKHOLM_MS + 1000 })).json()).deduplicated, true);
  assert.equal((await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ica' }, { nowMs: DEC24_STOCKHOLM_MS + 2000 })).status, 202);
  assert.equal((await (await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ica' }, { nowMs: DEC24_STOCKHOLM_MS + 3000 })).json()).deduplicated, true);
  assert.equal((await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ok' }, { nowMs: DEC24_STOCKHOLM_MS + 4000 })).status, 202);
  assert.equal((await ingest({ event: 'game_complete', profileId: p1 }, { nowMs: DEC24_STOCKHOLM_MS + 5000 })).status, 202);
  assert.equal((await (await ingest({ event: 'game_complete', profileId: p1 }, { nowMs: DEC24_STOCKHOLM_MS + 6000 })).json()).deduplicated, true);
  assert.equal((await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_child1_0001' }, { nowMs: DEC24_STOCKHOLM_MS + 7000 })).status, 202);
  assert.equal((await (await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_child1_0001' }, { nowMs: DEC24_STOCKHOLM_MS + 8000 })).json()).deduplicated, true);
  assert.equal((await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_sibling_002' }, { nowMs: DEC24_STOCKHOLM_MS + 9000 })).status, 202);

  // Day 2 (Dec 25): Profile 1 RETURNS (active on Dec 25, NOT new!) AND Profile 2 joins NEW on Dec 25!
  assert.equal((await ingest({ event: 'heartbeat', profileId: p1 }, { nowMs: DEC25_STOCKHOLM_MS })).status, 202);
  assert.equal((await ingest({ event: 'start', profileId: p2, startId: 'start_222222222222' }, { nowMs: DEC25_STOCKHOLM_MS + 2 * 60000 })).status, 202);

  resetWorkerCachesForTest();
  const queryNow = DEC25_STOCKHOLM_MS + 10 * 60000;
  const tok = await makeAdminToken(queryNow);
  const summary = await (await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary?fresh=1', {
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(queryNow))).json();

  assert.equal(summary.kpis.activeSessions15m, 2, 'Both returning p1 and new p2 were active within 15 min on Dec 25');
  assert.equal(summary.kpis.uniqueProfiles, 2);
  assert.equal(summary.kpis.totalStarts, 2);
  assert.equal(summary.kpis.completedGames, 1);
  assert.equal(summary.kpis.completionRatePct, 50);
  assert.equal(summary.kpis.reportedDiplomas, 2);

  // Verify Daily NEW vs Daily ACTIVE distinction!
  const dec24 = summary.daily[0];
  const dec25 = summary.daily[1];
  assert.equal(dec24.newProfiles, 1, 'Dec 24 had 1 new profile');
  assert.equal(dec24.activeProfiles, 1, 'Dec 24 had 1 active unique profile');
  assert.equal(dec25.newProfiles, 1, 'Dec 25 had 1 NEW profile (p2 only)');
  assert.equal(dec25.activeProfiles, 2, 'Dec 25 had 2 ACTIVE unique profiles (returning p1 + new p2!)');

  // Verify outside window query reports activeSessions15m = 0 while preserving 24–28 Dec event totals
  resetWorkerCachesForTest();
  const afterTok = await makeAdminToken(AFTER_EVENT_MS);
  const afterSummary = await (await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary?fresh=1', {
    headers: { 'Cf-Access-Jwt-Assertion': afterTok },
  }), makeEnv(AFTER_EVENT_MS))).json();
  assert.equal(afterSummary.reportingPeriod.active, false);
  assert.equal(afterSummary.kpis.activeSessions15m, 0);
  assert.equal(afterSummary.kpis.uniqueProfiles, 2, '24–28 Dec totals remain intact after event closes');

  // Confirm ZERO IP addresses persisted in SQLite
  const dump = JSON.stringify(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t) => db.sqlite.prepare(`SELECT * FROM ${t.name}`).all()));
  assert.equal(dump.includes('203.0.113.10'), false);
  console.log('PASS Daily NEW vs ACTIVE profiles, idempotency, sibling diplomas, and zero IP persistence');
}

// 5. Prize CRUD, reserve math, and UTF-8 BOM CSV export
{
  const tok = await makeAdminToken(DEC25_STOCKHOLM_MS);
  const addRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/prizes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cf-Access-Jwt-Assertion': tok },
    body: JSON.stringify({ companyName: 'ICA Alftahallen', giftType: 'Julgodis', confirmedQty: 1, notes: 'Hämtas i förbutiken' }),
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(addRes.status, 201);
  const added = await addRes.json();
  assert.equal(added.summary.prizes.estimatedRequired, 3);
  assert.equal(added.summary.prizes.remainingNeeded, 2);

  const csvRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/export.csv', {
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(DEC25_STOCKHOLM_MS));
  const csvBytes = new Uint8Array(await csvRes.arrayBuffer());
  assert.deepEqual(Array.from(csvBytes.slice(0, 3)), [0xef, 0xbb, 0xbf]);
  const csv = new TextDecoder('utf-8').decode(csvBytes);
  assert.match(csv, /Nya webbläsarprofiler;Aktiva unika webbläsarprofiler/);
  assert.match(csv, /PLANERINGSUPPSKATTNING/);

  assert.equal((await worker.fetch(new Request(`https://kontrollcentral.test/api/admin/prizes/${added.id}`, {
    method: 'DELETE',
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(DEC25_STOCKHOLM_MS))).status, 200);
  console.log('PASS Prize CRUD, reserve planning math, and updated Swedish CSV export');
}

// 6. Rate limiting
{
  resetWorkerCachesForTest();
  const limitEnv = { RATE_LIMIT_PROFILE_PER_MIN: '3', RATE_LIMIT_IP_PER_MIN: '100' };
  for (let i = 0; i < 3; i++) {
    assert.equal((await ingest({ event: 'heartbeat', profileId: 'prof_ratelimit001' }, { envOverrides: limitEnv })).status, 202);
  }
  assert.equal((await ingest({ event: 'heartbeat', profileId: 'prof_ratelimit001' }, { envOverrides: limitEnv })).status, 429);
  console.log('PASS Ephemeral rate limiting');
}

// 7. telemetry-v2.js: ACK-GATED persistence, bounded retries with stable IDs, text/plain Content-Type, exclusions, zero PII
{
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: false, userAgent: 'Mozilla/5.0' }, devMode: false }), false);
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '?dev=1' }, navigator: { webdriver: false }, devMode: true }), true);
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta-staging.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: false } }), true);
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'alftajohan-sys.github.io', pathname: '/juljakten-alfta/v396.html', search: '' }, navigator: { webdriver: false } }), true);
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: true } }), true);

  const storage = createMemoryStorage();
  let fakeNow = 100000;
  let serverOnline = false;
  const requests = [];

  const client = createTelemetryClient({
    endpoint: 'https://kontrollcentral.test/api/ingest/event',
    storage,
    allowTestTransport: true,
    nowFn: () => fakeNow,
    retryBackoffMs: [1000, 2000, 3000],
    maxRetryAttempts: 4,
    documentObj: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
    windowObj: { addEventListener() {}, removeEventListener() {} },
    fetchFn: async (_url, opts) => {
      requests.push({ headers: opts.headers, body: JSON.parse(opts.body) });
      if (!serverOnline) return { ok: false, status: 503 };
      return { ok: true, status: 202 };
    },
  });

  // Before consent: zero requests
  await client.reportGameStart();
  assert.equal(requests.length, 0);

  // Grant consent while server is temporarily OFFLINE (503)
  client.setConsent('granted');
  await client.reportGameStart();
  await client.reportMinigameComplete('ica');

  // CRITICAL CHECK (Finding 1): Must NOT be marked acked before server acknowledges!
  const stWhileOffline = client.getStateSnapshot();
  assert.equal(stWhileOffline.ackedMissions.includes('ica'), false, 'Failed event must NOT be marked acked before server 2xx!');
  assert.equal(stWhileOffline.ackedStarts.length, 0, 'Failed start must NOT be marked acked before server 2xx!');
  assert.equal(stWhileOffline.pending.length, 2, 'Failed start + mission must remain in bounded pending queue');
  assert.equal(requests[0].headers['Content-Type'], 'text/plain;charset=UTF-8', 'Must use preflight-free text/plain Content-Type');
  const firstStartId = requests[0].body.startId;

  // Server comes back online after backoff -> flushPending retries with EXACT SAME stable startId & missionId!
  serverOnline = true;
  fakeNow += 2000;
  const flushed = await client.flushPending();
  assert.equal(flushed, 2, 'Both pending events must succeed and be acked on retry');

  const stAfterAck = client.getStateSnapshot();
  assert.equal(stAfterAck.pending.length, 0, 'Pending queue must be empty after ack');
  assert.equal(stAfterAck.ackedMissions.includes('ica'), true);
  assert.equal(stAfterAck.ackedStarts.includes(firstStartId), true);
  const startReqs = requests.filter((r) => r.body.event === 'start');
  assert.equal(startReqs.length, 2);
  assert.equal(startReqs[0].body.startId, startReqs[1].body.startId, 'Retry must reuse exact same stable startId for server deduplication');

  // Verify bounded retry cap: permanently failing event drops after maxRetryAttempts WITHOUT marking acked!
  serverOnline = false;
  await client.reportMinigameComplete('ok');
  for (let i = 0; i < 4; i++) {
    fakeNow += 5000;
    await client.flushPending();
  }
  const stAfterCap = client.getStateSnapshot();
  assert.equal(stAfterCap.pending.length, 0, 'Bounded retry must drop after max attempts');
  assert.equal(stAfterCap.ackedMissions.includes('ok'), false, 'Dropped unacked event must NOT falsely appear in ackedMissions');

  // Verify diploma spelling fix vs sibling slot deduplication (when server is online)
  serverOnline = true;
  const slot1 = generateTelemetrySlotId();
  const slot2 = generateTelemetrySlotId();
  saveDiplomas([{ ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Berg', fullName: 'Elsa Berg' }], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));
  saveDiplomas([{ ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Bergh', fullName: 'Elsa Bergh' }], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));
  saveDiplomas([
    { ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Bergh', fullName: 'Elsa Bergh' },
    { ref: 'JJ26-DDDD-EEEE-FFFF', telemetrySlotId: slot2, firstName: 'Oskar', lastName: 'Bergh', fullName: 'Oskar Bergh' },
  ], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));

  assert.equal(requests.filter((r) => r.body.event === 'diploma_created').length, 2);
  const wireStr = JSON.stringify(requests);
  assert.equal(wireStr.includes('Elsa'), false);
  assert.equal(wireStr.includes('JJ26-'), false);

  client.dispose();
  console.log('PASS telemetry-v2 ack-gated persistence, bounded retries with stable IDs, text/plain preflight-free POST, and zero PII');
}

// 8. Dashboard 10-minute default refresh + hidden-tab pause + v397 integration gate checks
{
  const previewHtml = fs.readFileSync(path.join(root, 'kontrollcentral', 'preview.html'), 'utf8');
  assert.match(previewHtml, /<option value="600000" selected>/, 'Default auto-refresh must be 10 minutes (600000 ms)');
  assert.match(previewHtml, /visibilitychange/, 'Dashboard must listen to visibilitychange to pause hidden-tab polling');
  assert.match(previewHtml, /document\.visibilityState === 'hidden'[\s\S]*clearRefreshTimer\(\)/, 'Hidden tab must clear refresh timer');
  assert.doesNotMatch(previewHtml, /<option value="(?:60000|120000|300000)" selected>/, 'No shorter refresh option should be selected by default');

  const v397Html = fs.readFileSync(path.join(root, 'v397.html'), 'utf8');
  assert.match(v397Html, /import\('\.\/minigames\/lin-clean-v17-quest\.js'\)/, 'v397.html must import optimized lin-clean-v17-quest.js');
  assert.doesNotMatch(v397Html, /lin-clean-v16-quest\.js/, 'v397.html must not reference legacy lin-clean-v16-quest.js');
  assert.match(v397Html, /import\('\.\/adventure\/telemetry-v2\.js'\)/, 'v397.html must import hardened telemetry-v2.js');
  assert.match(v397Html, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/, 'v397.html must keep production telemetry endpoint gated to null');
  console.log('PASS Dashboard 10-min default refresh, hidden-tab pause, and v397 combined integration checks');
}

console.log('ALL PRODUCTION-READINESS KONTROLLCENTRAL TESTS PASSED OK');
