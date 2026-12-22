#!/usr/bin/env node
/* Automated QA suite for Juljaktens Kontrollcentral (Cloudflare Worker + D1 schema + Access JWT + Game Telemetry).
   Uses Node's built-in node:sqlite (DatabaseSync) and Web Crypto API — zero external dependencies. */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

import worker, { buildSummaryCsv, resetRateLimitsForTest } from '../kontrollcentral/src/worker.js';
import { MINIGAME_CATALOG, toStockholmDayKey, computePrizePlan } from '../kontrollcentral/src/constants.js';
import {
  createTelemetryClient,
  isTelemetryEnvironmentExcluded,
  CONSENT_STORAGE_KEY,
  TELEMETRY_STATE_KEY,
} from '../adventure/telemetry-v1.js';
import { generateTelemetrySlotId, saveDiplomas, loadDiplomas } from '../adventure/diploma-data-v2.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaSql = fs.readFileSync(path.join(root, 'kontrollcentral', 'schema.sql'), 'utf8');

// Minimal Cloudflare D1-compatible adapter backed by real SQLite (node:sqlite)
function createMockD1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(schemaSql);
  return {
    sqlite,
    prepare(sql) {
      const stmt = sqlite.prepare(sql);
      return {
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

// Real RS256 keypair + JWT builder for testing Cloudflare Access verification cryptographically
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

// 2026-12-23T23:30:00Z === 2026-12-24 00:30:00 Europe/Stockholm (CET = UTC+1)
const DEC24_STOCKHOLM_MS = Date.parse('2026-12-23T23:30:00Z');
const DEC25_STOCKHOLM_MS = Date.parse('2026-12-25T10:15:00Z');
assert.equal(toStockholmDayKey(DEC24_STOCKHOLM_MS), '2026-12-24', 'UTC 23:30 on Dec 23 must map to Dec 24 in Europe/Stockholm');

function makeEnv(nowMs = DEC24_STOCKHOLM_MS, overrides = {}) {
  return {
    DB: db,
    ALLOWED_ORIGINS: 'https://juljakten-alfta.pages.dev',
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

async function ingest(payload, { nowMs = DEC24_STOCKHOLM_MS, origin = 'https://juljakten-alfta.pages.dev', ip = '203.0.113.10', envOverrides = {} } = {}) {
  const req = new Request('https://kontrollcentral.test/api/ingest/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': ip },
    body: JSON.stringify(payload),
  });
  return worker.fetch(req, makeEnv(nowMs, envOverrides));
}

// 1. Cloudflare Access Security — fail closed on missing/invalid/wrong-email JWTs
{
  const unauthSummary = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary'), makeEnv());
  assert.equal(unauthSummary.status, 401, 'Admin summary without JWT must return 401');

  const unauthHtml = await worker.fetch(new Request('https://kontrollcentral.test/'), makeEnv());
  assert.equal(unauthHtml.status, 401, 'Admin dashboard without JWT must return 401');

  const wrongEmailToken = await makeAdminToken(DEC24_STOCKHOLM_MS, { email: 'intruder@example.com' });
  const rWrongEmail = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', {
    headers: { 'Cf-Access-Jwt-Assertion': wrongEmailToken },
  }), makeEnv());
  assert.equal(rWrongEmail.status, 403, 'Wrong email JWT must return 403');

  const wrongAudToken = await makeAdminToken(DEC24_STOCKHOLM_MS, { aud: ['wrong-aud'] });
  const rWrongAud = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', {
    headers: { 'Cf-Access-Jwt-Assertion': wrongAudToken },
  }), makeEnv());
  assert.equal(rWrongAud.status, 403, 'Wrong AUD JWT must return 403');

  const expiredToken = await makeAdminToken(DEC24_STOCKHOLM_MS, { exp: Math.floor(DEC24_STOCKHOLM_MS / 1000) - 120 });
  const rExpired = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', {
    headers: { 'Cf-Access-Jwt-Assertion': expiredToken },
  }), makeEnv());
  assert.equal(rExpired.status, 401, 'Expired JWT must return 401');

  const unconfigured = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary'), makeEnv(DEC24_STOCKHOLM_MS, { CF_ACCESS_AUD: 'REPLACE_WITH_AUD' }));
  assert.equal(unconfigured.status, 503, 'Placeholder Access config must fail closed with 503');

  const validToken = await makeAdminToken(DEC24_STOCKHOLM_MS);
  const rValid = await worker.fetch(new Request('https://kontrollcentral.test/', {
    headers: { 'Cf-Access-Jwt-Assertion': validToken },
  }), makeEnv());
  assert.equal(rValid.status, 200, 'Valid Johan Cloudflare Access JWT must open dashboard');
  assert.match(await rValid.text(), /Juljaktens Kontrollcentral/);
  console.log('PASS Cloudflare Access RS256 JWT enforcement & fail-closed checks');
}

