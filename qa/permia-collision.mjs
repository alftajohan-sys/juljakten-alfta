#!/usr/bin/env node
/* Focused collision regression check for Permia fences & southern dirt path opening (v4.00).
   Extracts the live hits() function from v400.html and verifies exact post-to-post bounds. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'v400.html'), 'utf8');

const bMatch = html.match(/\{id:'permia',x:(\d+),y:(\d+),w:(\d+),h:(\d+)/);
assert.ok(bMatch, 'Could not locate permia building entry in v400.html');
const b = { id: 'permia', x: +bMatch[1], y: +bMatch[2], w: +bMatch[3], h: +bMatch[4] };

const hStart = html.indexOf('function hits(b,x,y){');
const hEnd = html.indexOf('function shelterBlocked(x,y){');
assert.ok(hStart >= 0 && hEnd > hStart, 'Could not locate hits(b,x,y) in v400.html');
const hitsCode = html.slice(hStart, hEnd);
const sandbox = { Math, schoolContains: () => false };
vm.runInNewContext(hitsCode, sandbox);
const hitsLocal = (u, v) => sandbox.hits(b, b.x + u, b.y + v);

// 1. South-west fence (-25,465 -> 505,465): blocks every point along full length
for (const u of [-25, 0, 50, 120, 200, 250, 350, 450, 505]) {
  assert.equal(hitsLocal(u, 463.5), true, `South-west fence at (${u}, 463.5) must block`);
}
// Must NOT extend beyond visible endpoint u=505 (opening starts clearly past u=506.5 + player half-width 9 = 515.5)
assert.equal(hitsLocal(520, 463.5), false, 'Opening just east of south-west fence must be open');

// 2. South-east fence (645,465 -> 925,465): blocks every point along full length
for (const u of [645, 700, 780, 860, 900, 925]) {
  assert.equal(hitsLocal(u, 463.5), true, `South-east fence at (${u}, 463.5) must block`);
}
// Must NOT extend into opening west of u=645 (clear west of 643.5 - 9 = 634.5)
assert.equal(hitsLocal(630, 463.5), false, 'Opening just west of south-east fence must be open');

// 3. West fence (-25,155 -> -25,465) and East fence (925,-5 -> 925,465)
for (const v of [155, 220, 300, 380, 465]) {
  assert.equal(hitsLocal(-23.5, v), true, `West fence at (-23.5, ${v}) must block`);
}
for (const v of [-5, 80, 200, 340, 465]) {
  assert.equal(hitsLocal(923.5, v), true, `East fence at (923.5, ${v}) must block`);
}
// Clear just north of west fence endpoint (v < 153.5 - 6 = 147.5)
assert.equal(hitsLocal(-23.5, 140), false, 'West fence must not extend north of its first post');

// 4. Intended south dirt path opening (u=575, v=520..170) is walkable in both directions
for (const v of [520, 490, 470, 463.5, 450, 420, 390, 360, 325, 300, 260, 220, 175]) {
  assert.equal(hitsLocal(575, v), false, `Dirt path at (575, ${v}) must be completely walkable`);
}

// 5. Walking from dirt path to BOTH southern entrances (SW door u=365,v=325 and SE door u=775,v=308)
for (let u = 575; u >= 365; u -= 15) {
  assert.equal(hitsLocal(u, 325), false, `SW entrance approach at (${u}, 325) must be clear`);
}
for (let u = 575; u <= 775; u += 15) {
  assert.equal(hitsLocal(u, 308), false, `SE entrance approach at (${u}, 308) must be clear`);
}
assert.equal(hitsLocal(365, 325), false, 'SW entrance trigger (1695, 2695) must be clear');
assert.equal(hitsLocal(775, 308), false, 'SE entrance trigger (2105, 2678) must be clear');

// 6. Building walls remain solid
assert.equal(hitsLocal(90, 70), true, 'West shed must block');
assert.equal(hitsLocal(550, 80), true, 'North wing must block');
assert.equal(hitsLocal(365, 250), true, 'SW wing must block');
assert.equal(hitsLocal(775, 230), true, 'SE wing must block');
assert.equal(hitsLocal(535, 410), true, 'Signpost must block');

console.log('PASS Permia fence colliders (full post-to-post bounds), open south dirt path, both southern entrances, and solid building walls');
