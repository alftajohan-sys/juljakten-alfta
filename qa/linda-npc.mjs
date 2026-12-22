/* Juljakten i Alfta — v4.07: Focused QA checks for Linda NPC at Projektbanken */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 LINDA_NAME,
 LINDA_DIALOGUE,
 LINDA_COLLIDER
} from '../adventure/linda-npc-v1.js';
import {
 PROJEKTBANKEN_BOUNDS,
 PROJEKTBANKEN_SPAWN,
 PROJEKTBANKEN_NPC_ANCHOR,
 PROJEKTBANKEN_COLLIDERS,
 isProjektbankenBlocked
} from '../adventure/projektbanken-interior-v2.js';

const root = process.cwd();
const buildFile = process.env.JUL_BUILD || 'v407.html';
const html = fs.readFileSync(path.join(root, buildFile), 'utf8');

console.log(`Checking Linda NPC & Projektbanken v2 in ${buildFile}...`);

// 1. Wiring check: v407 imports interior v2; v406 & interior v1 remain intact
assert.match(html, /\.\/adventure\/projektbanken-interior-v2\.js/, 'v407 must import projektbanken-interior-v2.js');
assert.ok(fs.existsSync(path.join(root, 'v406.html')), 'v406.html must remain preserved');
assert.ok(fs.existsSync(path.join(root, 'adventure/projektbanken-interior-v1.js')), 'projektbanken-interior-v1.js must remain preserved');

// 2. Exact approved Swedish dialogue text (no invented opening hours, lottery rules or guaranteed prizes)
assert.equal(LINDA_NAME, 'Linda');
assert.deepEqual(LINDA_DIALOGUE, [
 'Hej och välkommen till Projektbanken! Vad roligt att du hittade hit!',
 'Den 28 december bjuder vi in alla barn i Alfta till en gemensam julklappsutdelning med lotteri här hos oss.',
 'Alla barn är välkomna, oavsett om ni har spelat Juljakten eller inte.',
 'Vi hoppas att vi ses! God jul och lycka till med äventyret!'
]);
const joined = LINDA_DIALOGUE.join(' ');
assert.ok(!/\b\d{1,2}[:.]\d{2}\b/.test(joined), 'Dialogue must not invent event opening hours');
assert.ok(!/garanterad|vinstgaranti|lottnummer/i.test(joined), 'Dialogue must not invent lottery rules or guaranteed prizes');

// 3. No extra mission or reward item added
const questSrc = fs.readFileSync(path.join(root, 'adventure/quest-v10.js'), 'utf8');
const missionIds = [...questSrc.matchAll(/^\s*\{id:'([^']+)'/gm)].map(m => m[1]);
assert.equal(missionIds.length, 16, 'Mission count must stay exactly 16');
assert.ok(!missionIds.includes('linda') && !missionIds.includes('projektbanken'), 'Linda/Projektbanken must not be a quest mission');

// 4. Fitted NPC collision matches PROJEKTBANKEN_NPC_ANCHOR
assert.equal(LINDA_COLLIDER.x, PROJEKTBANKEN_NPC_ANCHOR.x);
assert.equal(LINDA_COLLIDER.z, PROJEKTBANKEN_NPC_ANCHOR.z);
assert.equal(isProjektbankenBlocked(PROJEKTBANKEN_NPC_ANCHOR.x, PROJEKTBANKEN_NPC_ANCHOR.z), true, 'Center of Linda must be blocked by fitted NPC collider');
assert.equal(isProjektbankenBlocked(PROJEKTBANKEN_NPC_ANCHOR.x + 12, PROJEKTBANKEN_NPC_ANCHOR.z), true, 'Inner edge of Linda collider must block player');
assert.equal(isProjektbankenBlocked(PROJEKTBANKEN_NPC_ANCHOR.x + 36, PROJEKTBANKEN_NPC_ANCHOR.z), false, 'Approach next to Linda must remain walkable');
assert.equal(isProjektbankenBlocked(PROJEKTBANKEN_NPC_ANCHOR.x, PROJEKTBANKEN_NPC_ANCHOR.z + 36), false, 'Approach in front of Linda must remain walkable');

// 5. All interior zones remain reachable around Linda on foot (BFS on 12-unit grid from spawn)
const step = 12;
const key = (gx, gz) => `${gx},${gz}`;
const toGrid = (x, z) => [Math.round(x / step), Math.round(z / step)];
const [sx, sz] = toGrid(PROJEKTBANKEN_SPAWN.x, PROJEKTBANKEN_SPAWN.z);
const visited = new Set([key(sx, sz)]);
const queue = [[sx, sz]];
while (queue.length) {
 const [gx, gz] = queue.shift();
 for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  const nx = gx + dx, nz = gz + dz, k = key(nx, nz);
  if (visited.has(k)) continue;
  const wx = nx * step, wz = nz * step;
  if (wx < PROJEKTBANKEN_BOUNDS.minX || wx > PROJEKTBANKEN_BOUNDS.maxX || wz < PROJEKTBANKEN_BOUNDS.minZ || wz > PROJEKTBANKEN_BOUNDS.maxZ) continue;
  if (isProjektbankenBlocked(wx, wz)) continue;
  visited.add(k);
  queue.push([nx, nz]);
 }
}
const mustReach = [
 ['linda_front', PROJEKTBANKEN_NPC_ANCHOR.x, PROJEKTBANKEN_NPC_ANCHOR.z + 42],
 ['terrazzo_center', -60, 0],
 ['window_aisle', -110, -70],
 ['north_meeting_left', -145, -268],
 ['north_meeting_right', -18, -268],
 ['kitchen_walkway', 278, -95],
 ['lounge_center', 250, 214]
];
for (const [label, x, z] of mustReach) {
 const [gx, gz] = toGrid(x, z);
 assert.ok(visited.has(key(gx, gz)), `Zone "${label}" (${x}, ${z}) must remain reachable around Linda`);
}

// 6. Verify v407 diff from v406 touches ONLY the interior module import
const v406 = fs.readFileSync(path.join(root, 'v406.html'), 'utf8');
const diffExpected = v406.replace('./adventure/projektbanken-interior-v1.js', './adventure/projektbanken-interior-v2.js');
assert.equal(html, diffExpected, 'v407.html must differ from v406.html ONLY by the interior v2 import');

console.log(`PASS linda-npc (4 exact dialogue segments, fitted r=${LINDA_COLLIDER.r} collider, ${visited.size} connected walkable cells, 16 missions intact, zero unrelated changes).`);
