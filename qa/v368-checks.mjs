import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { createCanvas, Path2D } = createRequire(import.meta.url)('@napi-rs/canvas');
import { html, load } from './release.mjs';

if (!html.includes('finale-launch-v2.js')) {
 console.log('SKIP v368-checks.mjs (pre-v3.68 build)');
 process.exit(0);
}

const T = await import('../vendor/three-0.170.0/three.module.min.js');
const { createDanModel } = await import('../adventure/dan-rescue-v2.js');
const { FAMILY_HOUSE_LOC, createHamCannonModel } = await import('../adventure/ham-cannon-v2.js');
const { TRAVEL_SHOTS, createConstructionCinematic } = await import('../adventure/finale-cinematic-v2.js');
const { createNabban3DScene, createFinalShotSequence } = await import('../adventure/finale-launch-v2.js');
const { MISSION_LIST } = await load('quest-v');

// Mock minimal DOM for canvas textures + hidden attribute check
const mockEls = new Map();
function makeMockEl(id = '') {
 const listeners = new Map(), classes = new Set();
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
 createElement: tag => tag === 'canvas' ? createCanvas(256, 128) : makeMockEl(tag),
 getElementById: id => mockEls.get(id) || null,
 body: { append(el) { if (el.id) mockEls.set(el.id, el); } }
};

// 1) Root-cause regression check: CSS MUST enforce [hidden]{display:none!important} & NO static cannon photo overlay
const launchSrc = await import('node:fs').then(fs => fs.readFileSync(new URL('../adventure/finale-launch-v2.js', import.meta.url), 'utf8'));
assert(launchSrc.includes('#julVictoryCine[hidden],#julVictoryCine [hidden]{display:none!important}'), 'v3.68 must enforce [hidden] CSS rule');
assert(!launchSrc.includes('vc-card'), 'Static photographic Nabban overlay must be removed');
assert(!/ASSETS\s*=\s*\{[^}]*cannon|src=["'][^"']*cannon\.webp/s.test(launchSrc), 'Must use 3D Nabban vignette instead of static cannon.webp');

// 2) Walking cinematic route: Rescue -> Hemköp -> Interflora -> white house (NO ICA!), 0 blocked samples
assert.deepEqual(TRAVEL_SHOTS.map(s => s.landmark), ['rescue', 'hemkop', 'interflora', 'familyhouse']);
assert(!TRAVEL_SHOTS.some(s => /ica/i.test(s.caption)), 'Travel cinematic must not pass ICA');
function chunk(start, end) { const a = html.indexOf(start), b = html.indexOf(end, a + start.length); return html.slice(a, b); }
const [W, H, WEST, NORTH, SECRET_NORTH] = html.match(/W=(\d+),H=(\d+),WEST=(\d+),NORTH=(\d+),SECRET_NORTH=(\d+)/).slice(1).map(Number);
const riverHit = createCanvas(1, 1).getContext('2d');
const code = chunk('const river=new Path2D();', 't.save();t.lineJoin=') + chunk('function waterBlocked(', '// Bus turning loop') + chunk('const buildings=', 'const p={') + chunk('function schoolContains(', 'function rect(');
const { blocked } = new Function('W', 'H', 'WEST', 'NORTH', 'SECRET_NORTH', 'Path2D', 'riverHit', 'let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}' + code + ';danRescuedState=true;return {blocked}')(W, H, WEST, NORTH, SECRET_NORTH, Path2D, riverHit);
for (const s of TRAVEL_SHOTS) {
 for (let i = 0; i <= 20; i++) {
  const t = i / 20;
  assert(!blocked(s.danA[0] + (s.danB[0] - s.danA[0]) * t, s.danA[1] + (s.danB[1] - s.danA[1]) * t), `Dan blocked in shot ${s.landmark}`);
  assert(!blocked(s.plrA[0] + (s.plrB[0] - s.plrA[0]) * t, s.plrA[1] + (s.plrB[1] - s.plrA[1]) * t), `Player blocked in shot ${s.landmark}`);
 }
}

// 3) Cannon points SOUTH (+Z) toward Nabban + true hollow flowerpot muzzle
const cannon = createHamCannonModel(T);
cannon.root.position.set(FAMILY_HOUSE_LOC.roofPos.x, FAMILY_HOUSE_LOC.roofPos.y, FAMILY_HOUSE_LOC.roofPos.z);
const dir = cannon.getMuzzleWorldDir();
assert(dir.z > 0.45 && dir.y > 0.65, `Cannon barrel must point SOUTH (+Z) and upward toward Nabban, got (${dir.x.toFixed(2)}, ${dir.y.toFixed(2)}, ${dir.z.toFixed(2)})`);
const pot = cannon.root.getObjectByName('blomsterkruka');
assert(pot?.geometry?.parameters?.openEnded === true, 'Flowerpot outer wall must be openEnded (hollow interior)');

// 4) Rooftop character placement during construction, prep & celebration
const scene = new T.Scene(); scene.background = new T.Color('#dce7ed');
const camera = new T.OrthographicCamera(-500, 500, 300, -300, -1000, 4000);
const dan = createDanModel(T);
const avatar = new T.Group();
const hemi = new T.HemisphereLight(0xffffff, 0x82929b, 1.65);
const sun = new T.DirectionalLight(0xffe6c6, 2.4);
const snowPoints = { visible: true };
scene.add(hemi, sun, dan.root, avatar, cannon.root);

const bc = createConstructionCinematic(T, scene, camera, { dan, avatar, cannon });
bc.start();
for (let i = 0; i < 30; i++) bc.update(0.4, i * 400); // mid-construction (~12s)
assert(Math.abs(dan.root.position.y - FAMILY_HOUSE_LOC.danRoofPos.y) < 0.5, 'Dan must stand on the roof during construction');
assert(Math.abs(avatar.position.y - FAMILY_HOUSE_LOC.playerRoofPos.y) < 0.5, 'Player must stand on the roof during construction');
bc.skip();
assert(Math.abs(dan.root.position.y - FAMILY_HOUSE_LOC.danRoofPos.y) < 0.5, 'Dan stays on roof after build finishes');

// 5) 3D Nabban yellow & blue snow cannon scene + uninterrupted SKJUT! -> Victory progression
const nab = createNabban3DScene(T);
assert(nab.root.getObjectByName('nabban-snow-cannon'), '3D Nabban snow cannon missing');
let vicCount = 0;
const fs = createFinalShotSequence(T, scene, camera, { dan, avatar, cannon, sun, hemi, snowPoints, missions: MISSION_LIST, onVictory: () => vicCount++ });
assert(fs.startPrep());
assert(Math.abs(dan.root.position.y - FAMILY_HOUSE_LOC.danRoofPos.y) < 0.5, 'Dan must stand on roof during SKJUT! prep');
assert(fs.fire());
for (let i = 0; i < 36; i++) fs.update(0.5, i * 500);
assert.equal(fs.phase, 'saved');
assert(dan.root.position.y >= FAMILY_HOUSE_LOC.danRoofPos.y - 0.1, 'Dan must celebrate on roof');
fs.skip();
for (let i = 0; i < 45; i++) fs.update(0.5, 30000 + i * 500);
assert.equal(fs.phase, 'victory');
assert.equal(vicCount, 1);

console.log('PASS v368-checks: [hidden] fix, Hemköp→Interflora route, SOUTH hollow cannon, rooftop Dan/player, 3D Nabban scene, full SKJUT!→victory.');
