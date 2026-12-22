/* Juljakten i Alfta — v4.05: Focused QA checks for Projektbanken exterior & connected 3D interior */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 PROJEKTBANKEN_BOUNDS,
 PROJEKTBANKEN_SPAWN,
 PROJEKTBANKEN_EXIT_ZONE,
 PROJEKTBANKEN_NPC_ANCHOR,
 PROJEKTBANKEN_COLLIDERS,
 isProjektbankenBlocked,
 registerProjektbankenNpcHook,
 unregisterProjektbankenNpcHook
} from '../adventure/projektbanken-interior-v1.js';
import { DEV_FINALE_OPTIONS } from '../adventure/dev-finale-v4.js';

const root = process.cwd();
const buildFile = process.env.JUL_BUILD || 'v405.html';
const html = fs.readFileSync(path.join(root, buildFile), 'utf8');

console.log(`Checking Projektbanken interior & wiring in ${buildFile}...`);

// 1. Wiring & preservation checks in v405.html
assert.match(html, /\.\/adventure\/projektbanken-interior-v1\.js/, 'v405 must lazy-import projektbanken-interior-v1.js');
assert.match(html, /\.\/adventure\/dev-finale-v4\.js/, 'v405 must import dev-finale-v4.js');
assert.match(html, /\.\/assets\/credits-v1\/logos\/projektbanken\.svg/, 'v405 must reference approved projektbanken.svg for exterior sign');
assert.match(html, /makeEntrancePrompt\("Projektbanken"/, 'v405 must mount Projektbanken entrance prompt');
assert.match(html, /centrum-projektbanken/, 'v405 must register localized building fade for Centrumhuset entrance');
assert.match(html, /projektbankenCooldownUntil/, 'v405 must guard against immediate re-entry loop on exit');
assert.ok(DEV_FINALE_OPTIONS.some(o => o.id === 'projektbanken'), 'dev-finale-v4 must expose direct Projektbanken preview option');

// Ensure Projektbanken is NOT added as a 17th mission
const questSrc = fs.readFileSync(path.join(root, 'adventure/quest-v10.js'), 'utf8');
const missionIds = [...questSrc.matchAll(/^\s*\{id:'([^']+)'/gm)].map(m => m[1]);
assert.equal(missionIds.length, 16, `Mission count must remain exactly 16 (found ${missionIds.length})`);
assert.ok(!missionIds.includes('projektbanken'), 'Projektbanken must not be a quest mission');

// 2. Spawn, exit, reserved NPC anchor and key zone points must be unblocked
const mustBeOpen = [
 ['spawn', PROJEKTBANKEN_SPAWN.x, PROJEKTBANKEN_SPAWN.z],
 ['exit_approach', PROJEKTBANKEN_EXIT_ZONE.x, PROJEKTBANKEN_EXIT_ZONE.z],
 ['npc_anchor', PROJEKTBANKEN_NPC_ANCHOR.x, PROJEKTBANKEN_NPC_ANCHOR.z],
 ['terrazzo_center', -60, 0],
 ['window_aisle_mid', -110, -70],
 ['north_meeting_left', -145, -268],
 ['north_meeting_right', -18, -268],
 ['kitchen_walkway', 278, -95],
 ['kitchen_north_pass', 155, -210],
 ['lounge_entry', 200, 75],
 ['lounge_center', 250, 214],
 ['foyer_center', 20, 180]
];
for (const [label, x, z] of mustBeOpen) {
 assert.equal(isProjektbankenBlocked(x, z), false, `Expected walkable spot "${label}" (${x}, ${z}) to be unblocked`);
}

// 3. Walls, columns, tables, kitchen counter, vestibule, plywood partition & sofas must be blocked
const mustBeBlocked = [
 ['west_wall', -358, 0],
 ['east_wall', 358, 0],
 ['north_wall', 0, -306],
 ['south_wall', 0, 304],
 ['north_column', 92, -148],
 ['south_column', 92, -4],
 ['hightop_table', 92, -76],
 ['rect_dining_table', -215, -68],
 ['front_round_table', -215, 114],
 ['kitchen_counter', 336, -124],
 ['kitchen_round_table', 225, -95],
 ['vestibule_box', -280, 260],
 ['plywood_partition', 118, 240],
 ['lounge_north_sofa', 258, 150],
 ['lounge_south_sofa', 258, 278],
 ['wingback_chair', -66, 274]
];
for (const [label, x, z] of mustBeBlocked) {
 assert.equal(isProjektbankenBlocked(x, z), true, `Expected solid obstacle "${label}" (${x}, ${z}) to be blocked`);
}

// 4. Connected open-plan reachability check (BFS on 12-unit grid from spawn)
const step = 12;
const key = (gx, gz) => `${gx},${gz}`;
const toGrid = (x, z) => [Math.round(x / step), Math.round(z / step)];
const [sx, sz] = toGrid(PROJEKTBANKEN_SPAWN.x, PROJEKTBANKEN_SPAWN.z);
const visited = new Set([key(sx, sz)]);
const queue = [[sx, sz]];
while (queue.length) {
 const [gx, gz] = queue.shift();
 for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  const nx = gx + dx, nz = gz + dz;
  const k = key(nx, nz);
  if (visited.has(k)) continue;
  const wx = nx * step, wz = nz * step;
  if (wx < PROJEKTBANKEN_BOUNDS.minX || wx > PROJEKTBANKEN_BOUNDS.maxX || wz < PROJEKTBANKEN_BOUNDS.minZ || wz > PROJEKTBANKEN_BOUNDS.maxZ) continue;
  if (isProjektbankenBlocked(wx, wz)) continue;
  visited.add(k);
  queue.push([nx, nz]);
 }
}
for (const [label, x, z] of mustBeOpen) {
 const [gx, gz] = toGrid(x, z);
 assert.ok(visited.has(key(gx, gz)), `Zone "${label}" (${x}, ${z}) must be reachable on foot from spawn`);
}

// 5. Future NPC hook registration / cleanup works cleanly
let called = 0;
const fn = () => { called++; };
const unsub = registerProjektbankenNpcHook(fn);
assert.equal(typeof unsub, 'function');
unsub();
unregisterProjektbankenNpcHook(fn);
assert.equal(called, 0);

console.log(`PASS projektbanken-interior (${visited.size} connected walkable cells, ${PROJEKTBANKEN_COLLIDERS.boxes.length} box + ${PROJEKTBANKEN_COLLIDERS.circles.length} circle colliders, 16 missions intact).`);
