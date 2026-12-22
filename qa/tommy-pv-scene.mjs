import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 TOMMY_PV_LOC,
 TOMMY_DIALOGUE_BEFORE,
 TOMMY_DIALOGUE_AFTER,
 SKI_TRACK_CURVE_PTS,
 getSkiTrackControlPoints,
 getTommyPointYaw,
 isTommyPvBlocked,
 pvLocalToWorld
} from '../adventure/tommy-pv-scene-v1.js';
import { DAN_LOC } from '../adventure/dan-rescue-v6.js';
import { MISSION_LIST } from '../adventure/quest-v18.js';

const root = process.cwd();
const v410 = fs.readFileSync(path.join(root, 'v410.html'), 'utf8');
const v409 = fs.readFileSync(path.join(root, 'v409.html'), 'utf8');
const mod = fs.readFileSync(path.join(root, 'adventure/tommy-pv-scene-v1.js'), 'utf8');

// 1. Integration & preservation
assert.ok(v410.includes('./adventure/tommy-pv-scene-v1.js'), 'v410.html must import tommy-pv-scene-v1.js');
assert.ok(!v409.includes('tommy-pv-scene-v1.js'), 'v409.html must remain untouched');
assert.ok(fs.existsSync(path.join(root, 'minigames/wash-v19-quest.js')), 'wash-v19-quest.js must stay preserved');
assert.equal(MISSION_LIST.length, 16, 'Must NOT add a 17th mission');

// 2. Exact verbatim Swedish dialogue
assert.deepEqual(TOMMY_DIALOGUE_BEFORE, [
 'Va ute o testa PV:n ja, men fick ju sladd!',
 'Nån stolle på skidor som for ditåt över, som va helt ute i vägen!',
 'Eller så kanske de va jag som va fel ute i vägen å, men aja...',
 'Kan väl gå o kolla du, så int ja blir stämd för de här? Tack du!'
]);
assert.deepEqual(TOMMY_DIALOGUE_AFTER, [
 'Jaså, du hitta han? Va bra dä! Då slipper man väl undan den här gången å. Tack ska du ha!'
]);

// 3. Dynamic pointing yaw toward DAN_LOC (imported directly from active dan-rescue-v6.js)
assert.ok(v410.includes('./adventure/dan-rescue-v6.js'), 'v410.html must import dan-rescue-v6.js');
const danLoc = { skisX: DAN_LOC.skisX, skisZ: DAN_LOC.skisZ };
const expectedYaw = Math.atan2(danLoc.skisX - TOMMY_PV_LOC.tommy.x, danLoc.skisZ - TOMMY_PV_LOC.tommy.z);
const actualYaw = getTommyPointYaw(danLoc);
assert.ok(Math.abs(actualYaw - expectedYaw) < 1e-9, `Point yaw mismatch: ${actualYaw} vs ${expectedYaw}`);
// Verify NE quadrant (+x, -z)
assert.ok(Math.sin(actualYaw) > 0 && Math.cos(actualYaw) < 0, 'Point direction must be north-east toward DAN_LOC');

// 4. Collision accuracy (PV OBB + Tommy circle, open approaches)
assert.equal(isTommyPvBlocked(TOMMY_PV_LOC.pv.x, TOMMY_PV_LOC.pv.z), true, 'PV center must block');
assert.equal(isTommyPvBlocked(TOMMY_PV_LOC.tommy.x, TOMMY_PV_LOC.tommy.z), true, 'Tommy center must block');
const frontLeft = pvLocalToWorld(-20, 40);
const rearRight = pvLocalToWorld(20, -40);
assert.equal(isTommyPvBlocked(frontLeft.x, frontLeft.z, 2, 2), true, 'PV front corner must block');
assert.equal(isTommyPvBlocked(rearRight.x, rearRight.z, 2, 2), true, 'PV rear corner must block');
assert.equal(isTommyPvBlocked(270, -855), false, 'West approach to Tommy must stay open');
assert.equal(isTommyPvBlocked(250, -680), false, 'Road bend must stay open');
assert.equal(isTommyPvBlocked(TOMMY_PV_LOC.pv.x + 80, TOMMY_PV_LOC.pv.z), false, 'Area east of PV toward spruces must stay open');

