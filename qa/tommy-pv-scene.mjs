import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 TOMMY_PV_LOC,
 TOMMY_DIALOGUE_BEFORE,
 TOMMY_DIALOGUE_AFTER,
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

console.log(`PASS tommy-pv-scene (yaw=${actualYaw.toFixed(3)} rad NE, rearTires=[(${rl.x.toFixed(1)},${rl.z.toFixed(1)}), (${rr.x.toFixed(1)},${rr.z.toFixed(1)})], 16 missions intact).`);
