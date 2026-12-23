#!/usr/bin/env node
/* Focused regression test for Juljakten v4.17 — Entrance vs Ambient NPC interaction priority. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MISSION_LIST } from '../adventure/quest-v18.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const v416 = fs.readFileSync(path.join(root, 'v416.html'), 'utf8');
const v417 = fs.readFileSync(path.join(root, 'v417.html'), 'utf8');
const aw2 = fs.readFileSync(path.join(root, 'adventure/ambient-world-v2.js'), 'utf8');
const aw3 = fs.readFileSync(path.join(root, 'adventure/ambient-world-v3.js'), 'utf8');

// 1. Preserve historical builds and immutable ambient-world-v2.js
assert.ok(fs.existsSync(path.join(root, 'v414.html')));
assert.ok(fs.existsSync(path.join(root, 'v415.html')));
assert.ok(fs.existsSync(path.join(root, 'v416.html')));
assert.ok(!v416.includes('hasActiveEntrancePrompt'), 'v416.html must remain untouched');
assert.ok(!aw2.includes('hasEntrancePriority'), 'ambient-world-v2.js must remain untouched');

// 2. Verify ambient-world-v3.js adds ONLY entrance priority guards (no model/route/dialogue changes)
assert.ok(aw3.includes('hasEntrancePriority = () => false'), 'Must accept hasEntrancePriority callback');
assert.ok(aw3.includes('if (!ped || talkingPed || isSuspended() || hasEntrancePriority()) return;'), 'openDialogue must respect entrance priority');
assert.ok(aw3.includes('if (nearPed && !hasEntrancePriority()) openDialogue(nearPed);'), 'Mobile/touch prompt click must respect entrance priority');
assert.ok(aw3.includes("if (k === 'e' && !e.repeat && nearPed && !hasEntrancePriority())"), 'E key listener must yield to entrance priority');
assert.ok(aw3.includes('const entranceHasPriority = !overview && !talkingPed && !!hasEntrancePriority();'), 'update() must suspend prompt while entrance has priority');
assert.ok(aw3.includes('nearPed = entranceHasPriority ? null : closest;'), 'nearPed must be cleared during entrance priority and restored immediately on exit');

// Verify pedestrians/routes/dialogues sections are byte-identical to v2
const pedStart = 'const PEDESTRIAN_DEFS';
const p2 = aw2.slice(aw2.indexOf(pedStart), aw2.indexOf('export function createAmbientWorld'));
const p3 = aw3.slice(aw3.indexOf(pedStart), aw3.indexOf('export function createAmbientWorld'));
assert.equal(p3, p2, 'Pedestrian models, routes, animations, and dialogue must remain unchanged');

// 3. Verify v417.html wires hasActiveEntrancePrompt + ambient-world-v3 + capture-phase E priority
assert.ok(v417.includes('function hasActiveEntrancePrompt()'), 'v417.html must define hasActiveEntrancePrompt()');
assert.ok(v417.includes('./adventure/ambient-world-v3.js'), 'v417.html must import ambient-world-v3.js');
assert.ok(v417.includes('hasEntrancePriority:hasActiveEntrancePrompt'), 'v417.html must pass hasEntrancePriority to ambientWorld');
assert.ok(v417.includes('entrancePrompts.find(a=>a.id===w.id&&a.near()))||entrancePrompts.find(a=>a.near())'), 'Capture-phase E listener must prioritize ANY eligible entrance (guided first)');

// 4. Verify all 16 mini-game entrances + Projektbanken are registered via makeEntrancePrompt
const expectedIds = [...MISSION_LIST.map(m => m.id), 'projektbanken'];
for (const id of expectedIds) {
 assert.ok(v417.includes(`'${id}')`), `Entrance '${id}' must be registered in entrancePrompts`);
}
const promptMatches = [...v417.matchAll(/makeEntrancePrompt\("/g)];
assert.equal(promptMatches.length, 17, `Expected 17 makeEntrancePrompt calls (16 mini-games + Projektbanken), found ${promptMatches.length}`);

// 5. Verify production release gate stays locked
const relCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/release-config.json'), 'utf8'));
assert.equal(relCfg.approvedProductionBuild, null, 'Production gate must stay locked');

console.log('PASS interaction-priority-v417 (all 16 entrances + Projektbanken covered, ambient-world-v3 guards verified, pedestrians/routes/dialogue unchanged, v414–v416 intact).');
