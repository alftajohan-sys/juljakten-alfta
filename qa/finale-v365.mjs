import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { createCanvas, Path2D } = createRequire(import.meta.url)('@napi-rs/canvas');
import { html, load } from './release.mjs';

if (!html.includes('ham-cannon-v1.js')) {
 console.log('SKIP finale-v365.mjs (pre-v3.65 build)');
 process.exit(0);
}

const T = await import('../vendor/three-0.170.0/three.module.min.js');
const questMod = await load('quest-v');
const {
 MISSION_LIST, DAN_REVEAL_LINES, DAN_WAYPOINT,
 CHECKPOINT_DAN_WHITE_HOUSE, CHECKPOINT_DAN_WAITING, CHECKPOINT_CANNON_READY,
 createAdventureState
} = questMod;
const { FAMILY_HOUSE_LOC, createHamCannonModel } = await import('../adventure/ham-cannon-v1.js');
const { createTravelCinematic, createConstructionCinematic } = await import('../adventure/finale-cinematic-v1.js');

// Mock minimal document for procedural textures and cinematic overlay lifecycle checks
const mockNodes = new Map();
function makeMockEl(id = '') {
 const listeners = new Map();
 return {
  id, style: {}, hidden: true, textContent: '', innerHTML: '',
  append() {},
  addEventListener(k, fn) { listeners.set(k, fn); },
  removeEventListener(k, fn) { if (listeners.get(k) === fn) listeners.delete(k); },
  get listenerCount() { return listeners.size; },
  querySelector(sel) {
   if (!mockNodes.has(sel)) mockNodes.set(sel, makeMockEl(sel));
   return mockNodes.get(sel);
  }
 };
}
globalThis.document = {
 createElement(tag) {
  if (tag === 'canvas') return createCanvas(256, 128);
  return makeMockEl(tag);
 },
 getElementById() { return null; },
 body: { append() {} }
};

function makeStorage(initial = null) {
 const map = new Map();
 if (initial) map.set('juljakten.adventure.v1', JSON.stringify(initial));
 return {
  getItem: k => map.get(k) ?? null,
  setItem: (k, v) => map.set(k, v)
 };
}

// 1) Exact required Dan reveal dialogue
assert.deepEqual(DAN_REVEAL_LINES, [
 'En fryst julskinka, en blomkruka, lite julbelysning... Jajamän!',
 'Det här är ju precis vad vi behöver!',
 'Nu ska Nabban få smaka på julen!'
], 'Dan reveal dialogue lines mismatch');

// 2) Collision check for white house meeting spots (danWaitPos & playerSpot)
function chunk(start, end) {
 const a = html.indexOf(start), b = html.indexOf(end, a + start.length);
 if (a < 0 || b < 0) throw Error('Collision anchor missing: ' + start + ' / ' + end);
 return html.slice(a, b);
}
const [W, H, WEST, NORTH, SECRET_NORTH] = html.match(/W=(\d+),H=(\d+),WEST=(\d+),NORTH=(\d+),SECRET_NORTH=(\d+)/).slice(1).map(Number);
const riverHit = createCanvas(1, 1).getContext('2d');
const code = chunk('const river=new Path2D();', 't.save();t.lineJoin=')
 + chunk('function waterBlocked(', '// Bus turning loop')
 + chunk('const buildings=', 'const p={')
 + chunk('function schoolContains(', 'function rect(');
const { blocked } = new Function(
 'W', 'H', 'WEST', 'NORTH', 'SECRET_NORTH', 'Path2D', 'riverHit',
 'let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}' + code + ';danRescuedState=true;return {blocked}'
)(W, H, WEST, NORTH, SECRET_NORTH, Path2D, riverHit);

