#!/usr/bin/env node
/* Focused collision regression check for Linbageriet & OKQ8 exterior props (v3.99).
   Extracts the live hits() function from v399.html and verifies exact ground footprints. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'v399.html'), 'utf8');

// Extract buildings entry for linbageriet
const bMatch = html.match(/\{id:'linbageriet',x:(\d+),y:(\d+),w:(\d+),h:(\d+)/);
assert.ok(bMatch, 'Could not locate linbageriet building entry in v399.html');
const b = { id: 'linbageriet', x: +bMatch[1], y: +bMatch[2], w: +bMatch[3], h: +bMatch[4] };

// Compile only hits() in an isolated VM context
const hStart = html.indexOf('function hits(b,x,y){');
const hEnd = html.indexOf('function shelterBlocked(x,y){');
assert.ok(hStart >= 0 && hEnd > hStart, 'Could not locate hits(b,x,y) in v399.html');
const hitsCode = html.slice(hStart, hEnd);
const sandbox = { Math, schoolContains: () => false };
vm.runInNewContext(hitsCode, sandbox);
const hitsLocal = (u, v) => sandbox.hits(b, b.x + u, b.y + v);

// 1. All 22 individual shrubs along z = 346 must block at their center
const expectedShrubs = [15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 465, 495, 525, 705, 735, 765, 795, 825, 855, 885, 915, 945];
for (const sx of expectedShrubs) {
  assert.equal(hitsLocal(sx, 346), true, `Shrub at local (${sx}, 346) must block`);
}
// Verify we did NOT use one oversized collider for the shrub row
for (const openU of [308, 390, 560, 610, 660]) {
  assert.equal(hitsLocal(openU, 346), false, `Open gap at local (${openU}, 346) must stay walkable`);
}

// 2. Low seating boundary (south wall + west wall) must block, while east entry to seating remains clear
for (const wx of [10, 60, 120, 180]) {
  assert.equal(hitsLocal(wx, 320), true, `South seating wall at (${wx}, 320) must block`);
}
for (const wz of [250, 275, 300, 315]) {
  assert.equal(hitsLocal(-3, wz), true, `West seating wall at (-3, ${wz}) must block`);
}
assert.equal(hitsLocal(220, 290), false, 'East side of seating area must remain open');

// 3. OKQ8 fuel-price pylon must block at its footprint, with open parking around it
assert.equal(hitsLocal(950, 285), true, 'OKQ8 fuel-price pylon center must block');
assert.equal(hitsLocal(950, 260), false, 'North of OKQ8 pylon must remain clear');
assert.equal(hitsLocal(910, 285), false, 'West of OKQ8 pylon must remain clear');

// 4. Both brown sculpture base plates ONLY: block at base, CLEAR behind AND between!
assert.equal(hitsLocal(350, 350), true, 'West sculpture base plate must block');
assert.equal(hitsLocal(425, 350), true, 'East sculpture base plate must block');
// Walk smoothly BEHIND both sculptures (between sculptures and Linbageriet building)
for (const bx of [280, 310, 350, 390, 425, 460]) {
  assert.equal(hitsLocal(bx, 315), false, `Path behind sculptures at (${bx}, 315) must stay clear`);
  assert.equal(hitsLocal(bx, 280), false, `Path behind sculptures at (${bx}, 280) must stay clear`);
}
// Walk BETWEEN both sculpture base plates
for (const by of [330, 345, 355, 370]) {
  assert.equal(hitsLocal(390, by), false, `Gap between sculptures at (390, ${by}) must stay clear`);
}

// 5. Verify both entrances and normal approach lanes remain completely clear
assert.equal(hitsLocal(320, 225), false, 'Linbageriet entrance doorway approach must stay clear');
assert.equal(hitsLocal(320, 260), false, 'Linbageriet entrance courtyard must stay clear');
assert.equal(hitsLocal(665, 130), false, 'OKQ8 eastern shop entrance must stay clear');
assert.equal(hitsLocal(685, 130), false, 'OKQ8 approach facing pumps must stay clear');

console.log('PASS Linbageriet & OKQ8 exterior colliders: 22 individual shrubs, seating boundary, pylon, sculpture base plates only, clear paths behind/between sculptures and both entrances');