// 5. Rear tire coordinates for continuous tracks
const rl = pvLocalToWorld(-20.5, -27);
const rr = pvLocalToWorld(20.5, -27);
assert.ok(Math.abs(Math.hypot(rl.x - rr.x, rl.z - rr.z) - 41) < 1e-6, 'Rear tire track width must equal 41 units');
assert.ok(rl.z > TOMMY_PV_LOC.pv.z && rr.z > TOMMY_PV_LOC.pv.z, 'Rear tires must be south of PV center facing north');

// 6. Safety: no fire/smoke/auto-waypoint/coordinates exposed in UI
assert.ok(!/skisX|2495|-2415/.test(TOMMY_DIALOGUE_BEFORE.join(' ') + TOMMY_DIALOGUE_AFTER.join(' ')), 'Dialogue must not expose raw coordinates');
assert.ok(!/fire|flame|smoke|explosion|waypoint/i.test(mod.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'No fire/smoke/waypoint code allowed');

// 7. Ski tracks: lead from Tommy/PV incident to DAN_LOC, stay inside snowBoundary, clear driftBanks & spruces
const skiPts = getSkiTrackControlPoints(danLoc);
assert.ok(SKI_TRACK_CURVE_PTS.length >= 15, 'Ski track must follow a winding multi-point route');
const sbMatch = v410.match(/const snowBoundary=(\[[\s\S]*?\]);/);
assert.ok(sbMatch, 'Must find snowBoundary in v410.html');
const sb = Function('return ' + sbMatch[1])();
const snowInside = (x, z) => {
 let yes = false;
 for (let i = 0, j = sb.length - 1; i < sb.length; j = i++) {
  const [a, b] = sb[i], [c, d] = sb[j];
  if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) yes = !yes;
 }
 return yes;
};
const driftBlocked = (x, z) => {
 const dx = x - 1250, dz = z + 1050;
 const a = Math.atan2(dz / 690, dx / 660);
 const edge = 1 + 0.09 * Math.sin(a * 3 + 1) + 0.055 * Math.cos(a * 5);
 return Math.hypot(dx / 669, dz / 699) < edge * 0.99;
};
const wpSpruces = [[470, -1580], [680, -1460], [560, -960], [310, -1760]];
for (const [sx, sz] of skiPts) {
 assert.ok(snowInside(sx, sz), `Ski track point (${sx},${sz}) must be inside snowBoundary`);
 assert.ok(!driftBlocked(sx, sz), `Ski track point (${sx},${sz}) must avoid driftBanks[0]`);
 for (const [tx, tz] of wpSpruces) {
  assert.ok(Math.hypot(sx - tx, sz - tz) > 70, `Ski track point (${sx},${sz}) too close to spruce (${tx},${tz})`);
 }
}
const [startX, startZ] = skiPts[0];
const [endX, endZ] = skiPts[skiPts.length - 1];
assert.ok(Math.hypot(startX - TOMMY_PV_LOC.tommy.x, startZ - TOMMY_PV_LOC.tommy.z) < 70, 'Ski tracks must start near Tommy/PV incident');
assert.ok(Math.hypot(endX - danLoc.skisX, endZ - danLoc.skisZ) < 15, 'Ski tracks must terminate at DAN_LOC burial snowdrift');
assert.ok(mod.includes('dan-ski-track-left') && mod.includes('dan-ski-track-right') && mod.includes('dan-ski-pole-impressions'), 'Must create parallel grooves + pole impressions');

console.log(`PASS tommy-pv-scene (yaw=${actualYaw.toFixed(3)} rad NE, rearTires=[(${rl.x.toFixed(1)},${rl.z.toFixed(1)}), (${rr.x.toFixed(1)},${rr.z.toFixed(1)})], skiPts=${skiPts.length} verified, 16 missions intact).`);