assert(!blocked(FAMILY_HOUSE_LOC.danWaitPos.x, FAMILY_HOUSE_LOC.danWaitPos.z), 'Dan wait position at white house is blocked');
assert(!blocked(FAMILY_HOUSE_LOC.playerSpot.x, FAMILY_HOUSE_LOC.playerSpot.z), 'Player spot at white house is blocked');
assert.deepEqual([DAN_WAYPOINT.x, DAN_WAYPOINT.z], [FAMILY_HOUSE_LOC.danWaitPos.x, FAMILY_HOUSE_LOC.danWaitPos.z], 'DAN_WAYPOINT out of sync with FAMILY_HOUSE_LOC');

// 3) Early rescue (<16 items) -> Dan at house waiting -> reload -> collect rest -> build -> cannon_ready
const sEarly = makeStorage();
const st1 = createAdventureState(sEarly);
assert(!st1.markDanAtHouse(), 'Cannot place Dan at house before rescue');
st1.earn('ekmans');
assert(st1.rescueDan());
assert.equal(st1.finaleCheckpoint, CHECKPOINT_DAN_WHITE_HOUSE);
assert(!st1.completeCannonBuild(), 'Cannot build cannon with fewer than 16 items');
assert(st1.markDanAtHouse());
assert(!st1.markDanAtHouse(), 'Duplicate markDanAtHouse must be no-op');
assert.equal(st1.finaleCheckpoint, CHECKPOINT_DAN_WAITING);

// Reload recovery mid-story
const st1Reload = createAdventureState(sEarly);
assert(st1Reload.danRescued && st1Reload.danAtHouse && !st1Reload.cannonBuilt);
assert.equal(st1Reload.finaleCheckpoint, CHECKPOINT_DAN_WAITING);
for (const m of MISSION_LIST) st1Reload.earn(m.id);
assert.equal(st1Reload.count, 16);
assert(st1Reload.completeCannonBuild());
assert(!st1Reload.completeCannonBuild(), 'Duplicate completeCannonBuild must be no-op');
assert.equal(st1Reload.finaleCheckpoint, CHECKPOINT_CANNON_READY);

const st1Final = createAdventureState(sEarly);
assert(st1Final.cannonBuilt && st1Final.danAtHouse && st1Final.count === 16);
assert.equal(st1Final.finaleCheckpoint, CHECKPOINT_CANNON_READY);

// 4) Legacy v3.64 save migration (danRescued=true, no danAtHouse/cannonBuilt)
const sLegacy = makeStorage({
 earned: MISSION_LIST.map(m => m.id),
 finalStage: 0,
 won: false,
 danRescued: true,
 danHeardHelp: true,
 finaleCheckpoint: CHECKPOINT_DAN_WHITE_HOUSE
});
const stLegacy = createAdventureState(sLegacy);
assert(stLegacy.danRescued && !stLegacy.danAtHouse && !stLegacy.cannonBuilt && stLegacy.ready);
assert(stLegacy.markDanAtHouse());
assert(stLegacy.completeCannonBuild());
assert.equal(stLegacy.finaleCheckpoint, CHECKPOINT_CANNON_READY);

// 5) Late rescue (all 16 items collected first, then rescue -> build)
const sLate = makeStorage();
const stLate = createAdventureState(sLate);
for (const m of MISSION_LIST) stLate.earn(m.id);
assert(stLate.rescueDan());
assert(stLate.completeCannonBuild());
assert(stLate.danAtHouse && stLate.cannonBuilt && stLate.count === 16);

// 6) Julskinkekanon 3000 3D model integrity & build stages
const cannon = createHamCannonModel(T);
const expectedParts = [
 'möbelben', 'gammalt-bildäck', 'blomsterkruka', 'innebandyklubba', 'elastisk-binda',
 'snöskyffel', 'pizzaspade', 'pizzakartonger', 'verktygslåda', 'kavel',
 'grilltång', 'måttband', 'ritblock', 'fryst-julskinka', 'julbelysning'
];
for (const name of expectedParts) {
 assert(cannon.root.getObjectByName(name), 'Missing cannon prop: ' + name);
}
cannon.setBuildProgress(0);
assert(!cannon.parts.gBase.visible && !cannon.parts.gBarrel.visible && !cannon.parts.gHam.visible && !cannon.parts.gLights.visible, 'Stage 0 should hide cannon');
cannon.setBuildProgress(0.5);
assert(cannon.parts.gBase.visible && cannon.parts.gBarrel.visible, 'Stage 0.5 should show base and barrel');
cannon.setBuildProgress(1);
assert(cannon.parts.gBase.visible && cannon.parts.gBarrel.visible && cannon.parts.gProps.visible && cannon.parts.gHam.visible && cannon.parts.gLights.visible, 'Stage 1 should show full cannon');
cannon.setLightsOn(1);
cannon.update(1200);

