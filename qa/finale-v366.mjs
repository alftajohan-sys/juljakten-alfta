import assert from 'node:assert/strict';
import { html, load } from './release.mjs';

if (!html.includes('finale-launch-v1.js')) {
 console.log('SKIP finale-v366.mjs (pre-v3.66 build)');
 process.exit(0);
}

const T = await import('../vendor/three-0.170.0/three.module.min.js');
const questMod = await load('quest-v');
const {
 MISSION_LIST, CHECKPOINT_CANNON_READY, CHECKPOINT_VICTORY, CHECKPOINT_DAN_WHITE_HOUSE,
 createAdventureState
} = questMod;
const { FAMILY_HOUSE_LOC } = await import('../adventure/ham-cannon-v1.js');
const {
 FINAL_SHOT_DIALOGUES, VICTORY_TEXT, applySunriseLighting, createFinalShotSequence
} = await import('../adventure/finale-launch-v1.js');

// Minimal DOM mock for overlay + victory screen verification in Node
const mockEls = new Map();
function makeMockEl(id = '') {
 const listeners = new Map();
 const classes = new Set();
 return {
  id, style: { setProperty() {} }, hidden: true, textContent: '', innerHTML: '',
  classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
  setAttribute() {}, focus() {}, append() {},
  addEventListener(k, fn) { listeners.set(k, fn); },
  removeEventListener(k, fn) { if (listeners.get(k) === fn) listeners.delete(k); },
  querySelector(sel) {
   if (!mockEls.has(id + ':' + sel)) mockEls.set(id + ':' + sel, makeMockEl(id + ':' + sel));
   return mockEls.get(id + ':' + sel);
  }
 };
}
globalThis.document = {
 createElement: tag => makeMockEl(tag),
 getElementById: id => mockEls.get(id) || null,
 body: { append(el) { if (el.id) mockEls.set(el.id, el); } }
};

function makeStorage(initial = null) {
 const map = new Map();
 if (initial) map.set('juljakten.adventure.v1', JSON.stringify(initial));
 return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
}

// 1) Exact required dialogues & victory text
assert.equal(FINAL_SHOT_DIALOGUES.prep, 'Nu gäller det! Vi har bara en julskinka!');
assert.deepEqual(FINAL_SHOT_DIALOGUES.saved, [
 'Det där gick ju som smort!',
 'Fast nästa år får vi nog köpa två julskinkor...'
]);
assert.equal(VICTORY_TEXT.heading, 'DU RÄDDADE JULEN!');
assert.equal(VICTORY_TEXT.line1, 'Tack vare dig kan Alfta äntligen fira jul igen.');
assert.equal(VICTORY_TEXT.line2, 'God jul önskar Juljakten i Alfta!');
assert.equal(VICTORY_TEXT.cta, 'Fortsätt utforska Alfta');

// 2) Final-shot state gating & persistence
const store = makeStorage({
 earned: MISSION_LIST.map(m => m.id),
 danRescued: true,
 danHeardHelp: true,
 danAtHouse: true,
 cannonBuilt: true,
 finalStage: 0,
 won: false,
 finaleCheckpoint: CHECKPOINT_CANNON_READY
});
const stReady = createAdventureState(store);
assert(stReady.cannonBuilt && !stReady.won && !stReady.snowCannonStopped);
assert.equal(stReady.finaleCheckpoint, CHECKPOINT_CANNON_READY);
assert(stReady.completeFinale());
assert(!stReady.completeFinale(), 'Duplicate completeFinale must be no-op');
assert(stReady.won && stReady.snowCannonStopped && stReady.count === 16);
assert.equal(stReady.finaleCheckpoint, CHECKPOINT_VICTORY);

// Reload recovery: victory & snow cannon shutdown persist without resetting
const stReload = createAdventureState(store);
assert(stReload.won && stReload.snowCannonStopped && stReload.cannonBuilt && stReload.danAtHouse && stReload.count === 16);
assert.equal(stReload.finaleCheckpoint, CHECKPOINT_VICTORY);

// Cannot complete finale before cannon is built
const stUnbuilt = createAdventureState(makeStorage({
 earned: MISSION_LIST.map(m => m.id),
 danRescued: true,
 danAtHouse: true,
 cannonBuilt: false,
 finaleCheckpoint: CHECKPOINT_DAN_WHITE_HOUSE
}));
assert(!stUnbuilt.completeFinale(), 'Cannot trigger finale without built cannon');

