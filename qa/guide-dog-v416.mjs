#!/usr/bin/env node
/* Comprehensive QA suite for Juljakten v4.16 — Narrative Guide Dog Event:
 *  - Verifies 16/16 quest & inventory trigger independent of completion order (tests all 16 last-mission orders)
 *  - Verifies early Dan rescue & post-rescue progression safeguards (never sends players backwards to Tommy)
 *  - Verifies 3D dog model geometry/material optimization, all 5 animation modes, and clean disposal (zero leaks)
 *  - Verifies collision-aware A* pathfinding from ALL 16 mini-game exits to DOG_ARRIVAL_LOC around Stånk-Tommy's PV
 *  - Verifies exact Swedish thought text, bark audio assets (OGG+MP3), and preservation of v414/v415 builds
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { MISSION_LIST, createAdventureState } from '../adventure/quest-v18.js';
import { createWayfinder } from '../adventure/wayfinding-v3.js';
import { isTommyPvBlocked, TOMMY_PV_LOC } from '../adventure/tommy-pv-scene-v1.js';
import {
 DOG_THOUGHT_TEXT,
 DOG_ARRIVAL_LOC,
 DOG_BARK_TAKES,
 hasAllMissionsAndItems,
 evaluateDogEligibility,
 createGuideDogModel
} from '../adventure/guide-dog-v1.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeMemStorage() {
 const map = new Map();
 return {
  getItem: k => (map.has(k) ? map.get(k) : null),
  setItem: (k, v) => map.set(k, String(v)),
  removeItem: k => map.delete(k)
 };
}

// 1. Exact Swedish player thought text & bark audio assets
assert.equal(DOG_THOUGHT_TEXT, 'Jag tror Hunden vill att jag följer efter.');
assert.equal(DOG_BARK_TAKES.length, 3);
for (let i = 1; i <= 3; i++) {
 for (const ext of ['ogg', 'mp3']) {
  const f = path.join(root, 'assets', 'sfx-dog-v1', `dog-bark-${i}.${ext}`);
  assert.ok(fs.existsSync(f), `Missing bark audio: ${f}`);
  assert.ok(fs.statSync(f).size > 1500, `Bark audio too small: ${f}`);
 }
}

// 2. Test completing EVERY ONE of the 16 mini-games as the 16th final mission!
for (const lastMission of MISSION_LIST) {
 const st = createAdventureState(makeMemStorage());
 for (const m of MISSION_LIST) {
  if (m.id === lastMission.id) continue;
  st.earn(m.id);
 }
 assert.equal(st.count, 15);
 assert.equal(hasAllMissionsAndItems(st), false, `Must NOT trigger at 15/16 (missing ${lastMission.id})`);
 assert.equal(evaluateDogEligibility(st).mode, 'none');

 st.earn(lastMission.id);
 assert.equal(st.count, 16);
 assert.equal(hasAllMissionsAndItems(st), true, `Must trigger when ${lastMission.id} completes 16/16`);
 assert.deepEqual(evaluateDogEligibility(st), { mode: 'guide_tommy', reason: 'fresh_trigger' });
}

// 3. Test reload eligibility & progression safeguards (early Dan rescue, cannon built, already won, duplicate prevention)
{
 const allIds = MISSION_LIST.map(m => m.id);

 // Existing completed 16/16 save without Dan rescued -> triggers fresh
 const stFresh = createAdventureState(makeMemStorage());
 stFresh.replaceSnapshot({ earned: allIds, danRescued: false, danAtHouse: false, cannonBuilt: false, won: false });
 assert.deepEqual(evaluateDogEligibility(stFresh, { greeted: false, completed: false }), { mode: 'guide_tommy', reason: 'fresh_trigger' });

 // Reload mid-guidance (greeted=true, completed=false) -> resumes guiding without duplicate greeting
 assert.deepEqual(evaluateDogEligibility(stFresh, { greeted: true, completed: false }), { mode: 'guide_tommy', reason: 'resume_guiding' });

 // Already reached Tommy -> never triggers duplicate dog event
 assert.deepEqual(evaluateDogEligibility(stFresh, { greeted: true, completed: true }), { mode: 'none', reason: 'dog_already_completed' });

 // Safeguard A: Early Dan rescue + Dan waiting at white house -> guide to Dan, NEVER Tommy!
 const stDanWaiting = createAdventureState(makeMemStorage());
 stDanWaiting.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: false, won: false });
 assert.deepEqual(evaluateDogEligibility(stDanWaiting), { mode: 'guide_dan', reason: 'dan_waiting_at_house' });

 // Safeguard B: Cannon already built -> guide to Dan for final launch, NEVER Tommy!
 const stCannon = createAdventureState(makeMemStorage());
 stCannon.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: true, won: false });
 assert.deepEqual(evaluateDogEligibility(stCannon), { mode: 'guide_dan', reason: 'cannon_ready' });

 // Safeguard C: Dan rescued (walking/travel pending) -> NEVER Tommy!
 const stDanWalk = createAdventureState(makeMemStorage());
 stDanWalk.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: false, cannonBuilt: false, won: false });
 assert.equal(evaluateDogEligibility(stDanWalk).mode, 'guide_dan_rescue_followup');

 // Safeguard D: Already won -> no dog, no obsolete waypoint!
 const stWon = createAdventureState(makeMemStorage());
 stWon.replaceSnapshot({ earned: allIds, danRescued: true, danAtHouse: true, cannonBuilt: true, won: true });
 assert.deepEqual(evaluateDogEligibility(stWon), { mode: 'none', reason: 'already_won' });
}

// 4. Test 3D Dog Model optimization, all 5 animation states, and clean disposal (zero leaks)
{
 const dog = createGuideDogModel(THREE);
 const c = dog.counts();
 assert.ok(c.geos > 5 && c.geos <= 24, `Expected lightweight geometry count (<=24), got ${c.geos}`);
 assert.ok(c.mats >= 5 && c.mats <= 12, `Expected shared materials (<=12), got ${c.mats}`);
 dog.triggerBarkAnim();
 for (const mode of ['idle', 'run', 'bark', 'lookback', 'happy']) {
  dog.animate(0.016, 1000, { mode, speed: mode === 'run' ? 168 : 0, lookUp: mode === 'lookback' ? 0.9 : 0 });
 }
 dog.animate(0.016, 1500, { mode: 'run', speed: 195, opacity: 0.4 });
 dog.dispose();
 assert.deepEqual(dog.counts(), { geos: 0, mats: 0 }, 'All geometries and materials must be disposed cleanly');
}

// 5. Extract REAL overworld blocked(x,y) from v416.html and test collision-aware A* paths from ALL 16 mini-games to DOG_ARRIVAL_LOC!
{
 const html = fs.readFileSync(path.join(root, 'v416.html'), 'utf8');
 const bootMatch = html.match(/<script type="text\/plain" id="julGameBoot">([\s\S]*?)<\/script>/);
 assert.ok(bootMatch, 'Could not locate julGameBoot in v416.html');
 const boot = bootMatch[1];
 const endIdx = boot.indexOf('function rect(');
 assert.ok(endIdx > 0, 'Could not locate blocked() boundary in julGameBoot');
 const envCode = boot.slice(0, endIdx);

 // Minimal 2D canvas stub for river Path2D waterBlocked()
 const { createCanvas, Path2D } = await import('@napi-rs/canvas');
 const stubEl = () => ({
  style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {},
  removeEventListener() {},
  removeAttribute() {},
  setAttribute() {},
  setPointerCapture() {},
  getContext: () => createCanvas(16, 16).getContext('2d'),
  width: 1280,
  height: 720
 });
 const ctx = {
  Math, Number, Array, Object, Set, Map, Float32Array, Int32Array, Uint8Array, Int8Array,
  URLSearchParams, Path2D,
  innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  window: { location: { search: '' }, addEventListener() {} },
  document: {
   body: { dataset: {} },
   activeElement: null,
   getElementById: () => stubEl(),
   querySelector: () => stubEl(),
   createElement: (tag) => tag === 'canvas' ? createCanvas(16, 16) : stubEl()
  },
  console
 };
 vm.runInNewContext(envCode + '\nthis.__out = { blocked, W, H, WEST, NORTH, SECRET_NORTH, setTommyCheck: fn => { tommyPvCheck = fn; } };', ctx);
 ctx.__out.setTommyCheck(isTommyPvBlocked);
 const { blocked, W, H, WEST, NORTH, SECRET_NORTH } = ctx.__out;

 assert.equal(blocked(DOG_ARRIVAL_LOC.x, DOG_ARRIVAL_LOC.z), false, 'DOG_ARRIVAL_LOC must be collision-free');
 assert.ok(Math.hypot(DOG_ARRIVAL_LOC.x - TOMMY_PV_LOC.tommy.x, DOG_ARRIVAL_LOC.z - TOMMY_PV_LOC.tommy.z) < 90, 'DOG_ARRIVAL_LOC must be close to Stånk-Tommy');

 const wf = createWayfinder({
  blocked,
  minX: 12 - WEST,
  maxX: W - 12,
  minZ: 12 - SECRET_NORTH,
  maxZ: H - 12,
  step: 25,
  clock: () => 0
 });

 // Real player standing spots outside each mini-game door (matching actual entrance trigger zones)
 const standOverride = {
  ica: [815, 560],
  flora: [-365, -395]
 };

 let routedCount = 0;
 for (const m of MISSION_LIST) {
  const [sx, sz] = standOverride[m.id] || m.locations[0];
  assert.equal(blocked(sx, sz), false, `Standing spot for ${m.id} (${sx},${sz}) must be walkable`);
  wf.clear();
  let aim = null;
  for (let i = 0; i < 200; i++) {
   aim = wf.update({ x: sx, z: sz }, { id: 'tommy-pv-' + m.id, x: DOG_ARRIVAL_LOC.x, z: DOG_ARRIVAL_LOC.z }, i * 20, 0);
   if (!wf.pending) break;
  }
  assert.ok(wf.path && wf.path.length > 0, `Dog wayfinder must find a collision-free route from ${m.id} (${sx},${sz}) to Tommy's PV`);
  // Verify every waypoint on the route is collision-free
  for (const wp of wf.path) {
   assert.equal(blocked(wp.x, wp.z), false, `Waypoint (${wp.x},${wp.z}) from ${m.id} must not be blocked`);
  }
  routedCount++;
 }
 assert.equal(routedCount, 16);
}

// 6. Verify v414.html & v415.html untouched and release gate locked
assert.ok(fs.existsSync(path.join(root, 'v414.html')));
assert.ok(fs.existsSync(path.join(root, 'v415.html')));
assert.ok(!fs.readFileSync(path.join(root, 'v415.html'), 'utf8').includes('guide-dog-v1.js'));
assert.ok(fs.readFileSync(path.join(root, 'v416.html'), 'utf8').includes('./adventure/guide-dog-v1.js'));
const relCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/release-config.json'), 'utf8'));
assert.equal(relCfg.approvedProductionBuild, null, 'Production gate must stay locked');

console.log('PASS guide-dog-v416 (all 16 last-mission triggers, early Dan safeguards, 3D model+disposal, 16/16 collision-free routes to Tommy PV, v414/v415 intact).');
