#!/usr/bin/env node
/* Focused regression test for v4.12 Småstadsliv entry in "Särskilt tack". */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v4 from '../adventure/credits-data-v4.js';
import * as v5 from '../adventure/credits-data-v5.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. v412.html differs from v411.html ONLY by credits-player-v6.js import
const v411 = fs.readFileSync(path.join(root, 'v411.html'), 'utf8');
const v412 = fs.readFileSync(path.join(root, 'v412.html'), 'utf8');
assert.equal(
 v412,
 v411.replace('./adventure/credits-player-v5.js', './adventure/credits-player-v6.js'),
 'v412.html must differ from v411.html ONLY by credits-player-v6.js import'
);
assert.ok(fs.existsSync(path.join(root, 'adventure/credits-data-v4.js')), 'credits-data-v4.js must stay preserved');
assert.ok(fs.existsSync(path.join(root, 'adventure/credits-player-v5.js')), 'credits-player-v5.js must stay preserved');

// 2. All 16 participating companies, audio, title, message & approved family photo remain identical
assert.equal(v5.CREDITS_COMPANIES.length, 16);
assert.deepEqual(v5.CREDITS_COMPANIES, v4.CREDITS_COMPANIES);
assert.deepEqual(v5.CREDITS_AUDIO, v4.CREDITS_AUDIO);
assert.deepEqual(v5.CREDITS_TITLE, v4.CREDITS_TITLE);
assert.equal(v5.CREDITS_MESSAGE_HEADING, v4.CREDITS_MESSAGE_HEADING);
assert.deepEqual(v5.CREDITS_MESSAGE_GROUPS, v4.CREDITS_MESSAGE_GROUPS);
assert.deepEqual(v5.CREDITS_FAMILY_PHOTO, v4.CREDITS_FAMILY_PHOTO);
assert.equal(v5.CREDITS_FAMILY_PHOTO.isPlaceholder, false);

// 3. "Särskilt tack" now has 3 entries (total 19 acknowledgements) with exact Småstadsliv wording
const st4 = v4.CREDITS_EXTRA_SECTIONS.find(s => s.id === 'specialThanks');
const st5 = v5.CREDITS_EXTRA_SECTIONS.find(s => s.id === 'specialThanks');
assert.ok(st5 && st5.heading === 'Särskilt tack');
assert.equal(st5.items.length, 3, 'specialThanks must contain Maxim, Projektbanken, and Småstadsliv');
assert.deepEqual(st5.items.slice(0, 2), st4.items, 'Existing Maxim and Projektbanken entries must remain unchanged');
const sl = st5.items[2];
assert.equal(sl.id, 'smastadsliv');
assert.equal(sl.name, 'Småstadsliv');
assert.equal(sl.logo, './assets/credits-v1/logos/smastadsliv.png');
assert.equal(sl.logoPlate, 'light');
assert.equal(
 sl.thanks,
 'Ett varmt tack till Småstadsliv för att vi fått låna era älskade karaktärer och låta dem bli en del av Juljakten. Tack för alla skratt, för er skaparglädje och för att ni med värme och humor har satt vår fina bygd på kartan.'
);

// 4. Logo file exists, is valid trimmed PNG, and preserves crisp dimensions
const logoPath = path.join(root, 'assets/credits-v1/logos/smastadsliv.png');
assert.ok(fs.existsSync(logoPath), 'smastadsliv.png must exist');
const buf = fs.readFileSync(logoPath);
assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
const w = buf.readUInt32BE(16);
const h = buf.readUInt32BE(20);
assert.ok(w >= 220 && w <= 232 && h >= 59 && h <= 67, `Unexpected trimmed dimensions: ${w}x${h}`);

// 5. Player v6 preserves proportional scroll scaling for 19 acknowledgements (78 * 19 / 16 = 92.625 s)
const cp6 = fs.readFileSync(path.join(root, 'adventure/credits-player-v6.js'), 'utf8');
assert.match(cp6, /from '\.\/credits-data-v5\.js';/);
assert.match(cp6, /const targetSec = 78 \* \(\(CREDITS_COMPANIES\.length \+ extraCount\) \/ Math\.max\(1, CREDITS_COMPANIES\.length\)\);/);
assert.match(cp6, /window\.__julInCredits = true;/);
assert.match(cp6, /window\.__julInCredits = false;/);
assert.match(cp6, /unregisterCreditsAudio\(\)/);
assert.match(v412, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/, 'Telemetry gate must remain closed');

// 6. Export script discovers smastadsliv.png inside immutable assets/credits-v1/
const expSrc = fs.readFileSync(path.join(root, 'scripts/export-production.mjs'), 'utf8');
assert.match(expSrc, /adventure\/credits-data-/);
assert.match(expSrc, /assets\/credits-v1\//);

console.log(`PASS credits-smastadsliv (${w}x${h} trimmed PNG, 19 acknowledgements, targetSec=92.63s, family photo & audio preserved).`);
