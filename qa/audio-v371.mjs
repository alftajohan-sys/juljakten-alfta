import assert from 'node:assert/strict';
import fs from 'node:fs';
import { html } from './release.mjs';

if (!html.includes('audio-manager-v1.js')) {
 console.log('SKIP audio-v371.mjs (pre-v3.71 build)');
 process.exit(0);
}

const { createAudioManager } = await import('../adventure/audio-manager-v1.js');

function makeStorage(initial = null) {
 const map = new Map();
 if (initial) map.set('juljakten.sound.muted.v1', initial);
 return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) };
}
function makeFakeMedia(name) {
 return {
  name, muted: false, volume: 0.3, paused: true, playCalls: 0, pauseCalls: 0,
  play() { this.paused = false; this.playCalls++; return Promise.resolve(); },
  pause() { this.paused = true; this.pauseCalls++; }
 };
}

// 1) Mute persistence across simulated reloads
const st = makeStorage();
const am1 = createAudioManager(st);
assert.equal(am1.isMuted(), false);
am1.setMuted(true);
assert.equal(am1.isMuted(), true);
const amReloaded = createAudioManager(st);
assert.equal(amReloaded.isMuted(), true, 'Mute state must persist across reload');

// 2) Single active media track (zero overlapping music!) & mute enforcement
const main = makeFakeMedia('main');
const mini = makeFakeMedia('mini');
am1.setMuted(false);
am1.registerMedia(main, 0.30);
am1.registerMedia(mini, 0.25);
am1.setMediaActive(main, true, 0.30);
assert(!main.paused && mini.paused, 'Main track active, mini paused');
am1.setMediaActive(mini, true, 0.25);
assert(main.paused && !mini.paused, 'Activating mini track must pause main track (no overlap)');
am1.setMuted(true);
assert(main.paused && mini.paused && main.muted && mini.muted, 'Mute must pause & mute all registered media');
am1.setMediaActive(main, true, 0.30);
assert(main.paused, 'Activating media while muted must not bypass mute');

// 3) Registered Web Audio GainNode gating
const fakeGain = { gain: { value: 0.27 } };
am1.registerGain(fakeGain, 0.27);
assert.equal(fakeGain.gain.value, 0, 'Registered gain must start at 0 while muted');
am1.setMuted(false);
assert.equal(fakeGain.gain.value, 0.27, 'Registered gain must restore base volume when unmuted');

// 4) Unmuting does not start multiple overlapping tracks
am1.setMuted(true);
am1.setMediaActive(main, true, 0.30);
am1.setMuted(false);
assert.equal(mini.paused, true, 'Only the active track may be unmuted (no overlap)');

// 5) Versioned modules include audio hooks & mute guards
const pizzaSrc = fs.readFileSync(new URL('../minigames/pizza-cooking-v12-quest.js', import.meta.url), 'utf8');
for (const k of ['sfx.dip', 'sfx.sauce', 'sfx.topping', 'sfx.ovenIn', 'sfx.ovenDing', 'sfx.boxFold', 'sfx.handover', 'sfx.win', '__stopPizzaMusic?.()']) {
 assert(pizzaSrc.includes(k), `pizza-cooking-v12-quest.js missing audio hook: ${k}`);
}
const schoolSrc = fs.readFileSync(new URL('../minigames/school-run-v13-cutscene.js', import.meta.url), 'utf8');
for (const k of ['sfx.lane', 'sfx.jump', 'sfx.land', 'sfx.slide', 'sfx.hit', 'sfx.win', 'startMusic()', 'stopMusic()']) {
 assert(schoolSrc.includes(k), `school-run-v13-cutscene.js missing audio hook: ${k}`);
}
for (const [file, guard] of [
 ['../intro-v1/intro-v4.js', 'window.__julAudio?.isMuted?.()'],
 ['../intro-v2/intro-v5.js', 'window.__julAudio?.isMuted?.()'],
 ['../adventure/dan-rescue-v5.js', 'window.__julAudio?.isMuted?.()'],
 ['../adventure/finale-cinematic-v4.js', 'window.__julAudio?.isMuted?.()'],
 ['../adventure/finale-launch-v4.js', 'window.__julAudio?.isMuted?.()']
]) {
 assert(fs.readFileSync(new URL(file, import.meta.url), 'utf8').includes(guard), `${file} missing global mute guard`);
}

// 6) Active build wires every v3.71+ audio module cleanly (allows newer versioned modules)
assert(html.includes('audio-manager-v1.js'), 'Missing audio reference: audio-manager-v1.js');
assert(/dan-rescue-v[5-9]\.js/.test(html), 'Missing versioned Dan rescue audio module');
assert(/finale-cinematic-v[4-9]\.js/.test(html), 'Missing versioned finale cinematic audio module');
assert(/finale-launch-v[4-9]\.js/.test(html), 'Missing versioned finale launch audio module');
assert(/intro-v[45]\.js/.test(html), 'Missing versioned Intro audio module');
assert(/pizza-cooking-v\d+-quest\.js/.test(html), 'Missing versioned Pizza audio module');
assert(/school-run-v\d+-cutscene\.js/.test(html), 'Missing versioned School audio module');

console.log('PASS audio-v371: mute persistence, zero overlapping tracks, gain gating, pizza/school audio + cleanup, intro/rescue/finale mute guards.');
