/* Juljakten i Alfta — v4.08: Focused QA checks for ambient world, Ingemar, vehicles & navigation hints */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 AMBIENT_PEDESTRIAN_DEFS,
 AMBIENT_VEHICLE_DEFS,
 pickSuggestedMission
} from '../adventure/ambient-world-v1.js';
import { MISSION_LIST } from '../adventure/quest-v18.js';

const root = process.cwd();
const buildFile = process.env.JUL_BUILD || 'v408.html';
const html = fs.readFileSync(path.join(root, buildFile), 'utf8');

console.log(`Checking ambient world in ${buildFile}...`);

// 1. Wiring & preservation checks
assert.match(html, /\.\/adventure\/ambient-world-v1\.js/, 'v408 must import ambient-world-v1.js');
assert.match(html, /\.\/adventure\/quest-v18\.js/, 'v408 must import quest-v18.js');
assert.ok(fs.existsSync(path.join(root, 'v407.html')), 'v407.html must remain preserved');
assert.ok(fs.existsSync(path.join(root, 'adventure/quest-v17.js')), 'quest-v17.js must remain preserved');
assert.ok(fs.existsSync(path.join(root, 'adventure/linda-npc-v1.js')), 'linda-npc-v1.js must remain preserved');
assert.equal(MISSION_LIST.length, 16, 'Mission count must remain exactly 16');

// 2. Pedestrian roster checks (8 total: Ingemar + 7 varied residents incl. accompanied children & elders)
assert.equal(AMBIENT_PEDESTRIAN_DEFS.length, 8, 'Must have exactly 8 wandering pedestrians');
const ingemar = AMBIENT_PEDESTRIAN_DEFS.find(p => p.id === 'ingemar');
assert.ok(ingemar, 'Ingemar Andersson must be included');
assert.equal(ingemar.name, 'Ingemar Andersson');
assert.equal(ingemar.coat, '#28364c', 'Ingemar blazer color must match Småstadsliv reference');
assert.equal(ingemar.shirt, '#c84e85', 'Ingemar shirt color must match Småstadsliv reference');
assert.equal(ingemar.route[0].x, 535, 'Ingemar must start at his familiar ICA coordinate');
assert.equal(ingemar.route[0].z, 565, 'Ingemar must start at his familiar ICA coordinate');

const children = AMBIENT_PEDESTRIAN_DEFS.filter(p => p.role === 'child');
const elders = AMBIENT_PEDESTRIAN_DEFS.filter(p => p.role === 'elder');
assert.equal(children.length, 2, 'Must include 2 accompanied children');
assert.ok(children.every(c => !!c.companionId), 'Every child pedestrian must be accompanied by an adult');
assert.equal(elders.length, 2, 'Must include 2 older residents');

// 3. Pedestrian routes must never intersect building rectangles in v408.html
const buildingMatch = html.match(/const buildings=(\[.*?\]);/);
assert.ok(buildingMatch, 'Could not parse buildings array');
const buildings = Function('return ' + buildingMatch[1])();
for (const ped of AMBIENT_PEDESTRIAN_DEFS) {
 for (let i = 0; i < ped.route.length; i++) {
  const a = ped.route[i];
  const b = ped.route[(i + 1) % ped.route.length];
  const steps = Math.max(4, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 20));
  for (let s = 0; s <= steps; s++) {
   const x = a.x + (b.x - a.x) * (s / steps);
   const z = a.z + (b.z - a.z) * (s / steps);
   for (const bld of buildings) {
    if (bld.outline) continue;
    const hit = x > bld.x + 2 && x < bld.x + bld.w - 2 && z > bld.y + 2 && z < bld.y + bld.h - 2;
    assert.equal(hit, false, `Pedestrian "${ped.id}" route point (${x.toFixed(0)}, ${z.toFixed(0)}) intersects building "${bld.id}"`);
   }
  }
 }
}

// 4. Vehicle roster & Swedish right-hand traffic lane polarity
assert.equal(AMBIENT_VEHICLE_DEFS.length, 3, 'Must have exactly 3 ambient vehicles');
const [sedan, estate, van] = AMBIENT_VEHICLE_DEFS;
assert.equal(sedan.type, 'sedan');
assert.equal(estate.type, 'estate');
assert.equal(van.type, 'van');
// Storgatan right-hand lanes: eastbound south of z=650, westbound north of z=650
assert.ok(sedan.loop[0].z > 650 && sedan.loop[1].z > 650, 'Sedan eastbound lane must be south of centerline (right-hand traffic)');
assert.ok(sedan.loop[4].z < 650 && sedan.loop[5].z < 650, 'Sedan westbound lane must be north of centerline (right-hand traffic)');
// Järnvägsgatan clockwise block: eastbound z>650, southbound x<2095, westbound z<1270, northbound x>1555
assert.ok(estate.loop[0].z > 650 && estate.loop[3].x < 2095 && estate.loop[5].z < 1270 && estate.loop[7].x > 1555, 'Estate loop must follow right-hand lanes');
// Södra vägen right-hand lanes around z=2190
assert.ok(van.loop[0].z > 2190 && van.loop[4].z < 2190, 'Van must follow right-hand lanes on southern road');

// 5. Optional navigation assistance never suggests completed missions & flags replacing active waypoint
const makeState = (doneIds) => {
 const set = new Set(doneIds);
 return { has: id => set.has(id), ready: set.size === MISSION_LIST.length };
};
const pick1 = pickSuggestedMission(ingemar, makeState(['ica']), MISSION_LIST, null);
assert.equal(pick1.mission.id, 'ekmans', 'Must skip completed ICA and suggest next unfinished nearby mission');
assert.equal(pick1.replacesActive, false);

const pick2 = pickSuggestedMission(ingemar, makeState(['ica', 'ekmans']), MISSION_LIST, 'wash');
assert.equal(pick2.mission.id, 'grill');
assert.equal(pick2.replacesActive, true, 'Must warn when player already has another active waypoint');

const pickDone = pickSuggestedMission(ingemar, makeState(MISSION_LIST.map(m => m.id)), MISSION_LIST, null);
assert.equal(pickDone, null, 'Must never suggest missions when all 16 are complete');

console.log(`PASS ambient-world (8 pedestrians incl. Ingemar, 3 right-hand vehicles, zero building overlaps, safe mission guidance).`);
