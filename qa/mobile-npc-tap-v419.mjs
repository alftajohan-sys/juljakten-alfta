#!/usr/bin/env node
/* Comprehensive QA suite for Juljakten v4.19 — Mobile NPC tap interaction & prompt usability. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { MISSION_LIST } from '../adventure/quest-v18.js';
import { createAmbientWorld } from '../adventure/ambient-world-v4.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const v418 = fs.readFileSync(path.join(root, 'v418.html'), 'utf8');
const v419 = fs.readFileSync(path.join(root, 'v419.html'), 'utf8');
const aw3 = fs.readFileSync(path.join(root, 'adventure/ambient-world-v3.js'), 'utf8');
const aw4 = fs.readFileSync(path.join(root, 'adventure/ambient-world-v4.js'), 'utf8');

// 1. Preserve immutable historical builds & ambient-world-v3.js
assert.ok(fs.existsSync(path.join(root, 'v417.html')));
assert.ok(fs.existsSync(path.join(root, 'v418.html')));
assert.ok(!v418.includes('ambient-world-v4.js'), 'v418.html must remain untouched');
assert.ok(!aw3.includes('Raycaster'), 'ambient-world-v3.js must remain untouched');

// 2. Verify v419.html wiring & v4.17 entrance priority preservation
assert.ok(v419.includes('./adventure/ambient-world-v4.js'), 'v419.html must import ambient-world-v4.js');
assert.ok(v419.includes('domElement:renderer.domElement'), 'v419.html must pass renderer.domElement');
assert.ok(v419.includes('getOccluderObjects:()=>buildingGroups'), 'v419.html must pass buildingGroups for occlusion checks');
assert.ok(v419.includes('hasEntrancePriority:hasActiveEntrancePrompt'), 'v419.html must preserve v4.17 entrance priority');
assert.ok(v419.includes('function hasActiveEntrancePrompt()'), 'v419.html must keep hasActiveEntrancePrompt()');
assert.ok(v419.includes('entrancePrompts.find(a=>a.id===w.id&&a.near()))||entrancePrompts.find(a=>a.near())'), 'v419.html must preserve capture-phase E priority');

const expectedIds = [...MISSION_LIST.map(m => m.id), 'projektbanken'];
for (const id of expectedIds) {
 assert.ok(v419.includes(`'${id}')`), `Entrance '${id}' must remain registered in v419.html`);
}
assert.equal([...v419.matchAll(/makeEntrancePrompt\("/g)].length, 17, 'Expected 17 makeEntrancePrompt calls');

// 3. Verify pedestrian defs, vehicle defs, routes, models, and dialogue are byte-identical to v3
const defStart = 'export const AMBIENT_PEDESTRIAN_DEFS';
const createStart = 'function createAmbientWorld';
assert.equal(
 aw4.slice(aw4.indexOf(defStart), aw4.indexOf(createStart)),
 aw3.slice(aw3.indexOf(defStart), aw3.indexOf(createStart)),
 'Pedestrian/vehicle defs, pickSuggestedMission, and buildRouteSampler must be byte-identical to v3'
);
assert.equal(
 aw4.slice(aw4.indexOf('function buildIngemar'), aw4.indexOf('/* ---------- Instantiate Pedestrians ---------- */')),
 aw3.slice(aw3.indexOf('function buildIngemar'), aw3.indexOf('/* ---------- Instantiate Pedestrians ---------- */')),
 'Pedestrian and vehicle 3D builders must be byte-identical to v3'
);

// 4. Verify zero per-frame raycasting in update()
const updateBody = aw4.slice(aw4.indexOf('function update('), aw4.indexOf('const api = {'));
assert.ok(!updateBody.includes('raycaster'), 'update() must NEVER perform per-frame raycasting');
assert.ok(!updateBody.includes('intersectObjects'), 'update() must NEVER call intersectObjects per frame');

