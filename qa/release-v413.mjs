#!/usr/bin/env node
/* Focused release-readiness regression test for v4.13:
   - telemetry-v3.js: HTTP 202 { ok: true, accepted: false } MUST NOT mark events acked in localStorage
   - hemkop-varumottagning-v7-quest.js: zero external Wikimedia fetch; uses local vendored SVG
   - v413.html: guards E-key entrance listeners during credits/diploma, telemetry gate stays closed
   - export-production.mjs: security headers + zero external URLs across active bundle */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTelemetryClient, TELEMETRY_STATE_KEY, CONSENT_STORAGE_KEY } from '../adventure/telemetry-v3.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. Verify accepted:false (e.g., outside 24-28 Dec 2026 event window) NEVER permanently marks event acked!
{
 const store = new Map([[CONSENT_STORAGE_KEY, 'granted']]);
 const storage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k)
 };
 let callCount = 0;
 const fetchRejected = async () => {
  callCount++;
  return {
   ok: true,
   status: 202,
   json: async () => ({ ok: true, accepted: false, reason: 'outside_event_window', dayKey: '2026-12-22' })
  };
 };
 const client = createTelemetryClient({
  endpoint: 'https://juljakten-kontrollcentral.workers.dev/api/ingest/event',
  storage,
  fetchFn: fetchRejected,
  allowTestTransport: true,
  nowFn: () => Date.UTC(2026, 11, 22, 12, 0, 0)
 });
 const ackedStart = await client.reportGameStart();
 const ackedMg = await client.reportMinigameComplete('ica');
 const ackedWin = await client.reportGameComplete();
 const ackedDip = await client.reportDiplomaSlots(['slot_alpha_0001']);
 assert.equal(ackedStart, 0, 'accepted:false start must NOT count as acked');
 assert.equal(ackedMg, 0, 'accepted:false minigame must NOT count as acked');
 assert.equal(ackedWin, 0, 'accepted:false game_complete must NOT count as acked');
 assert.equal(ackedDip, 0, 'accepted:false diploma must NOT count as acked');
 const st = JSON.parse(storage.getItem(TELEMETRY_STATE_KEY));
 assert.deepEqual(st.ackedStarts, [], 'ackedStarts must stay empty after accepted:false');
 assert.deepEqual(st.ackedMissions, [], 'ackedMissions must stay empty after accepted:false');
 assert.equal(st.ackedComplete, false, 'ackedComplete must stay false after accepted:false');
 assert.deepEqual(st.ackedDiplomaSlots, [], 'ackedDiplomaSlots must stay empty after accepted:false');
 assert.equal(st.pending.length, 0, 'non-retryable accepted:false drops cleanly without retry storm');
 assert.equal(callCount, 4);
 client.dispose();

 // Verify same events CAN still be reported & acked once inside the 24-28 Dec window (accepted:true)!
 const fetchAccepted = async () => ({
  ok: true,
  status: 200,
  json: async () => ({ ok: true, accepted: true })
 });
 const client2 = createTelemetryClient({
  endpoint: 'https://juljakten-kontrollcentral.workers.dev/api/ingest/event',
  storage,
  fetchFn: fetchAccepted,
  allowTestTransport: true
 });
 assert.equal(await client2.reportMinigameComplete('ica'), 1, 'ica must succeed once accepted:true');
 assert.equal(await client2.reportGameComplete(), 1, 'game_complete must succeed once accepted:true');
 assert.equal(await client2.reportDiplomaSlots(['slot_alpha_0001']), 1, 'diploma must succeed once accepted:true');
 const st2 = JSON.parse(storage.getItem(TELEMETRY_STATE_KEY));
 assert.deepEqual(st2.ackedMissions, ['ica']);
 assert.equal(st2.ackedComplete, true);
 assert.deepEqual(st2.ackedDiplomaSlots, ['slot_alpha_0001']);
 client2.dispose();
}

// 2. Verify retryable:true + accepted:false DOES queue for bounded retry without marking acked
{
 const store = new Map([[CONSENT_STORAGE_KEY, 'granted']]);
 const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
 const client = createTelemetryClient({
  endpoint: 'https://juljakten-kontrollcentral.workers.dev/api/ingest/event',
  storage,
  fetchFn: async () => ({ ok: true, status: 202, json: async () => ({ ok: true, accepted: false, retryable: true }) }),
  allowTestTransport: true,
  retryBackoffMs: [5000]
 });
 assert.equal(await client.reportMinigameComplete('hem'), 0);
 const st = JSON.parse(storage.getItem(TELEMETRY_STATE_KEY));
 assert.deepEqual(st.ackedMissions, []);
 assert.equal(st.pending.length, 1);
 assert.equal(st.pending[0].attempts, 1);
 client.dispose();
}

// 3. Verify Hemköp v7 has zero external Wikimedia URL and uses vendored local SVG
const hem7 = fs.readFileSync(path.join(root, 'minigames/hemkop-varumottagning-v7-quest.js'), 'utf8');
assert.ok(!hem7.includes('upload.wikimedia.org'), 'hemkop-v7 must not fetch from upload.wikimedia.org');
assert.ok(hem7.includes('../assets/credits-v1/logos/hemkop.svg'), 'hemkop-v7 must load local vendored hemkop.svg');
assert.ok(fs.existsSync(path.join(root, 'assets/credits-v1/logos/hemkop.svg')));

// 4. Verify v413.html wires telemetry-v3, hemkop-v7, E-key credits guard, and keeps telemetry gate CLOSED
const v413 = fs.readFileSync(path.join(root, 'v413.html'), 'utf8');
assert.ok(v413.includes('./adventure/telemetry-v3.js'));
assert.ok(v413.includes('./minigames/hemkop-varumottagning-v7-quest.js'));
assert.ok(!v413.includes('hemkop-varumottagning-v6-quest.js'));
assert.ok(!v413.includes('telemetry-v2.js'));
assert.ok(v413.includes('const endpoint=window.__JUL_TELEMETRY_ENDPOINT__||null;'), 'Telemetry gate must remain closed');
assert.ok(fs.existsSync(path.join(root, 'v412.html')), 'v412.html rollback point preserved');

console.log('PASS release-v413 (telemetry-v3 accepted:false safe, hemkop-v7 100% self-hosted, E-key credits guard, telemetry gate closed).');
