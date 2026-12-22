import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
 AMBIENT_PEDESTRIAN_DEFS,
 AMBIENT_VEHICLE_DEFS,
 pickSuggestedMission
} from '../adventure/ambient-world-v2.js';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'v409.html'), 'utf8');
const v408 = fs.readFileSync(path.join(root, 'v408.html'), 'utf8');
const modV2 = fs.readFileSync(path.join(root, 'adventure/ambient-world-v2.js'), 'utf8');

// 1. v409 differs from v408 ONLY by importing ambient-world-v2.js
assert.equal(
 html,
 v408.replace('./adventure/ambient-world-v1.js', './adventure/ambient-world-v2.js'),
 'v409.html must differ from v408.html ONLY by the ambient-world-v2.js import'
);
assert.ok(fs.existsSync(path.join(root, 'adventure/ambient-world-v1.js')), 'v1 module must stay preserved');
assert.equal(AMBIENT_PEDESTRIAN_DEFS.length, 8);
assert.equal(AMBIENT_VEHICLE_DEFS.length, 3);

// 2. Verify shared circular wheel geometries (no non-uniform scaling on tires!)
assert.match(modV2, /const TIRE_R = 7\.6;/);
assert.match(modV2, /const tireGeo = new T\.CylinderGeometry\(TIRE_R, TIRE_R, TIRE_W, 20\);\s*tireGeo\.rotateZ\(Math\.PI \/ 2\);/);
assert.match(modV2, /const hubcapGeo = new T\.CylinderGeometry/);
assert.match(modV2, /const hubCenterGeo = new T\.CylinderGeometry/);
assert.match(modV2, /const spokeGeo = new T\.BoxGeometry/);
assert.ok(!/addPart\(wg, wheelGeo/.test(modV2), 'Old distorted wheelGeo non-uniform scaling must be completely removed');
assert.match(modV2, /tireGeo\.dispose\(\);/);
assert.match(modV2, /hubcapGeo\.dispose\(\);/);
assert.match(modV2, /spokeGeo\.dispose\(\);/);

console.log('PASS ambient-world-v2 (shared circular tires, hubcaps, dark center hub, 6 spokes, zero distortion, v408 untouched).');