// 5. Real Three.js runtime simulation (desktop + mobile portrait/landscape)
function makeEmitter() {
 const map = new Map();
 return {
  addEventListener(type, fn) {
   if (!map.has(type)) map.set(type, []);
   map.get(type).push(fn);
  },
  removeEventListener(type, fn) {
   const arr = map.get(type);
   if (!arr) return;
   const idx = arr.indexOf(fn);
   if (idx >= 0) arr.splice(idx, 1);
  },
  dispatch(type, evt = {}) {
   const arr = [...(map.get(type) || [])];
   for (const fn of arr) fn(evt);
  },
  listenerCount(type) {
   return (map.get(type) || []).length;
  }
 };
}

function makeEl(extra = {}) {
 const em = makeEmitter();
 const classes = new Set();
 const attrs = new Map();
 return {
  style: {},
  hidden: false,
  textContent: '',
  innerHTML: '',
  classList: {
   add: c => classes.add(c),
   remove: c => classes.delete(c),
   toggle: (c, force) => {
    const on = force !== undefined ? !!force : !classes.has(c);
    if (on) classes.add(c); else classes.delete(c);
    return on;
   },
   contains: c => classes.has(c)
  },
  setAttribute: (k, v) => attrs.set(k, String(v)),
  getAttribute: k => attrs.get(k) ?? null,
  remove() {},
  ...em,
  ...extra
 };
}

