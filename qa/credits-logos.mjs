#!/usr/bin/env node
/* Focused regression test for v4.02 authentic Rekonomerna & Pizzeria Napoli logos and credits integration. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v1 from '../adventure/credits-data-v1.js';
import * as v2 from '../adventure/credits-data-v2.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. All 16 companies now have authentic local logo files present on disk
assert.equal(v2.CREDITS_COMPANIES.length, 16);
for (const c of v2.CREDITS_COMPANIES) {
  assert.ok(c.logo && typeof c.logo === 'string', `${c.id} must have a non-null logo path`);
  const abs = path.resolve(root, c.logo.replace(/^\.\//, ''));
  assert.ok(fs.existsSync(abs), `Missing logo file for ${c.id}: ${abs}`);
  assert.ok(fs.statSync(abs).size > 500, `Logo file for ${c.id} looks unexpectedly empty`);
}

// 2. Specific checks for Rekonomerna & Pizzeria Napoli
const rek = v2.CREDITS_COMPANIES.find((c) => c.id === 'rek');
assert.equal(rek.logo, './assets/credits-v1/logos/rekonomerna.svg');
assert.equal(rek.logoPlate, 'none', 'Rekonomerna white wordmark must render directly on dark background without light plate');
const rekSvg = fs.readFileSync(path.join(root, 'assets/credits-v1/logos/rekonomerna.svg'), 'utf8');
assert.match(rekSvg, /fill="#ffffff"/i);
assert.match(rekSvg, /skewX\(-11/);

const nap = v2.CREDITS_COMPANIES.find((c) => c.id === 'napoli');
assert.equal(nap.logo, './assets/credits-v1/logos/napoli.webp');
assert.equal(nap.logoPlate, 'none', 'Napoli already has its own authentic plaque background & decorative border');

// 3. Preserve ALL approved credits text, audio, other 14 logos, message, and family photo placeholder
assert.deepEqual(v2.CREDITS_AUDIO, v1.CREDITS_AUDIO);
assert.deepEqual(v2.CREDITS_TITLE, v1.CREDITS_TITLE);
assert.deepEqual(v2.CREDITS_EXTRA_SECTIONS, v1.CREDITS_EXTRA_SECTIONS);
assert.equal(v2.CREDITS_MESSAGE_HEADING, v1.CREDITS_MESSAGE_HEADING);
assert.deepEqual(v2.CREDITS_MESSAGE_GROUPS, v1.CREDITS_MESSAGE_GROUPS);
assert.deepEqual(v2.CREDITS_FAMILY_PHOTO, v1.CREDITS_FAMILY_PHOTO);
for (let i = 0; i < v1.CREDITS_COMPANIES.length; i++) {
  const a = v1.CREDITS_COMPANIES[i], b = v2.CREDITS_COMPANIES[i];
  assert.equal(b.id, a.id);
  assert.equal(b.name, a.name);
  assert.equal(b.thanks, a.thanks);
  if (a.id !== 'rek' && a.id !== 'napoli') {
    assert.deepEqual(b, a, `Unchanged company ${a.id} must remain byte-identical`);
  }
}

// 4. Verify v402.html wiring: black Rekonomerna fascia, credits-player-v2, finale-launch-v7, endpoint gated null
const v402 = fs.readFileSync(path.join(root, 'v402.html'), 'utf8');
assert.match(v402, /part\(\(w-cut\)\/2,52,d\+2,w-cut,12,4,'#121416'\)/, 'Rekonomerna main fascia must be black');
assert.match(v402, /cp\(0,52,1,Math\.hypot\(cut,cut\),12,4,'#121416'\)/, 'Rekonomerna corner fascia must be black');
assert.match(v402, /import\('\.\/adventure\/credits-player-v2\.js'\)/);
assert.match(v402, /import\('\.\/adventure\/finale-launch-v7\.js'\)/);
assert.match(v402, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/);

console.log('PASS v4.02 credits logos (all 16 verified), Rekonomerna black fascia, preserved approved credits text & v402 wiring');