// 2. Ingestion strict validation, CORS, and PII rejection
{
  const badOrigin = await ingest({ event: 'start', profileId: 'prof_aaaaaaaaaaaa', startId: 'start_aaaaaaaaaaaa' }, { origin: 'https://evil.example' });
  assert.equal(badOrigin.status, 403, 'Disallowed Origin must be rejected');

  const piiName = await ingest({ event: 'diploma_created', profileId: 'prof_aaaaaaaaaaaa', diplomaSlotId: 'slot_aaaaaaaaaaaa', fullName: 'Elsa Svensson' });
  assert.equal(piiName.status, 400, 'Payload containing child name must be rejected');

  const piiRef = await ingest({ event: 'diploma_created', profileId: 'prof_aaaaaaaaaaaa', diplomaSlotId: 'slot_aaaaaaaaaaaa', diplomaRef: 'JJ26-ABCD-1234-EFGH' });
  assert.equal(piiRef.status, 400, 'Payload containing actual diploma ref must be rejected');

  const badMission = await ingest({ event: 'minigame_complete', profileId: 'prof_aaaaaaaaaaaa', missionId: 'not_a_real_mission' });
  assert.equal(badMission.status, 400, 'Unknown missionId must be rejected');

  const unknownField = await ingest({ event: 'heartbeat', profileId: 'prof_aaaaaaaaaaaa', extra: 123 });
  assert.equal(unknownField.status, 400, 'Unknown extra fields must be rejected');
  console.log('PASS Ingestion schema validation, origin allowlist, and PII rejection');
}

