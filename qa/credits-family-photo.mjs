#!/usr/bin/env node
/* Focused regression test for v4.11 Act 3 approved family photograph integration. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v3 from '../adventure/credits-data-v3.js';
import * as v4 from '../adventure/credits-data-v4.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. v411.html differs from v410.html ONLY by importing credits-player-v5.js
const v410 = fs.readFileSync(path.join(root, 'v410.html'), 'utf8');
const v411 = fs.readFileSync(path.join(root, 'v411.html'), 'utf8');
assert.equal(
 v411,
 v410.replace('./adventure/credits-player-v4.js', './adventure/credits-player-v5.js'),
 'v411.html must differ from v410.html ONLY by credits-player-v5.js import'
);
assert.ok(fs.existsSync(path.join(root, 'adventure/credits-data-v3.js')), 'credits-data-v3.js must stay preserved');
assert.ok(fs.existsSync(path.join(root, 'adventure/credits-player-v4.js')), 'credits-player-v4.js must stay preserved');

// 2. Real approved photograph exists, is valid uncropped 3:2 PNG, and matches config
const photoPath = path.join(root, 'assets/credits-v1/family-photo.png');
assert.ok(fs.existsSync(photoPath), 'assets/credits-v1/family-photo.png must exist');
const buf = fs.readFileSync(photoPath);
assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Must be a valid PNG');
const w = buf.readUInt32BE(16);
const h = buf.readUInt32BE(20);
assert.equal(w, 1536);
assert.equal(h, 1024);

// 3. Placeholder completely disabled & exact caption preserved
assert.equal(v4.CREDITS_FAMILY_PHOTO.src, './assets/credits-v1/family-photo.png');
assert.equal(v4.CREDITS_FAMILY_PHOTO.isPlaceholder, false);
assert.equal(v4.CREDITS_FAMILY_PHOTO.placeholderNote, '');
assert.ok(!/platshållare|placeholder/i.test(v4.CREDITS_FAMILY_PHOTO.alt), 'alt must not mention placeholder');
assert.deepEqual(v4.CREDITS_FAMILY_PHOTO.captionLines, [
 'God jul och gott nytt år!',
 'Med kärlek, från vår familj till er.',
 'Familjen Åslund',
]);

// 4. All 18 organization acknowledgements (16 companies + 2 specialThanks), text, and audio preserved verbatim
assert.equal(v4.CREDITS_COMPANIES.length, 16);
const specialSec = v4.CREDITS_EXTRA_SECTIONS.find(s => s.id === 'specialThanks');
assert.ok(specialSec && specialSec.items.length === 2, 'specialThanks must contain 2 entries');
assert.deepEqual(v4.CREDITS_COMPANIES, v3.CREDITS_COMPANIES);
assert.deepEqual(v4.CREDITS_EXTRA_SECTIONS, v3.CREDITS_EXTRA_SECTIONS);
assert.deepEqual(v4.CREDITS_AUDIO, v3.CREDITS_AUDIO);
assert.deepEqual(v4.CREDITS_TITLE, v3.CREDITS_TITLE);
assert.equal(v4.CREDITS_MESSAGE_HEADING, v3.CREDITS_MESSAGE_HEADING);
assert.deepEqual(v4.CREDITS_MESSAGE_GROUPS, v3.CREDITS_MESSAGE_GROUPS);

// 5. Player v5 imports v4, omits placeholder notice markup, preserves audio exclusivity & orientation handling
const cp5 = fs.readFileSync(path.join(root, 'adventure/credits-player-v5.js'), 'utf8');
assert.match(cp5, /from '\.\/credits-data-v4\.js';/);
assert.ok(!cp5.includes('jc-ph-note'), 'Player v5 must remove placeholder notice styling/markup');
assert.match(cp5, /window\.__julInCredits = true;/);
assert.match(cp5, /window\.__julInCredits = false;/);
assert.match(cp5, /orientationchange/);
assert.match(cp5, /object-fit:contain/);
assert.match(cp5, /unregisterCreditsAudio\(\)/);

// 6. Export script discovers credits-data-v4.js photo asset & classifies assets/credits-v1/ immutable
const expSrc = fs.readFileSync(path.join(root, 'scripts/export-production.mjs'), 'utf8');
assert.match(expSrc, /adventure\/credits-data-/);
assert.match(expSrc, /assets\/credits-v1\//);
assert.match(v411, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/, 'Telemetry gate must remain closed');

console.log(`PASS credits-family-photo (${w}x${h} PNG, isPlaceholder=false, 18 orgs intact, caption exact, v410 untouched).`);
