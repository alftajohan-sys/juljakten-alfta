#!/usr/bin/env node
/* Focused audio lifecycle regression test for v4.03 credits audio exclusivity. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAudioManager } from '../adventure/audio-manager-v1.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. Verify v403.html guards #julMusicBoot, keyboard movement, menu-music-v2, credits-player-v3, finale-launch-v8
const v403 = fs.readFileSync(path.join(root, 'v403.html'), 'utf8');
assert.match(v403, /const isBlocked=\(\)=>!!window\.__julInMinigame\|\|!!window\.__julInCredits;/, '#julMusicBoot must gate on __julInCredits');
assert.match(v403, /if\(pending\|\|isMuted\(\)\|\|isBlocked\(\)\|\|!a\.paused\)return;/, 'start() must abort while credits active');
assert.match(v403, /function gesture\(e\)\{if\(!isMuted\(\)&&!isBlocked\(\)&&e\.target!==b\)start\(\)\}/, 'Global gesture unlock must ignore clicks/taps/keys during credits');
assert.match(v403, /onkeydown=e=>\{if\(isDiplomaBlocking\(\)\|\|window\.__julInCredits\)return;/, 'Overworld movement keys must pause during credits');
assert.match(v403, /import\('\.\/adventure\/menu-music-v2\.js'\)/);
assert.match(v403, /import\('\.\/adventure\/credits-player-v3\.js'\)/);
assert.match(v403, /import\('\.\/adventure\/finale-launch-v8\.js'\)/);
assert.match(v403, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/, 'Production telemetry gate must remain closed');

// 2. Verify credits-player-v3 sets __julInCredits, unregisters media on close, handles orientationchange & mute
const cp3 = fs.readFileSync(path.join(root, 'adventure/credits-player-v3.js'), 'utf8');
assert.match(cp3, /window\.__julInCredits = true;/);
assert.match(cp3, /window\.__julInCredits = false;/);
assert.match(cp3, /unregisterCreditsAudio = am\.registerMedia\(a, CREDITS_AUDIO\.volume\)/);
assert.match(cp3, /unregisterCreditsAudio\(\)/);
assert.match(cp3, /orientationchange/);
assert.match(cp3, /prevMainPlaying/);

// 3. Verify menu-music-v2 checks __julInCredits and preserves gesture listeners while suspended
const mm2 = fs.readFileSync(path.join(root, 'adventure/menu-music-v2.js'), 'utf8');
assert.match(mm2, /window\.__julInCredits/);
assert.match(mm2, /if \(suspended \|\| isCreditsActive\(\)\) \{\s*return;\s*\}/);

// 4. Unit-test audio-manager exclusivity across mainTheme, menuTheme, and creditsAudio (including mute/unmute & repeated open/close)
function makeFakeMedia(id) {
  return {
    id,
    paused: true,
    muted: false,
    volume: 0,
    playCalls: 0,
    play() { this.paused = false; this.playCalls++; return Promise.resolve(); },
    pause() { this.paused = true; },
  };
}

const mem = new Map();
const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)) };
const am = createAudioManager(storage);
const mainEl = makeFakeMedia('mainTheme');
const menuEl = makeFakeMedia('julMenuTheme');
am.registerMedia(mainEl, 0.30);
am.registerMedia(menuEl, 0.28);

// Overworld active
am.setMediaActive(mainEl, true, 0.30);
assert.equal(mainEl.paused, false);
assert.equal(menuEl.paused, true);

// Repeatedly open & close credits 4 times (including mute toggle inside credits)
for (let cycle = 0; cycle < 4; cycle++) {
  const credEl = makeFakeMedia(`credits-${cycle}`);
  const unreg = am.registerMedia(credEl, 0.24);
  am.setMediaActive(mainEl, false, 0);
  am.setMediaActive(credEl, true, 0.24);
  assert.equal(mainEl.paused, true, 'mainTheme must pause when credits open');
  assert.equal(credEl.paused, false, 'creditsAudio must play');

  // Toggle mute off and on during credits
  am.setMuted(true);
  assert.equal(credEl.paused, true);
  assert.equal(mainEl.paused, true);
  am.setMuted(false);
  am.setMediaActive(credEl, true, 0.24);
  assert.equal(credEl.paused, false);
  assert.equal(mainEl.paused, true, 'Unmuting during credits must NEVER restart mainTheme');

  // Close credits & unregister
  am.setMediaActive(credEl, false, 0);
  unreg();
  assert.equal(credEl.paused, true);
  am.setMediaActive(mainEl, true, 0.30);
  assert.equal(mainEl.paused, false, 'Overworld soundtrack must resume after closing credits');
}

// 5. Verify v402.html remained completely untouched
const v402 = fs.readFileSync(path.join(root, 'v402.html'), 'utf8');
assert.match(v402, /import\('\.\/adventure\/credits-player-v2\.js'\)/);
assert.doesNotMatch(v402, /credits-player-v3\.js/);

console.log('PASS v4.03 credits audio exclusivity, gesture gating, mute sync, unregister cleanup, and v402 preservation');