// 3. Idempotency, sibling diplomas, Europe/Stockholm bucketing, and 15-min active window
{
  const p1 = 'prof_111111111111';
  const p2 = 'prof_222222222222';
  const s1 = 'start_111111111111';

  // Profile 1 on Dec 24 (00:30 Stockholm)
  assert.equal((await ingest({ event: 'start', profileId: p1, startId: s1 }, { nowMs: DEC24_STOCKHOLM_MS })).status, 202);
  // Duplicate start delivery / refresh retry with same startId MUST NOT inflate
  const dupStart = await (await ingest({ event: 'start', profileId: p1, startId: s1 }, { nowMs: DEC24_STOCKHOLM_MS + 1000 })).json();
  assert.equal(dupStart.deduplicated, true, 'Duplicate startId must be deduplicated');

  // Mini-game completion + duplicate delivery
  assert.equal((await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ica' }, { nowMs: DEC24_STOCKHOLM_MS + 2000 })).status, 202);
  const dupMg = await (await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ica' }, { nowMs: DEC24_STOCKHOLM_MS + 3000 })).json();
  assert.equal(dupMg.deduplicated, true, 'Duplicate minigame_complete must be deduplicated');
  assert.equal((await ingest({ event: 'minigame_complete', profileId: p1, missionId: 'ok' }, { nowMs: DEC24_STOCKHOLM_MS + 4000 })).status, 202);

  // Game completion + duplicate delivery
  assert.equal((await ingest({ event: 'game_complete', profileId: p1 }, { nowMs: DEC24_STOCKHOLM_MS + 5000 })).status, 202);
  const dupWin = await (await ingest({ event: 'game_complete', profileId: p1 }, { nowMs: DEC24_STOCKHOLM_MS + 6000 })).json();
  assert.equal(dupWin.deduplicated, true, 'Duplicate game_complete must be deduplicated');

  // Diploma #1 + reprint/spelling fix (same diplomaSlotId) + Sibling Diploma #2 (new diplomaSlotId)
  assert.equal((await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_child1_0001' }, { nowMs: DEC24_STOCKHOLM_MS + 7000 })).status, 202);
  const dupDip = await (await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_child1_0001' }, { nowMs: DEC24_STOCKHOLM_MS + 8000 })).json();
  assert.equal(dupDip.deduplicated, true, 'Reprint/spelling correction with same slotId must be deduplicated');
  assert.equal((await ingest({ event: 'diploma_created', profileId: p1, diplomaSlotId: 'slot_sibling_002' }, { nowMs: DEC24_STOCKHOLM_MS + 9000 })).status, 202);

  // Profile 2 on Dec 25 (active right now while Profile 1 is >24h old!)
  assert.equal((await ingest({ event: 'start', profileId: p2, startId: 'start_222222222222' }, { nowMs: DEC25_STOCKHOLM_MS })).status, 202);
  assert.equal((await ingest({ event: 'heartbeat', profileId: p2 }, { nowMs: DEC25_STOCKHOLM_MS + 5 * 60000 })).status, 202);

  const queryNow = DEC25_STOCKHOLM_MS + 10 * 60000;
  const tok = await makeAdminToken(queryNow);
  const summaryRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/summary', {
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(queryNow));
  assert.equal(summaryRes.status, 200);
  const summary = await summaryRes.json();

  assert.equal(summary.kpis.activeSessions15m, 1, 'Only Profile 2 should be active within 15 min');
  assert.equal(summary.kpis.uniqueProfiles, 2);
  assert.equal(summary.kpis.totalStarts, 2);
  assert.equal(summary.kpis.completedGames, 1);
  assert.equal(summary.kpis.completionRatePct, 50);
  assert.equal(summary.kpis.reportedDiplomas, 2, 'Primary child + sibling must count as 2 individual diplomas');
  assert.equal(summary.daily.length, 5, 'Must always include 24–28 Dec');
  assert.equal(summary.daily[0].dayKey, '2026-12-24');
  assert.equal(summary.daily[0].uniqueProfiles, 1);
  assert.equal(summary.daily[0].diplomasReported, 2);
  assert.equal(summary.daily[1].dayKey, '2026-12-25');
  assert.equal(summary.daily[1].uniqueProfiles, 1);
  assert.equal(summary.minigames.length, 16);
  assert.equal(summary.minigames.find((m) => m.id === 'ica').completions, 1);
  assert.equal(summary.minigames.find((m) => m.id === 'ok').completions, 1);

  // Confirm ZERO IP addresses stored anywhere in SQLite
  const dump = JSON.stringify(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t) => db.sqlite.prepare(`SELECT * FROM ${t.name}`).all()));
  assert.equal(dump.includes('203.0.113.10'), false, 'Client IP must NEVER be persisted in D1');
  console.log('PASS Idempotent ingestion, sibling diplomas, Europe/Stockholm days, 15m active window, zero IP persistence');
}

// 4. Prize management CRUD + reserve % calculation + CSV export
{
  const tok = await makeAdminToken(DEC25_STOCKHOLM_MS);
  const addRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/prizes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cf-Access-Jwt-Assertion': tok },
    body: JSON.stringify({ companyName: 'ICA Alftahallen', giftType: 'Julgodis', confirmedQty: 1, notes: 'Hämtas i förbutiken' }),
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(addRes.status, 201);
  const added = await addRes.json();
  assert.equal(added.summary.prizes.totalConfirmedGifts, 1);
  // 2 diplomas * 1.15 = 2.3 -> ceil = 3 estimated; 1 confirmed -> 2 remaining
  assert.equal(added.summary.prizes.estimatedRequired, 3);
  assert.equal(added.summary.prizes.remainingNeeded, 2);

  // Update reserve to 50%: 2 * 1.5 = 3; update quantity to 5 -> 0 remaining, 2 surplus
  const setRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cf-Access-Jwt-Assertion': tok },
    body: JSON.stringify({ reservePct: 50 }),
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(setRes.status, 200);
  const updRes = await worker.fetch(new Request(`https://kontrollcentral.test/api/admin/prizes/${added.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cf-Access-Jwt-Assertion': tok },
    body: JSON.stringify({ companyName: 'ICA Alftahallen', giftType: 'Julgodis', confirmedQty: 5, notes: 'Utökat antal' }),
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(updRes.status, 200);
  const upd = await updRes.json();
  assert.equal(upd.summary.prizes.totalConfirmedGifts, 5);
  assert.equal(upd.summary.prizes.remainingNeeded, 0);
  assert.equal(upd.summary.prizes.surplus, 2);

  const csvRes = await worker.fetch(new Request('https://kontrollcentral.test/api/admin/export.csv', {
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(csvRes.status, 200);
  const csvBytes = new Uint8Array(await csvRes.arrayBuffer());
  assert.deepEqual(Array.from(csvBytes.slice(0, 3)), [0xef, 0xbb, 0xbf], 'CSV wire bytes must include UTF-8 BOM for Swedish Excel compatibility');
  const csv = new TextDecoder('utf-8').decode(csvBytes);
  assert.match(csv, /ICA Alftahallen/);
  assert.match(csv, /24 dec \(Julafton\)/);
  assert.match(csv, /PLANERINGSUPPSKATTNING/);

  const delRes = await worker.fetch(new Request(`https://kontrollcentral.test/api/admin/prizes/${added.id}`, {
    method: 'DELETE',
    headers: { 'Cf-Access-Jwt-Assertion': tok },
  }), makeEnv(DEC25_STOCKHOLM_MS));
  assert.equal(delRes.status, 200);
  assert.equal((await delRes.json()).summary.prizes.pledges.length, 0);
  console.log('PASS Prize management CRUD, reserve planning math, and Swedish CSV export');
}

// 5. Rate limiting returns 429 cleanly
{
  resetRateLimitsForTest();
  const limitEnv = { RATE_LIMIT_PROFILE_PER_MIN: '3', RATE_LIMIT_IP_PER_MIN: '100' };
  for (let i = 0; i < 3; i++) {
    const r = await ingest({ event: 'heartbeat', profileId: 'prof_ratelimit001' }, { envOverrides: limitEnv });
    assert.equal(r.status, 202);
  }
  const r4 = await ingest({ event: 'heartbeat', profileId: 'prof_ratelimit001' }, { envOverrides: limitEnv });
  assert.equal(r4.status, 429, 'Burst above profile rate limit must return 429');
  console.log('PASS Ephemeral rate limiting');
}

// 6. Game Telemetry Client: consent, exclusions, zero PII, diploma slot preservation & fault isolation
{
  // Exclusion checks
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: false, userAgent: 'Mozilla/5.0' }, devMode: false }), false, 'Production Pages host must be eligible');
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '?dev=1' }, navigator: { webdriver: false }, devMode: true }), true, 'dev=1 must be excluded');
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta-staging.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: false } }), true, 'Staging host must be excluded');
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'alftajohan-sys.github.io', pathname: '/juljakten-alfta/v394.html', search: '' }, navigator: { webdriver: false } }), true, 'GitHub Pages dev host must be excluded');
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/preview-ica.html', search: '' }, navigator: { webdriver: false } }), true, 'Company preview path must be excluded');
  assert.equal(isTelemetryEnvironmentExcluded({ location: { protocol: 'https:', hostname: 'juljakten-alfta.pages.dev', pathname: '/', search: '' }, navigator: { webdriver: true } }), true, 'Automated QA webdriver must be excluded');

  // Opt-in consent & fault-tolerant reporting
  const storage = createMemoryStorage();
  const sent = [];
  const client = createTelemetryClient({
    endpoint: 'https://kontrollcentral.test/api/ingest/event',
    storage,
    allowTestTransport: true,
    documentObj: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
    fetchFn: async (_url, opts) => {
      sent.push(JSON.parse(opts.body));
      return { ok: true, status: 202 };
    },
  });

  // Before consent: zero calls, zero stored profile ID
  await client.reportGameStart();
  await client.reportMinigameComplete('ica');
  assert.equal(sent.length, 0, 'Must send zero events before consent is granted');
  assert.equal(storage.getItem(TELEMETRY_STATE_KEY), null);

  // Declining consent: still zero calls
  client.setConsent('declined');
  await client.reportMinigameComplete('ekmans');
  assert.equal(sent.length, 0);

  // Granting consent: idempotent mission, completion & sibling diploma slots
  client.setConsent('granted');
  await client.reportMinigameComplete('ica');
  await client.reportMinigameComplete('ica'); // duplicate ignored locally
  await client.reportGameComplete();
  await client.reportGameComplete(); // duplicate ignored locally

  // Simulate diploma save -> spelling correction (keeps slotId) -> sibling added (new slotId)
  const slot1 = generateTelemetrySlotId();
  const slot2 = generateTelemetrySlotId();
  saveDiplomas([{ ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Berg', fullName: 'Elsa Berg' }], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));
  // Spelling correction keeps slot1 -> 0 new events!
  saveDiplomas([{ ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Bergh', fullName: 'Elsa Bergh' }], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));
  // Add sibling with slot2 -> +1 event!
  saveDiplomas([
    { ref: 'JJ26-AAAA-BBBB-CCCC', telemetrySlotId: slot1, firstName: 'Elsa', lastName: 'Bergh', fullName: 'Elsa Bergh' },
    { ref: 'JJ26-DDDD-EEEE-FFFF', telemetrySlotId: slot2, firstName: 'Oskar', lastName: 'Bergh', fullName: 'Oskar Bergh' },
  ], storage);
  await client.reportDiplomaSlots(loadDiplomas(storage).map((d) => d.telemetrySlotId));

  assert.equal(sent.filter((e) => e.event === 'minigame_complete').length, 1);
  assert.equal(sent.filter((e) => e.event === 'game_complete').length, 1);
  assert.equal(sent.filter((e) => e.event === 'diploma_created').length, 2, 'Spelling fix must not double-count; sibling must add +1');
  const wireStr = JSON.stringify(sent);
  assert.equal(wireStr.includes('Elsa'), false, 'Child name must NEVER appear in telemetry payload');
  assert.equal(wireStr.includes('JJ26-'), false, 'Actual diploma ref must NEVER appear in telemetry payload');

  // Network failure must never throw
  const failingClient = createTelemetryClient({
    endpoint: 'https://kontrollcentral.test/api/ingest/event',
    storage,
    allowTestTransport: true,
    documentObj: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
    fetchFn: async () => { throw new Error('Simulated offline outage'); },
  });
  const ok = await failingClient.reportHeartbeat();
  assert.equal(ok, false, 'Offline failure must silently return false without throwing');
  client.dispose();
  failingClient.dispose();
  console.log('PASS Game telemetry client consent, exclusions, diploma slot deduplication, zero PII, and fault isolation');
}

console.log('ALL KONTROLLCENTRAL AUTOMATED TESTS PASSED OK');