// 7) Cinematics start -> advance -> skip & complete -> camera/actor restore, onFinish exactly once
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-500, 500, 300, -300, -1000, 4000);
camera.position.set(100, 500, 600);
camera.lookAt(0, 0, 0);
const origPos = camera.position.clone();
const origLeft = camera.left;

const danRoot = new T.Group();
for (const n of ['Left leg', 'Right leg', 'Left arm', 'Right arm', 'Torso', 'Head']) {
 const g = new T.Group(); g.name = n; danRoot.add(g);
}
const avatar = new T.Group();
scene.add(danRoot, avatar, cannon.root);

// Travel cinematic full run
let travelCalls = 0;
const tc = createTravelCinematic(T, scene, camera, { dan: { root: danRoot }, avatar, onFinish: () => travelCalls++ });
assert(tc.start());
assert(tc.active);
for (let i = 0; i < 40; i++) tc.update(0.3, i * 300);
assert(!tc.active && travelCalls === 1, 'Travel cinematic must finish once');
assert.equal(danRoot.position.x, FAMILY_HOUSE_LOC.danWaitPos.x);
assert.equal(avatar.position.x, FAMILY_HOUSE_LOC.playerSpot.x);
assert(Math.abs(camera.position.x - origPos.x) < 1e-3 && camera.left === origLeft, 'Travel cinematic must restore camera');

// Travel cinematic skip
let travelSkipCalls = 0;
const tcSkip = createTravelCinematic(T, scene, camera, { dan: { root: danRoot }, avatar, onFinish: () => travelSkipCalls++ });
tcSkip.start();
tcSkip.update(1.5, 1500);
tcSkip.skip();
tcSkip.skip();
assert(!tcSkip.active && travelSkipCalls === 1, 'Travel skip must call onFinish exactly once');
assert(Math.abs(camera.position.x - origPos.x) < 1e-3, 'Travel skip must restore camera');

// Construction cinematic full run (29.5 s)
let buildCalls = 0;
const bc = createConstructionCinematic(T, scene, camera, { dan: { root: danRoot }, avatar, cannon, onFinish: () => buildCalls++ });
assert(bc.duration >= 25 && bc.duration <= 40, 'Construction cinematic must be 25-40s');
bc.start();
for (let i = 0; i < 70; i++) bc.update(0.5, i * 500);
assert(!bc.active && buildCalls === 1, 'Construction cinematic must finish once');
assert(cannon.parts.gLights.visible && cannon.parts.gHam.visible, 'Construction cinematic must leave full cannon visible');
assert(Math.abs(camera.position.x - origPos.x) < 1e-3 && camera.left === origLeft, 'Construction cinematic must restore camera');

// Construction cinematic skip
let buildSkipCalls = 0;
const bcSkip = createConstructionCinematic(T, scene, camera, { dan: { root: danRoot }, avatar, cannon, onFinish: () => buildSkipCalls++ });
bcSkip.start();
bcSkip.update(6, 6000);
bcSkip.skip();
bcSkip.skip();
assert(!bcSkip.active && buildSkipCalls === 1, 'Construction skip must call onFinish exactly once');
assert(cannon.parts.gLights.visible, 'Construction skip must snap cannon to complete');

console.log('PASS finale-v365: dialogues, white house clearance, early/late/legacy saves, 16-prop cannon model, travel & 29.5s build cinematics + skip cleanup.');