function runScenario({ mobile, ww, hh }) {
 const prevWindow = globalThis.window;
 const prevDocument = globalThis.document;
 const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
 const prevPerf = globalThis.performance;

 const promptTextEl = makeEl();
 const promptBtn = makeEl();
 const overlay = makeEl();
 const badgeEl = makeEl();
 const quoteEl = makeEl();
 const guideBtn = makeEl();
 const closeBtn = makeEl();
 const xBtn = makeEl();
 const joyEl = makeEl();
 const ui = makeEl({
  querySelector(sel) {
   if (sel === '.aw-prompt') return promptBtn;
   if (sel === '.aw-prompt .aw-t') return promptTextEl;
   if (sel === '.aw-overlay') return overlay;
   if (sel === '.aw-badge') return badgeEl;
   if (sel === '.aw-quote') return quoteEl;
   if (sel === '.aw-guide') return guideBtn;
   if (sel === '.aw-close') return closeBtn;
   if (sel === '.aw-x') return xBtn;
   return null;
  }
 });

 const canvas = makeEl({
  getBoundingClientRect: () => ({ left: 0, top: 0, width: ww, height: hh })
 });

 let nowMs = 1000;
 const winEm = makeEmitter();
 const win = {
  innerWidth: ww,
  innerHeight: hh,
  __julFullscreen: { isLikelyMobile: () => mobile },
  matchMedia: q => ({
   matches: q.includes('coarse') ? mobile : !mobile
  }),
  addEventListener: winEm.addEventListener,
  removeEventListener: winEm.removeEventListener,
  dispatch: winEm.dispatch
 };
 const doc = {
  body: { dataset: {}, appendChild() {} },
  createElement: () => ui,
  getElementById: id => (id === 'joy' ? joyEl : null),
  querySelector: sel => (sel === 'canvas' ? canvas : null)
 };
 globalThis.window = win;
 globalThis.document = doc;
 Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: {
   userAgent: mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile' : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
   platform: mobile ? 'iPhone' : 'Win32',
   maxTouchPoints: mobile ? 5 : 0
  }
 });
 globalThis.performance = { now: () => nowMs };

 try {
  const scene = new THREE.Scene();
  const span = hh / (ww < 600 ? 1.19 : 1.40);
  const camera = new THREE.OrthographicCamera(-span * ww / hh / 2, span * ww / hh / 2, span / 2, -span / 2, 1, 6000);
  let player = { x: 535, z: 595 };
  let entrancePriority = false;
  let dialogueEvents = [];
  const occluders = [];

  const aw = createAmbientWorld(THREE, scene, {
   quest: { state: { ready: false, has: () => false }, target: () => null, setWaypoint() {} },
   missions: MISSION_LIST,
   camera,
   domElement: canvas,
   getOccluderObjects: () => occluders,
   hasEntrancePriority: () => entrancePriority,
   getPlayer: () => player,
   onDialogueChange: open => dialogueEvents.push(open)
  });

  // Check desktop vs mobile prompt mode
  assert.equal(ui.classList.contains('aw-mobile'), mobile, `aw-mobile mismatch for mobile=${mobile}`);
  assert.equal(promptTextEl.textContent, mobile ? 'Tryck för att prata' : 'Prata');

  const aimCam = (cx, cz) => {
   camera.position.set(cx + 125, 600, cz + Math.sqrt(Math.pow(600 / Math.tan(40 * Math.PI / 180), 2) - 125 * 125));
   camera.lookAt(cx, 0, cz);
   camera.updateMatrixWorld();
   camera.updateProjectionMatrix();
  };

  const projectWorld = (x, y, z) => {
   const v = new THREE.Vector3(x, y, z).project(camera);
   return { x: (v.x * 0.5 + 0.5) * ww, y: (0.5 - v.y * 0.5) * hh };
  };

  const tap = (x, y, { id = 1, type = 'touch', moveX = 0, moveY = 0, duration = 60, cancel = false } = {}) => {
   let prevented = false;
   const mk = (cx, cy, pid = id) => ({
    pointerId: pid, pointerType: type, clientX: cx, clientY: cy,
    preventDefault() { prevented = true; },
    stopPropagation() {}
   });
   canvas.dispatch('pointerdown', mk(x, y));
   if (moveX || moveY) canvas.dispatch('pointermove', mk(x + moveX, y + moveY));
   nowMs += duration;
   if (cancel) canvas.dispatch('pointercancel', mk(x + moveX, y + moveY));
   else canvas.dispatch('pointerup', mk(x + moveX, y + moveY));
   return prevented;
  };

  // Position player near Ingemar (first pedestrian)
  const ingemar = aw.api.getPedestrians()[0];
  player = { x: ingemar.x, z: ingemar.z + 32 };
  aimCam(player.x, player.z);
  aw.update(0.016, 1000, ww, hh, false);

  // Test tapping real world positions of head, torso/body, left & right (waving!) arms, and legs
  const ingemarObj = scene.getObjectByName(ingemar.name);
  ingemarObj.updateMatrixWorld(true);
  const armWorldPos = new THREE.Vector3();
  const bodyPtObj = new THREE.Box3();
  const figObj = ingemarObj.children[0];
  // Gather bounding centers of actual meshes for arm (hip/shoulder group index 2/3) and leg (index 0/1)
  const parts = [
   ['head', ingemar.x, 50, ingemar.z],
   ['body', ingemar.x, 30, ingemar.z]
  ];
  // In buildIngemar, figure.children: [leftLeg, rightLeg, ..., leftArm, rightArm, ...]
  // Sample actual mesh bounding-box centers for leg (y~10), left arm (x<-8), and waving right arm (y>35 & x>6)
  for (const child of figObj.children) {
   if (child.type === 'Group' && child.position.y === 21 && !parts.some(p => p[0] === 'leg')) {
    const legMesh = child.children.find(c => c.isMesh);
    bodyPtObj.setFromObject(legMesh).getCenter(armWorldPos);
    parts.push(['leg', armWorldPos.x, armWorldPos.y, armWorldPos.z]);
   }
   if (child.type === 'Group' && child.position.y === 35) {
    const armLabel = parts.some(p => p[0] === 'left-arm') ? 'right-arm' : 'left-arm';
    const armMesh = child.children.find(c => c.isMesh);
    bodyPtObj.setFromObject(armMesh).getCenter(armWorldPos);
    parts.push([armLabel, armWorldPos.x, armWorldPos.y, armWorldPos.z]);
   }
  }
  assert.ok(parts.some(p => p[0] === 'leg'), 'Should locate real leg mesh');
  assert.ok(parts.some(p => p[0] === 'left-arm' || p[0] === 'right-arm'), 'Should locate real arm mesh');
  for (const [label, px, py, pz] of parts) {
   const pt = projectWorld(px, py, pz);
   tap(pt.x, pt.y);
   assert.equal(aw.api.getStats().talking, true, `[${ww}x${hh} mobile=${mobile}] Tapping ${label} must open dialogue`);
   assert.equal(badgeEl.textContent, ingemar.name);
   aw.api.closeDialogue();
   assert.equal(aw.api.getStats().talking, false);
  }

  // Test prompt button tap as alternative
  promptBtn.dispatch('click');
  assert.equal(aw.api.getStats().talking, true, 'Prompt tap fallback must open dialogue');
  aw.api.closeDialogue();

  // Test single dialogue enforcement (second tap while open does not fire extra onDialogueChange)
  const countBefore = dialogueEvents.length;
  const bodyPt = projectWorld(ingemar.x, 30, ingemar.z);
  tap(bodyPt.x, bodyPt.y);
  tap(bodyPt.x, bodyPt.y);
  assert.equal(dialogueEvents.length - countBefore, 1, 'One/double tap must open only one dialogue');
  aw.api.closeDialogue();

  // Test swipe rejection (> 12px)
  tap(bodyPt.x, bodyPt.y, { moveX: 20 });
  assert.equal(aw.api.getStats().talking, false, 'Swipe must NOT open dialogue');

  // Test long-hold rejection (> 450ms)
  tap(bodyPt.x, bodyPt.y, { duration: 600 });
  assert.equal(aw.api.getStats().talking, false, 'Long press must NOT open dialogue');

  // Test pointercancel rejection
  tap(bodyPt.x, bodyPt.y, { cancel: true });
  assert.equal(aw.api.getStats().talking, false, 'Cancelled pointer must NOT open dialogue');

  // Test joystick movement rejection
  joyEl.classList.add('jul-stick-active');
  tap(bodyPt.x, bodyPt.y);
  joyEl.classList.remove('jul-stick-active');
  assert.equal(aw.api.getStats().talking, false, 'Tap during joystick drag must NOT open dialogue');

  // Test multitouch rejection
  canvas.dispatch('pointerdown', { pointerId: 10, pointerType: 'touch', clientX: bodyPt.x, clientY: bodyPt.y });
  canvas.dispatch('pointerdown', { pointerId: 11, pointerType: 'touch', clientX: bodyPt.x + 40, clientY: bodyPt.y });
  nowMs += 40;
  canvas.dispatch('pointerup', { pointerId: 10, pointerType: 'touch', clientX: bodyPt.x, clientY: bodyPt.y, preventDefault() {}, stopPropagation() {} });
  canvas.dispatch('pointerup', { pointerId: 11, pointerType: 'touch', clientX: bodyPt.x + 40, clientY: bodyPt.y, preventDefault() {}, stopPropagation() {} });
  assert.equal(aw.api.getStats().talking, false, 'Multitouch camera gesture must NOT open dialogue');

  // Test distance restriction (distant NPC cannot be tapped)
  player = { x: ingemar.x, z: ingemar.z + 120 };
  aimCam(player.x, player.z);
  aw.update(0.016, 1200, ww, hh, false);
  const farPt = projectWorld(ingemar.x, 30, ingemar.z);
  tap(farPt.x, farPt.y);
  assert.equal(aw.api.getStats().talking, false, 'Distant NPC (>64) must NOT open dialogue');

  // Restore close distance
  player = { x: ingemar.x, z: ingemar.z + 32 };
  aimCam(player.x, player.z);
  aw.update(0.016, 1300, ww, hh, false);

  // Test opaque building occlusion blocks tap
  const wallMat = new THREE.MeshStandardMaterial({ color: '#888888', transparent: false, opacity: 1 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(80, 140, 20), wallMat);
  wall.position.set(ingemar.x + 30, 70, ingemar.z + 110);
  wall.updateMatrixWorld(true);
  occluders.push(wall);
  const occPt = projectWorld(ingemar.x, 30, ingemar.z);
  tap(occPt.x, occPt.y);
  assert.equal(aw.api.getStats().talking, false, 'NPC occluded behind opaque building must NOT open dialogue');

  // Faded/transparent occluder allows tap when NPC is visibly seen through it
  wallMat.transparent = true;
  wallMat.opacity = 0.25;
  tap(occPt.x, occPt.y);
  assert.equal(aw.api.getStats().talking, true, 'NPC visible behind faded occluder should allow tap');
  aw.api.closeDialogue();
  occluders.length = 0;
  wall.geometry.dispose();
  wallMat.dispose();

  // Test v4.17 entrance priority safeguard
  entrancePriority = true;
  aw.update(0.016, 1400, ww, hh, false);
  assert.equal(promptBtn.style.display, 'none', 'Entrance priority must hide NPC prompt');
  assert.equal(aw.api.getStats().nearPed, null, 'Entrance priority must clear nearPed');
  tap(occPt.x, occPt.y);
  assert.equal(aw.api.getStats().talking, false, 'Entrance priority must block NPC body tap');
  promptBtn.dispatch('click');
  assert.equal(aw.api.getStats().talking, false, 'Entrance priority must block prompt tap');
  winEm.dispatch('keydown', { key: 'e', repeat: false, preventDefault() {}, stopImmediatePropagation() {} });
  assert.equal(aw.api.getStats().talking, false, 'Entrance priority must block E key');

  // Restore on exit from entrance zone
  entrancePriority = false;
  aw.update(0.016, 1500, ww, hh, false);
  assert.equal(promptBtn.style.display, 'flex', 'NPC prompt must restore immediately on exiting entrance zone');
  assert.equal(aw.api.getStats().nearPed, ingemar.id);

  // Desktop E key still works
  if (!mobile) {
   winEm.dispatch('keydown', { key: 'e', repeat: false, preventDefault() {}, stopImmediatePropagation() {} });
   assert.equal(aw.api.getStats().talking, true, 'Desktop E key must still open dialogue');
   aw.api.closeDialogue();
  }

  // Cleanup check
  aw.dispose();
  assert.equal(canvas.listenerCount('pointerdown'), 0, 'dispose() must remove pointerdown listener');
  assert.equal(canvas.listenerCount('pointerup'), 0, 'dispose() must remove pointerup listener');
  assert.equal(canvas.listenerCount('pointermove'), 0, 'dispose() must remove pointermove listener');
  assert.equal(canvas.listenerCount('pointercancel'), 0, 'dispose() must remove pointercancel listener');
 } finally {
  globalThis.window = prevWindow;
  globalThis.document = prevDocument;
  if (prevNavDesc) Object.defineProperty(globalThis, 'navigator', prevNavDesc);
  globalThis.performance = prevPerf;
 }
}

runScenario({ mobile: true, ww: 390, hh: 844 });   // Mobile portrait
runScenario({ mobile: true, ww: 844, hh: 390 });   // Mobile landscape
runScenario({ mobile: false, ww: 1280, hh: 720 }); // Desktop

// 6. Verify production release gate stays locked
const relCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/release-config.json'), 'utf8'));
assert.equal(relCfg.approvedProductionBuild, null, 'Production gate must stay locked');

console.log('PASS mobile-npc-tap-v419 (portrait 390x844, landscape 844x390, desktop 1280x720, head/body/arm/leg raycast, occlusion, distance, swipe/hold/joystick/multitouch/cancel guards, v4.17 entrance priority, dispose cleanup, v417–v418 intact).');
