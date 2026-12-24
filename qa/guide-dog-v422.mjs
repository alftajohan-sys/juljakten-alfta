#!/usr/bin/env node
/* Focused verification for v4.22 guide dog pathfinding across all 16 mini-game exits,
 * railway crossings, Voxnan bridges, player-following-dog journeys, and safeguards. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createDogWayfinder } from '../adventure/dog-wayfinding-v1.js';
import { DOG_ARRIVAL_LOC, evaluateDogEligibility } from '../adventure/guide-dog-v2.js';
import { MISSION_LIST } from '../adventure/quest-v18.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createCanvas, Path2D } = createRequire(import.meta.url)('@napi-rs/canvas');

const html = fs.readFileSync(path.join(root, 'v422.html'), 'utf8');

// 1. Static release & hardening checks
assert.ok(html.includes('./adventure/guide-dog-v2.js'), 'v422 must import guide-dog-v2.js');
assert.ok(!html.includes('./adventure/guide-dog-v1.js'), 'v422 must not import guide-dog-v1.js');
assert.ok(html.includes('./minigames/apotek-sort-v10-quest.js'), 'v422 preserves apotek-sort-v10');
assert.ok(html.includes('./minigames/rekonomerna-office-v12-quest.js'), 'v422 preserves rekonomerna-office-v12');
assert.ok(html.includes("window.location.origin!=='https://juljakten-alfta.pages.dev'"), 'v422 preserves production ?dev=1 lock');
assert.ok(html.includes('./adventure/dev-finale-v6.js'), 'v422 preserves dev-finale-v6.js');

// 2. Extract exact real overworld collision geometry from v422.html
function chunk(start, end) {
 const a = html.indexOf(start);
 const b = html.indexOf(end, a + start.length);
 if (a < 0 || b < 0) throw new Error('Collision anchor changed: ' + start);
 return html.slice(a, b);
}
const dims = html.match(/W=(\d+),H=(\d+),WEST=(\d+),NORTH=(\d+),SECRET_NORTH=(\d+)/);
assert.ok(dims, 'World bounds not found');
const [W, H, WEST, NORTH, SECRET_NORTH] = dims.slice(1).map(Number);
const riverHit = createCanvas(1, 1).getContext('2d');
const code = chunk('const river=new Path2D();', 't.save();t.lineJoin=')
 + chunk('function waterBlocked(', '// Bus turning loop')
 + chunk('const buildings=', 'const p={')
 + chunk('function schoolContains(', 'function rect(');
const { blocked } = new Function(
 'W', 'H', 'WEST', 'NORTH', 'SECRET_NORTH', 'Path2D', 'riverHit',
 'let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}' + code + ';return {blocked}'
)(W, H, WEST, NORTH, SECRET_NORTH, Path2D, riverHit);

const minX = 12 - WEST, maxX = W - 12, minZ = 12 - SECRET_NORTH, maxZ = H - 12;
const isWalkable = (x, z) => x >= minX + 14 && x <= maxX - 14 && z >= minZ + 14 && z <= maxZ - 14 && !blocked(x, z);
assert.ok(isWalkable(DOG_ARRIVAL_LOC.x, DOG_ARRIVAL_LOC.z), 'DOG_ARRIVAL_LOC must be walkable');

function nearestWalkableExit(x, z) {
 if (isWalkable(x, z)) return { x, z };
 for (let r = 8; r <= 120; r += 8) {
  for (let i = 0; i < 16; i++) {
   const a = (i / 16) * Math.PI * 2;
   const nx = x + Math.sin(a) * r, nz = z + Math.cos(a) * r;
   if (isWalkable(nx, nz)) return { x: nx, z: nz };
  }
 }
 throw new Error(`No walkable exit near (${x}, ${z})`);
}

function stepAxis(pos, tx, tz, maxDist) {
 const dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
 if (d < 0.5) return 0;
 const mv = Math.min(d, maxDist), vx = (dx / d) * mv, vz = (dz / d) * mv;
 const sub = Math.max(1, Math.ceil(mv / 3));
 let moved = 0;
 for (let i = 0; i < sub; i++) {
  const ox = pos.x, oz = pos.z;
  if (isWalkable(pos.x + vx / sub, pos.z)) pos.x += vx / sub;
  if (isWalkable(pos.x, pos.z + vz / sub)) pos.z += vz / sub;
  moved += Math.hypot(pos.x - ox, pos.z - oz);
 }
 return moved;
}

// 3. Test dog navigation from ALL 16 mini-game exits to DOG_ARRIVAL_LOC
const wf = createDogWayfinder({ blocked, minX, maxX, minZ, maxZ, clock: () => 0, step: 16 });
let totalChecked = 0;
for (const m of MISSION_LIST) {
 const start = nearestWalkableExit(m.locations[0][0], m.locations[0][1]);
 wf.clear();
 const pos = { x: start.x, z: start.z };
 let t = 0, arrived = false, crossedRail = false, stuckTimer = 0, lastX = pos.x, lastZ = pos.z, nudges = 0;
 const startedSouthOfRail = start.z > 1900;
 for (let i = 0; i < 3600; i++) {
  t += 50;
  const aim = wf.update(pos, { id: 'tommy-pv', x: DOG_ARRIVAL_LOC.x, z: DOG_ARRIVAL_LOC.z }, t);
  if (Math.hypot(DOG_ARRIVAL_LOC.x - pos.x, DOG_ARRIVAL_LOC.z - pos.z) <= 42) { arrived = true; break; }
  if (startedSouthOfRail && pos.z < 1850) crossedRail = true;
  if (aim && !aim.calculating && !aim.failed) {
   stepAxis(pos, aim.x, aim.z, 168 * 0.05);
   stuckTimer += 0.05;
   if (stuckTimer >= 1.1) {
    const prog = Math.hypot(pos.x - lastX, pos.z - lastZ);
    lastX = pos.x; lastZ = pos.z; stuckTimer = 0;
    if (prog < 10) {
     nudges++;
     const baseAng = Math.atan2(aim.x - pos.x, aim.z - pos.z);
     for (const off of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.75, -Math.PI * 0.75, Math.PI]) {
      const nx = pos.x + Math.sin(baseAng + off) * 14, nz = pos.z + Math.cos(baseAng + off) * 14;
      if (isWalkable(nx, nz) && wf.freeLine(pos, { x: nx, z: nz })) { pos.x = nx; pos.z = nz; break; }
     }
     wf.replan(pos, t);
    }
   }
  } else {
   stuckTimer = 0; lastX = pos.x; lastZ = pos.z;
  }
 }
 const dEnd = Math.round(Math.hypot(DOG_ARRIVAL_LOC.x - pos.x, DOG_ARRIVAL_LOC.z - pos.z));
 assert.ok(arrived, `Dog failed to reach Tommy from ${m.id} (${Math.round(start.x)},${Math.round(start.z)}), ended at (${Math.round(pos.x)},${Math.round(pos.z)}) dist=${dEnd}`);
 if (startedSouthOfRail) assert.ok(crossedRail, `Dog did not cross railway from ${m.id}`);
 totalChecked++;
 console.log(`PASS exit ${m.id.padEnd(8)} (${Math.round(start.x)},${Math.round(start.z)}) -> (${Math.round(pos.x)},${Math.round(pos.z)}) dist=${dEnd} nudges=${nudges}${startedSouthOfRail ? ' [crossed railway]' : ''}`);
}
assert.equal(totalChecked, 16);

// 4. Full player-following-dog journeys from OKQ8, Linbageriet, Woxnadalens Bilservice, Permia
for (const id of ['ok', 'lin', 'wash', 'permia']) {
 const m = MISSION_LIST.find(x => x.id === id);
 const start = nearestWalkableExit(m.locations[0][0], m.locations[0][1]);
 const dog = { x: start.x, z: start.z };
 const player = { x: start.x, z: start.z };
 wf.clear();
 let t = 0, mode = 'guiding', arrived = false, waits = 0, nudges = 0, stuckTimer = 0, lastX = dog.x, lastZ = dog.z;
 for (let i = 0; i < 5000; i++) {
  t += 50;
  const distDogPlayer = Math.hypot(dog.x - player.x, dog.z - player.z);
  const distDogArr = Math.hypot(DOG_ARRIVAL_LOC.x - dog.x, DOG_ARRIVAL_LOC.z - dog.z);
  if (distDogArr <= 42 && distDogPlayer <= 160) { arrived = true; break; }
  // Player follows dog steadily at 155 u/s
  if (distDogPlayer > 48) stepAxis(player, dog.x, dog.z, 155 * 0.05);
  if (mode === 'waiting') {
   if (distDogPlayer <= 150) mode = 'guiding';
   stuckTimer = 0; lastX = dog.x; lastZ = dog.z;
   continue;
  }
  if (distDogPlayer > 205) { mode = 'waiting'; waits++; stuckTimer = 0; lastX = dog.x; lastZ = dog.z; continue; }
  const aim = wf.update(dog, { id: 'tommy-pv', x: DOG_ARRIVAL_LOC.x, z: DOG_ARRIVAL_LOC.z }, t);
  if (aim && !aim.calculating && !aim.failed) {
   const sp = distDogPlayer < 95 ? 182 : distDogPlayer < 155 ? 168 : 142;
   stepAxis(dog, aim.x, aim.z, sp * 0.05);
   stuckTimer += 0.05;
   if (stuckTimer >= 1.1) {
    const prog = Math.hypot(dog.x - lastX, dog.z - lastZ);
    lastX = dog.x; lastZ = dog.z; stuckTimer = 0;
    if (prog < 10 && distDogArr > 42) {
     nudges++;
     const baseAng = Math.atan2(aim.x - dog.x, aim.z - dog.z);
     for (const off of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.75, -Math.PI * 0.75, Math.PI]) {
      const nx = dog.x + Math.sin(baseAng + off) * 14, nz = dog.z + Math.cos(baseAng + off) * 14;
      if (isWalkable(nx, nz) && wf.freeLine(dog, { x: nx, z: nz })) { dog.x = nx; dog.z = nz; break; }
     }
     wf.replan(dog, t);
    }
   }
  } else {
   stuckTimer = 0; lastX = dog.x; lastZ = dog.z;
  }
 }
 assert.ok(arrived, `Player-following-dog failed from ${id}`);
 assert.ok(dog.z < 1850 && player.z < 1850, `Both dog and player must cross railway from ${id}`);
 console.log(`PASS follow-journey ${id.padEnd(6)} dog=(${Math.round(dog.x)},${Math.round(dog.z)}) player=(${Math.round(player.x)},${Math.round(player.z)}) waits=${waits} nudges=${nudges}`);
}

// 5. Verify failed search NEVER returns direct obstructed target
const boxedWf = createDogWayfinder({
 blocked: (x, z) => Math.abs(x - 100) < 20, // vertical wall completely separating x=0 and x=200
 minX: -200, maxX: 400, minZ: -200, maxZ: 200, clock: () => 0, step: 16
});
let aim = boxedWf.update({ x: 0, z: 0 }, { id: 'impossible', x: 200, z: 0 }, 0);
for (let i = 1; i <= 200 && aim.calculating; i++) {
 aim = boxedWf.update({ x: 0, z: 0 }, { id: 'impossible', x: 200, z: 0 }, i * 20);
}
assert.equal(aim.failed, true, 'Obstructed impossible route must report failed=true');
assert.equal(aim.x, 0, 'Failed search must NOT return obstructed target x=200');
assert.equal(aim.z, 0, 'Failed search must NOT return obstructed target z=0');
console.log('PASS failed search never returns direct obstructed fallback');

// 6. Safeguards: Dan already rescued never guides to Tommy; greeted reload resumes guiding
const allDone = { count: MISSION_LIST.length, has: () => true, won: false, danRescued: false, danAtHouse: false, cannonBuilt: false };
assert.equal(evaluateDogEligibility(allDone, { greeted: false, completed: false }).mode, 'guide_tommy');
assert.equal(evaluateDogEligibility(allDone, { greeted: true, completed: false }).reason, 'resume_guiding');
assert.equal(evaluateDogEligibility({ ...allDone, danRescued: true }, { greeted: true, completed: false }).mode, 'guide_dan_rescue_followup');
assert.equal(evaluateDogEligibility({ ...allDone, danAtHouse: true }, { greeted: false, completed: false }).mode, 'guide_dan');
console.log('PASS reload recovery & Dan safeguard checks');
console.log('PASS guide-dog-v422 all checks completed.');
