#!/usr/bin/env node
/* Focused regression test for v4.04 "Särskilt tack" (Restaurang Maxim & Projektbanken). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v2 from '../adventure/credits-data-v2.js';
import * as v3 from '../adventure/credits-data-v3.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. All 16 participating companies, audio, title, message & family photo placeholder remain identical
assert.equal(v3.CREDITS_COMPANIES.length, 16, 'Mission/company count must remain 16');
assert.deepEqual(v3.CREDITS_COMPANIES, v2.CREDITS_COMPANIES);
assert.deepEqual(v3.CREDITS_AUDIO, v2.CREDITS_AUDIO);
assert.deepEqual(v3.CREDITS_TITLE, v2.CREDITS_TITLE);
assert.equal(v3.CREDITS_MESSAGE_HEADING, v2.CREDITS_MESSAGE_HEADING);
assert.deepEqual(v3.CREDITS_MESSAGE_GROUPS, v2.CREDITS_MESSAGE_GROUPS);
assert.deepEqual(v3.CREDITS_FAMILY_PHOTO, v2.CREDITS_FAMILY_PHOTO);

// 2. prizeSponsors stays EMPTY (neither organization is implied to be a confirmed prize sponsor)
const prizeSec = v3.CREDITS_EXTRA_SECTIONS.find((s) => s.id === 'prizeSponsors');
assert.ok(prizeSec && Array.isArray(prizeSec.items) && prizeSec.items.length === 0, 'prizeSponsors must remain empty');

// 3. Dedicated "Särskilt tack" section contains exact Restaurang Maxim & Projektbanken entries
const stSec = v3.CREDITS_EXTRA_SECTIONS.find((s) => s.id === 'specialThanks');
assert.ok(stSec, 'specialThanks section must exist');
assert.equal(stSec.heading, 'Särskilt tack');
assert.equal(stSec.items.length, 2);

const [maxim, pb] = stSec.items;
assert.equal(maxim.id, 'maxim');
assert.equal(maxim.name, 'Restaurang Maxim');
assert.equal(maxim.logo, './assets/credits-v1/logos/maxim.png');
assert.equal(maxim.logoPlate, 'none', 'Maxim golden lettering must render directly on dark background');
assert.equal(
  maxim.thanks,
  'Tack för er omtanke och generositet. Genom att bjuda familjer som har det svårt på pizza visar ni vad gemenskap och medmänsklighet verkligen betyder. Era fina insatser gör skillnad i vårt Alfta.'
);
assert.ok(fs.existsSync(path.join(root, 'assets/credits-v1/logos/maxim.png')));

assert.equal(pb.id, 'projektbanken');
assert.equal(pb.name, 'Projektbanken');
assert.equal(pb.logo, './assets/credits-v1/logos/projektbanken.svg');
assert.equal(pb.logoPlate, 'light', 'Projektbanken emblem must use light plate for clean contrast');
assert.equal(
  pb.thanks,
  'Ett varmt tack för ert engagemang, ert stöd och all praktisk hjälp med Juljakten. Genom att ställa upp och hjälpa till gör ni det möjligt att förverkliga något fint för barnen och hela vår bygd.'
);
assert.ok(fs.existsSync(path.join(root, 'assets/credits-v1/logos/projektbanken.svg')));

// 4. Verify reading-pace scaling & audio exclusivity preservation in credits-player-v4.js
const cp4 = fs.readFileSync(path.join(root, 'adventure/credits-player-v4.js'), 'utf8');
assert.match(cp4, /from '\.\/credits-data-v3\.js'/);
assert.match(cp4, /window\.__julInCredits = true;/);
assert.match(cp4, /unregisterCreditsAudio\(\)/);
assert.match(cp4, /extraCount = CREDITS_EXTRA_SECTIONS\.reduce/);

// 5. Verify v404.html wiring & v403.html untouched
const v404 = fs.readFileSync(path.join(root, 'v404.html'), 'utf8');
assert.match(v404, /import\('\.\/adventure\/credits-player-v4\.js'\)/);
assert.match(v404, /import\('\.\/adventure\/finale-launch-v9\.js'\)/);
assert.match(v404, /import\('\.\/adventure\/menu-music-v2\.js'\)/);
assert.match(v404, /window\.__julInCredits/);
assert.match(v404, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/);

const v403 = fs.readFileSync(path.join(root, 'v403.html'), 'utf8');
assert.match(v403, /credits-player-v3\.js/);
assert.doesNotMatch(v403, /credits-player-v4\.js/);

console.log('PASS v4.04 Särskilt tack (Restaurang Maxim & Projektbanken), 16 companies intact, empty prizeSponsors, scaled reading pace, and v4.03 audio exclusivity preserved');