// Legacy v3.64 save still migrates cleanly
const stLegacy = createAdventureState(makeStorage({
 earned: MISSION_LIST.map(m => m.id),
 danRescued: true,
 danHeardHelp: true,
 finaleCheckpoint: CHECKPOINT_DAN_WHITE_HOUSE
}));
assert(stLegacy.danRescued && !stLegacy.cannonBuilt && !stLegacy.won);

// 3) Full cinematic lifecycle: prep (player-gated) -> launch -> saved -> flyover (15-25s) -> victory
const scene = new T.Scene(); scene.background = new T.Color('#dce7ed');
const camera = new T.OrthographicCamera(-500, 500, 300, -300, -1000, 4000);
camera.position.set(120, 500, 620); camera.lookAt(0, 0, 0);
const origPos = camera.position.clone();
const hemi = new T.HemisphereLight(0xffffff, 0x82929b, 1.65);
const sun = new T.DirectionalLight(0xffe6c6, 2.4);
const snowPoints = { visible: true };
const cannon = {
 root: new T.Group(),
 parts: { gHam: { visible: true } },
 setBuildProgress() {}, setLightsOn() {}, update() {}
};
const danRoot = new T.Group();
for (const n of ['Left arm', 'Right arm', 'Torso']) { const g = new T.Group(); g.name = n; danRoot.add(g); }
const avatar = new T.Group();
scene.add(hemi, sun, cannon.root, danRoot, avatar);

let victoryCalls = 0, exploreCalls = 0;
const seq = createFinalShotSequence(T, scene, camera, {
 dan: { root: danRoot }, avatar, cannon, sun, hemi, snowPoints,
 missions: MISSION_LIST,
 onVictory: () => victoryCalls++,
 onExplore: () => exploreCalls++
});
assert(seq.flyoverDuration >= 15 && seq.flyoverDuration <= 25, 'Flyover duration must be 15-25s');
assert(!seq.fire(), 'Cannot fire before prep');
assert(seq.startPrep());
assert.equal(seq.phase, 'prep');
seq.skip(); // Skip is disabled during prep (player must press SKJUT!)
assert.equal(seq.phase, 'prep', 'Player must initiate the final shot');
assert(seq.fire());
assert.equal(seq.phase, 'launch');
// Advance through launch cinematic (14.2s)
for (let i = 0; i < 32; i++) seq.update(0.5, i * 500);
assert.equal(seq.phase, 'saved');
assert.equal(snowPoints.visible, false, 'Excessive snow must stop after cannon shuts down');
seq.update(2.0, 20000);
assert(sun.intensity > 2.4, 'Lighting must warm toward winter sunrise');
// Advance from saved -> flyover via skip
seq.skip();
assert.equal(seq.phase, 'flyover');
// Run through flyover (20.5s)
for (let i = 0; i < 45; i++) seq.update(0.5, 30000 + i * 500);
assert.equal(seq.phase, 'victory');
assert.equal(victoryCalls, 1, 'onVictory must fire exactly once');
assert(cannon.parts.gHam.visible && cannon.root.visible, 'Display cannon stays visible after victory');
assert(Math.abs(camera.position.x - origPos.x) < 1e-3, 'Camera must restore on victory');
assert.equal(danRoot.position.x, FAMILY_HOUSE_LOC.danWaitPos.x);

// 4) Skipping at every phase lands cleanly at Victory exactly once
const store2 = makeStorage();
let vicSkip = 0;
const seqSkip = createFinalShotSequence(T, scene, camera, {
 dan: { root: danRoot }, avatar, cannon, sun, hemi, snowPoints,
 missions: MISSION_LIST,
 onVictory: () => vicSkip++
});
seqSkip.startPrep();
seqSkip.fire();
seqSkip.skip(); assert.equal(seqSkip.phase, 'saved');
seqSkip.skip(); assert.equal(seqSkip.phase, 'flyover');
seqSkip.skip(); assert.equal(seqSkip.phase, 'victory');
seqSkip.skip();
assert.equal(vicSkip, 1, 'Skipping must call onVictory exactly once');

// Sunrise helper sanity check
applySunriseLighting(scene, sun, hemi, 1);
assert(scene.background.r > scene.background.b, 'Sunrise background must be warm golden');

console.log('PASS finale-v366: exact dialogues & victory copy, player-gated final shot, launch/saved/20.5s flyover, skip recovery, sunrise lighting, and victory persistence.');
