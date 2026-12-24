/* Juljakten i Alfta — v4.16: Narrative Guide Dog Event
 *
 * After the player completes all 16 mini-games and holds all 16 mission items in the
 * backpack (and has not yet rescued Dan), a small friendly village dog trots up,
 * barks, triggers the Swedish player thought ("Jag tror Hunden vill att jag följer efter."),
 * and guides the player along collision-aware paths to Stånk-Tommy's snowbound rusty PV.
 *
 * Progression safeguards:
 *  - Checks real quest & inventory state (all 16 MISSION_LIST items), independent of completion order.
 *  - Never interrupts dialogue, cinematics, credits, interiors, diplomas, or mini-games.
 *  - Players who already rescued Dan are NEVER sent back to Tommy; instead, if they have
 *    all 16 items and are not yet done, they receive guidance toward the correct next Dan step.
 *  - Separate persistence key ('juljakten.dogGuide.v1') preserves existing save compatibility.
 *  - Zero blocking collider on the dog; full Three.js + DOM + listener disposal on departure.
 */

import { MISSION_LIST } from './quest-v18.js';
import { createDogWayfinder } from './dog-wayfinding-v1.js';
import { TOMMY_PV_LOC } from './tommy-pv-scene-v1.js';

export const DOG_STORAGE_KEY = 'juljakten.dogGuide.v1';
export const DOG_THOUGHT_TEXT = 'Jag tror Hunden vill att jag följer efter.';

/* Open, collision-free snow approach directly in view of Stånk-Tommy (318,-855) & PV (392,-875). */
export const DOG_ARRIVAL_LOC = Object.freeze({ x: 276, z: -820 });

/* Natural off-screen departure targets away from Tommy & PV. */
const DEPART_TARGETS = Object.freeze([
 Object.freeze({ x: -175, z: -610 }),
 Object.freeze({ x: -160, z: -1120 }),
 Object.freeze({ x: 245, z: -120 })
]);

export const DOG_BARK_TAKES = Object.freeze([
 Object.freeze({
  ogg: new URL('../assets/sfx-dog-v1/dog-bark-1.ogg', import.meta.url).href,
  mp3: new URL('../assets/sfx-dog-v1/dog-bark-1.mp3', import.meta.url).href
 }),
 Object.freeze({
  ogg: new URL('../assets/sfx-dog-v1/dog-bark-2.ogg', import.meta.url).href,
  mp3: new URL('../assets/sfx-dog-v1/dog-bark-2.mp3', import.meta.url).href
 }),
 Object.freeze({
  ogg: new URL('../assets/sfx-dog-v1/dog-bark-3.ogg', import.meta.url).href,
  mp3: new URL('../assets/sfx-dog-v1/dog-bark-3.mp3', import.meta.url).href
 })
]);

/* ---------- Pure Eligibility & Progression Helpers (Testable in Node) ---------- */
export function hasAllMissionsAndItems(questState) {
 if (!questState || typeof questState.has !== 'function') return false;
 if (Number(questState.count) < MISSION_LIST.length) return false;
 return MISSION_LIST.every(m => questState.has(m.id));
}

export function evaluateDogEligibility(questState, dogSaved = { greeted: false, completed: false }) {
 if (!hasAllMissionsAndItems(questState)) {
  return { mode: 'none', reason: 'missions_incomplete' };
 }
 if (questState.won) {
  return { mode: 'none', reason: 'already_won' };
 }
 // Safeguard: players who already rescued Dan must NEVER be sent back to Tommy!
 if (questState.danRescued || questState.danAtHouse || questState.cannonBuilt) {
  if (questState.danAtHouse || questState.cannonBuilt) {
   return { mode: 'guide_dan', reason: questState.cannonBuilt ? 'cannon_ready' : 'dan_waiting_at_house' };
  }
  return { mode: 'guide_dan_rescue_followup', reason: 'dan_rescued_not_at_house' };
 }
 if (dogSaved?.completed) {
  return { mode: 'none', reason: 'dog_already_completed' };
 }
 return { mode: 'guide_tommy', reason: dogSaved?.greeted ? 'resume_guiding' : 'fresh_trigger' };
}

function readDogSaved(storage) {
 try {
  const raw = JSON.parse(storage?.getItem?.(DOG_STORAGE_KEY) || '{}') || {};
  return { greeted: raw.greeted === true, completed: raw.completed === true };
 } catch {
  return { greeted: false, completed: false };
 }
}

function writeDogSaved(storage, data) {
 try {
  storage?.setItem?.(DOG_STORAGE_KEY, JSON.stringify({
   greeted: data.greeted === true,
   completed: data.completed === true
  }));
 } catch {}
}

/* ---------- Lazy Friendly Bark SFX Player (Respects Global AudioManager) ---------- */
function createDogBarkAudio() {
 const buffers = [null, null, null];
 const loading = [null, null, null];
 let nextTake = 0;
 let lastPlayAt = 0;
 let disposed = false;

 function canPlayOgg() {
  try {
   const a = document.createElement('audio');
   return !!(a && a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"'));
  } catch {
   return false;
  }
 }
 const preferOgg = typeof document !== 'undefined' ? canPlayOgg() : true;

 function getAudioBus() {
  const am = typeof window !== 'undefined' ? window.__julAudio : null;
  if (!am || am.isMuted?.() || am.tabHidden) return null;
  return am.getBus?.() || null;
 }

 async function loadTake(idx, ctx) {
  if (disposed || buffers[idx]) return buffers[idx];
  if (loading[idx]) return loading[idx];
  const take = DOG_BARK_TAKES[idx];
  const urls = preferOgg ? [take.ogg, take.mp3] : [take.mp3, take.ogg];
  loading[idx] = (async () => {
   for (const url of urls) {
    try {
     const res = await fetch(url);
     if (!res.ok) continue;
     const arr = await res.arrayBuffer();
     if (disposed) return null;
     const decoded = await ctx.decodeAudioData(arr.slice(0));
     buffers[idx] = decoded;
     return decoded;
    } catch {}
   }
   return null;
  })();
  return loading[idx];
 }

 function playDecoded(bus, buf, vol) {
  if (disposed || !bus || !buf) return false;
  const am = window.__julAudio;
  if (am?.isMuted?.() || am?.tabHidden) return false;
  try {
   const src = bus.ctx.createBufferSource();
   src.buffer = buf;
   src.playbackRate.value = 0.97 + Math.random() * 0.06;
   const g = bus.ctx.createGain();
   g.gain.value = vol;
   src.connect(g).connect(bus.dest);
   src.start();
   return true;
  } catch {
   return false;
  }
 }

 function playFallbackBark(bus, vol) {
  if (disposed || !bus) return;
  try {
   const t = bus.ctx.currentTime;
   const o = bus.ctx.createOscillator();
   const f = bus.ctx.createBiquadFilter();
   const g = bus.ctx.createGain();
   o.type = 'sawtooth';
   o.frequency.setValueAtTime(340, t);
   o.frequency.exponentialRampToValueAtTime(510, t + 0.045);
   o.frequency.exponentialRampToValueAtTime(270, t + 0.16);
   f.type = 'bandpass';
   f.frequency.setValueAtTime(920, t);
   f.Q.value = 2.2;
   g.gain.setValueAtTime(0.001, t);
   g.gain.linearRampToValueAtTime(vol * 0.35, t + 0.02);
   g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
   o.connect(f).connect(g).connect(bus.dest);
   o.start(t);
   o.stop(t + 0.19);
  } catch {}
 }

 function preload() {
  const bus = getAudioBus();
  if (!bus) return;
  for (let i = 0; i < DOG_BARK_TAKES.length; i++) {
   loadTake(i, bus.ctx).catch(() => {});
  }
 }

 function play({ vol = 0.44, minGapMs = 260 } = {}) {
  if (disposed) return false;
  const now = performance.now();
  if (now - lastPlayAt < minGapMs) return false;
  const bus = getAudioBus();
  if (!bus) return false;
  lastPlayAt = now;
  const idx = nextTake++ % DOG_BARK_TAKES.length;
  if (buffers[idx]) {
   playDecoded(bus, buffers[idx], vol);
   return true;
  }
  loadTake(idx, bus.ctx).then(buf => {
   if (disposed) return;
   const liveBus = getAudioBus();
   if (!liveBus) return;
   if (buf) playDecoded(liveBus, buf, vol);
   else playFallbackBark(liveBus, vol);
  }).catch(() => {});
  return true;
 }

 return {
  preload,
  play,
  dispose() {
   disposed = true;
   buffers.fill(null);
   loading.fill(null);
  }
 };
}

/* ---------- Stylized 3D Adorable Small Village Dog Model ---------- */
export function createGuideDogModel(T) {
 const disposables = { geos: [], mats: [] };
 const tGeo = g => { disposables.geos.push(g); return g; };
 const tMat = m => { disposables.mats.push(m); return m; };

 const matBrown = tMat(new T.MeshStandardMaterial({ color: '#9c6236', roughness: 0.86, metalness: 0.02 }));
 const matBrownDark = tMat(new T.MeshStandardMaterial({ color: '#7d4a26', roughness: 0.88, metalness: 0.02 }));
 const matCream = tMat(new T.MeshStandardMaterial({ color: '#f2e2c6', roughness: 0.88, metalness: 0.01 }));
 const matNose = tMat(new T.MeshStandardMaterial({ color: '#241a15', roughness: 0.35, metalness: 0.06 }));
 const matEye = tMat(new T.MeshStandardMaterial({ color: '#18110e', roughness: 0.18, metalness: 0.08 }));
 const matGlint = tMat(new T.MeshBasicMaterial({ color: '#ffffff' }));
 const matCollar = tMat(new T.MeshStandardMaterial({ color: '#be343c', roughness: 0.65, metalness: 0.05 }));
 const matBell = tMat(new T.MeshStandardMaterial({ color: '#ecc060', roughness: 0.32, metalness: 0.55 }));
 const matShadow = tMat(new T.MeshBasicMaterial({ color: '#4c6573', transparent: true, opacity: 0.24, depthWrite: false }));

 const root = new T.Group();
 root.name = 'guide-dog-v1';

 // Subtle grounded contact shadow (non-harsh, matches winter ground)
 const shadowGeo = tGeo(new T.CircleGeometry(10.5, 16));
 const shadow = new T.Mesh(shadowGeo, matShadow);
 shadow.rotation.x = -Math.PI / 2;
 shadow.scale.set(0.95, 1.32, 1);
 shadow.position.set(0, 0.25, 0);
 root.add(shadow);

 // Body rig (bounces and pitches with trot/bark)
 const rig = new T.Group();
 rig.position.y = 0;
 root.add(rig);

 // Rounded warm brown torso (oriented +Z forward)
 const torsoGeo = tGeo(new T.CapsuleGeometry(5.1, 8.8, 6, 12));
 const torso = new T.Mesh(torsoGeo, matBrown);
 torso.rotation.x = Math.PI / 2;
 torso.position.set(0, 10.6, 0.2);
 torso.scale.set(1.0, 1.0, 0.94);
 torso.castShadow = true;
 rig.add(torso);

 // Fluffy cream chest & belly patch
 const chestGeo = tGeo(new T.SphereGeometry(4.6, 12, 10));
 const chest = new T.Mesh(chestGeo, matCream);
 chest.position.set(0, 10.1, 4.9);
 chest.scale.set(0.96, 1.02, 0.92);
 rig.add(chest);

 const bellyGeo = tGeo(new T.SphereGeometry(4.1, 10, 8));
 const belly = new T.Mesh(bellyGeo, matCream);
 belly.position.set(0, 8.6, 0.4);
 belly.scale.set(0.94, 0.68, 1.45);
 rig.add(belly);

 // Cozy red Christmas collar + tiny gold charm
 const collarGeo = tGeo(new T.TorusGeometry(4.05, 0.95, 8, 16));
 const collar = new T.Mesh(collarGeo, matCollar);
 collar.position.set(0, 13.0, 5.9);
 collar.rotation.x = Math.PI / 2 - 0.42;
 rig.add(collar);

 const bellGeo = tGeo(new T.SphereGeometry(1.15, 10, 8));
 const bell = new T.Mesh(bellGeo, matBell);
 bell.position.set(0, 10.9, 9.5);
 rig.add(bell);

 // Articulated Head Pivot (nods, tilts up to player, looks back, barks)
 const headPivot = new T.Group();
 headPivot.position.set(0, 14.3, 6.7);
 rig.add(headPivot);

 const craniumGeo = tGeo(new T.SphereGeometry(4.95, 14, 12));
 const cranium = new T.Mesh(craniumGeo, matBrown);
 cranium.position.set(0, 2.2, 1.2);
 cranium.scale.set(1.04, 0.98, 1.06);
 cranium.castShadow = true;
 headPivot.add(cranium);

 // Cream forehead blaze + cheeks
 const blazeGeo = tGeo(new T.SphereGeometry(2.1, 10, 8));
 const blaze = new T.Mesh(blazeGeo, matCream);
 blaze.position.set(0, 2.4, 5.25);
 blaze.scale.set(0.65, 1.05, 0.45);
 headPivot.add(blaze);

 // Sculpted cream muzzle (upper snout + nose)
 const snoutGeo = tGeo(new T.SphereGeometry(2.85, 12, 10));
 const snout = new T.Mesh(snoutGeo, matCream);
 snout.position.set(0, 0.95, 5.4);
 snout.scale.set(1.08, 0.80, 1.15);
 headPivot.add(snout);

 const noseGeo = tGeo(new T.SphereGeometry(1.08, 10, 8));
 const nose = new T.Mesh(noseGeo, matNose);
 nose.position.set(0, 1.55, 8.2);
 nose.scale.set(1.18, 0.86, 0.92);
 headPivot.add(nose);

 // Articulated lower jaw (opens playfully during bark)
 const jawPivot = new T.Group();
 jawPivot.position.set(0, 0.15, 4.1);
 headPivot.add(jawPivot);
 const jawGeo = tGeo(new T.SphereGeometry(1.85, 10, 8));
 const jaw = new T.Mesh(jawGeo, matCream);
 jaw.position.set(0, -0.35, 1.45);
 jaw.scale.set(1.05, 0.56, 1.28);
 jawPivot.add(jaw);

 // Expressive dark eyes + white catchlights + cute cream eyebrows
 const eyeGeo = tGeo(new T.SphereGeometry(0.92, 10, 8));
 const glintGeo = tGeo(new T.SphereGeometry(0.32, 6, 6));
 const browGeo = tGeo(new T.SphereGeometry(0.75, 8, 6));
 for (const side of [-1, 1]) {
  const eye = new T.Mesh(eyeGeo, matEye);
  eye.position.set(side * 2.35, 3.0, 5.35);
  headPivot.add(eye);

  const glint = new T.Mesh(glintGeo, matGlint);
  glint.position.set(side * 2.15 + 0.18, 3.32, 6.12);
  headPivot.add(glint);

  const brow = new T.Mesh(browGeo, matCream);
  brow.position.set(side * 2.15, 4.35, 5.05);
  brow.scale.set(1.25, 0.65, 0.65);
  brow.rotation.z = side * -0.18;
  headPivot.add(brow);
 }

 // Floppy hinged ears (bounce during running, perk slightly on bark/lookback)
 const earGeo = tGeo(new T.CapsuleGeometry(1.35, 3.8, 5, 10));
 const earTipGeo = tGeo(new T.SphereGeometry(1.25, 8, 6));
 const ears = [];
 for (const side of [-1, 1]) {
  const earPivot = new T.Group();
  earPivot.position.set(side * 4.4, 4.5, 1.3);
  const earMesh = new T.Mesh(earGeo, matBrownDark);
  earMesh.position.set(side * 0.5, -2.5, 0.45);
  earMesh.scale.set(0.68, 1.0, 1.05);
  earMesh.rotation.z = side * 0.24;
  earMesh.rotation.x = 0.16;
  earPivot.add(earMesh);

  const tip = new T.Mesh(earTipGeo, matCream);
  tip.position.set(side * 0.95, -4.55, 0.72);
  tip.scale.set(0.65, 0.78, 0.92);
  earPivot.add(tip);

  headPivot.add(earPivot);
  ears.push({ pivot: earPivot, side });
 }

 // Articulated legs (4 legs with cream little paws)
 const legGeo = tGeo(new T.CapsuleGeometry(1.45, 5.2, 5, 8));
 const pawGeo = tGeo(new T.SphereGeometry(1.55, 8, 6));
 const legDefs = [
  { x: -2.85, y: 7.4, z: 4.5, front: true, phase: 0 },
  { x: 2.85, y: 7.4, z: 4.5, front: true, phase: Math.PI },
  { x: -2.85, y: 7.4, z: -4.2, front: false, phase: Math.PI * 0.9 },
  { x: 2.85, y: 7.4, z: -4.2, front: false, phase: Math.PI * 1.9 }
 ];
 const legs = legDefs.map(def => {
  const pivot = new T.Group();
  pivot.position.set(def.x, def.y, def.z);
  const upper = new T.Mesh(legGeo, matBrown);
  upper.position.set(0, -3.2, 0);
  upper.castShadow = true;
  pivot.add(upper);

  const paw = new T.Mesh(pawGeo, matCream);
  paw.position.set(0, -6.2, 0.65);
  paw.scale.set(1.0, 0.72, 1.25);
  pivot.add(paw);

  rig.add(pivot);
  return { pivot, ...def };
 });

 // Articulated curved fluffy tail (brown base + cream tip)
 const tailPivot = new T.Group();
 tailPivot.position.set(0, 12.6, -6.7);
 rig.add(tailPivot);

 const tailBaseGeo = tGeo(new T.CapsuleGeometry(1.25, 4.4, 5, 8));
 const tailBase = new T.Mesh(tailBaseGeo, matBrown);
 tailBase.position.set(0, 2.2, -1.65);
 tailBase.rotation.x = -0.68;
 tailPivot.add(tailBase);

 const tailTipGeo = tGeo(new T.SphereGeometry(1.5, 8, 8));
 const tailTip = new T.Mesh(tailTipGeo, matCream);
 tailTip.position.set(0, 4.4, -3.35);
 tailTip.scale.set(0.95, 1.15, 1.0);
 tailPivot.add(tailTip);

 // Animation state variables
 let stride = 0;
 let wagPhase = 0;
 let barkPulse = 0;

 function triggerBarkAnim() {
  barkPulse = 1.0;
 }

 function animate(dt, now, { mode = 'idle', speed = 0, lookUp = 0, headYaw = 0, opacity = 1 } = {}) {
  const tSec = now * 0.001;
  const runFactor = mode === 'run' ? Math.min(1.25, Math.max(0.25, speed / 155)) : 0;
  stride += dt * (mode === 'run' ? 11.5 * Math.sqrt(runFactor) : 0);

  const wagSpeed = mode === 'happy' ? 18.5 : mode === 'bark' ? 16.0 : mode === 'lookback' ? 13.0 : mode === 'run' ? 11.0 : 6.2;
  const wagAmp = mode === 'happy' ? 0.82 : mode === 'bark' ? 0.68 : mode === 'lookback' ? 0.62 : mode === 'run' ? 0.42 : 0.34;
  wagPhase += dt * wagSpeed;
  if (barkPulse > 0) barkPulse = Math.max(0, barkPulse - dt * 4.2);
  const barkWave = Math.sin(barkPulse * Math.PI);

  // Body bounce & pitch
  let bobY = Math.sin(tSec * 2.8) * 0.28;
  let pitchX = 0;
  if (mode === 'run') {
   bobY = Math.abs(Math.sin(stride)) * 2.1 * runFactor;
   pitchX = Math.sin(stride) * 0.09 * runFactor;
  } else if (mode === 'happy') {
   bobY = Math.abs(Math.sin(tSec * 9.5)) * 1.45 + barkWave * 1.6;
   pitchX = -barkWave * 0.14;
  } else if (barkPulse > 0) {
   bobY += barkWave * 1.35;
   pitchX = -barkWave * 0.12;
  }
  rig.position.y = bobY;
  rig.rotation.x = pitchX;

  // Legs
  for (const leg of legs) {
   if (mode === 'run') {
    const swing = Math.sin(stride + leg.phase) * 0.72 * Math.min(1.1, runFactor);
    leg.pivot.rotation.x = swing;
   } else {
    const restTarget = (mode === 'happy' && leg.front) ? -barkWave * 0.25 : 0;
    leg.pivot.rotation.x += (restTarget - leg.pivot.rotation.x) * Math.min(1, dt * 12);
   }
  }

  // Head pitch (looking up at player or barking), yaw (looking back), cute curious tilt
  const targetHeadPitch = -lookUp * 0.34 - barkWave * 0.28 + (mode === 'run' ? -0.06 : 0);
  const targetHeadRoll = mode === 'lookback' ? Math.sin(tSec * 2.1) * 0.13 : mode === 'happy' ? Math.sin(tSec * 6) * 0.09 : 0;
  headPivot.rotation.x += (targetHeadPitch - headPivot.rotation.x) * Math.min(1, dt * 10);
  headPivot.rotation.y += (headYaw - headPivot.rotation.y) * Math.min(1, dt * 9);
  headPivot.rotation.z += (targetHeadRoll - headPivot.rotation.z) * Math.min(1, dt * 8);

  // Jaw opens cleanly on bark
  jawPivot.rotation.x = barkWave * 0.44;

  // Floppy ears bounce while running & perk warmly when barking/looking up
  for (const e of ears) {
   const runFlap = mode === 'run' ? Math.abs(Math.sin(stride)) * 0.34 * runFactor : 0;
   const perk = barkWave * 0.22 + (mode === 'lookback' ? 0.12 : 0);
   e.pivot.rotation.z = e.side * (runFlap + perk);
   e.pivot.rotation.x = mode === 'run' ? -0.14 * runFactor : 0;
  }

  // Tail wagging
  tailPivot.rotation.z = Math.sin(wagPhase) * wagAmp;
  tailPivot.rotation.x = (mode === 'happy' || mode === 'lookback') ? 0.24 : 0.08;

  // Optional smooth fade-out on departure
  if (opacity < 0.999) {
   for (const m of disposables.mats) {
    if (m === matShadow) { m.opacity = 0.24 * opacity; continue; }
    if (!m.transparent) { m.transparent = true; m.needsUpdate = true; }
    m.opacity = opacity;
   }
  }
 }

 function dispose() {
  for (const g of disposables.geos) { try { g.dispose(); } catch {} }
  for (const m of disposables.mats) { try { m.dispose(); } catch {} }
  disposables.geos.length = 0;
  disposables.mats.length = 0;
 }

 return { root, animate, triggerBarkAnim, dispose, counts: () => ({ geos: disposables.geos.length, mats: disposables.mats.length }) };
}

/* ---------- Main Narrative Guide Dog Controller ---------- */
export function createGuideDogEvent(T, scene, {
 quest,
 blocked,
 minX,
 maxX,
 minZ,
 maxZ,
 storage: customStorage = null,
 isSuspended = () => false,
 getPlayer = () => ({ x: 0, z: 0 }),
 onThoughtChange = () => {}
} = {}) {
 let storage = customStorage;
 if (!storage) { try { storage = window.localStorage; } catch {} }

 let saved = readDogSaved(storage);
 let state = 'inactive'; // 'inactive' | 'approach' | 'greeting' | 'guiding' | 'waiting' | 'arrived' | 'departing' | 'done'
 let dogModel = null;
 let barkAudio = null;
 let wayfinder = null;
 let ui = null;
 let thoughtOpen = false;
 let keyHandler = null;
 let disposed = false;

 let dogX = 0, dogZ = 0, dogYaw = 0;
 let settleTimer = 0;
 let stateTimer = 0;
 let waitBarkCooldown = 4.0;
 let arrivalBarksDone = 0;
 let totalBarkCount = 0;
 let lastSpeed = 0;
 let stuckTimer = 0;
 let lastMoveCheckX = 0, lastMoveCheckZ = 0;
 let departTarget = null;
 let departFadeStart = null;
 let danSafeguardApplied = false;
 let lastUpdateNow = 0;

 const isWalkable = (x, z) => {
  if (x < minX + 14 || x > maxX - 14 || z < minZ + 14 || z > maxZ - 14) return false;
  return !blocked(x, z);
 };

 function freeLine(ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz);
  if (d < 1) return true;
  const n = Math.max(1, Math.ceil(d / 8));
  for (let i = 1; i <= n; i++) {
   const u = i / n;
   if (!isWalkable(ax + dx * u, az + dz * u)) return false;
  }
  return true;
 }

 /* Pick a believable nearby collision-free spawn spot around the player. */
 function findSpawnNearPlayer(px, pz) {
  const toTommy = Math.atan2(DOG_ARRIVAL_LOC.x - px, DOG_ARRIVAL_LOC.z - pz);
  const angleOffsets = [0.45, -0.45, 0.95, -0.95, 0.0, 1.5, -1.5, 2.2, -2.2, Math.PI];
  const radii = [165, 205, 130, 240, 95];
  for (const r of radii) {
   for (const off of angleOffsets) {
    const a = toTommy + off;
    const cx = px + Math.sin(a) * r;
    const cz = pz + Math.cos(a) * r;
    if (isWalkable(cx, cz) && freeLine(cx, cz, px, pz)) {
     return { x: cx, z: cz };
    }
   }
  }
  // Fallback: any walkable point in ring even without straight line
  for (const r of [120, 160, 80, 220]) {
   for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const cx = px + Math.sin(a) * r;
    const cz = pz + Math.cos(a) * r;
    if (isWalkable(cx, cz)) return { x: cx, z: cz };
   }
  }
  return { x: px, z: pz };
 }

 /* Find a collision-free departure target off-screen away from player and Tommy. */
 function chooseDepartTarget(px, pz) {
  let best = DEPART_TARGETS[0];
  let bestScore = -Infinity;
  for (const cand of DEPART_TARGETS) {
   if (!isWalkable(cand.x, cand.z)) continue;
   const dPlayer = Math.hypot(cand.x - px, cand.z - pz);
   const dTommy = Math.hypot(cand.x - TOMMY_PV_LOC.tommy.x, cand.z - TOMMY_PV_LOC.tommy.z);
   const score = Math.min(dPlayer, 900) + Math.min(dTommy, 600);
   if (score > bestScore) { bestScore = score; best = cand; }
  }
  return { id: 'dog-depart', x: best.x, z: best.z };
 }

 /* ---------- Existing Dialogue Visual Language (Player Thought, NO Portrait) ---------- */
 function ensureThoughtUI() {
  if (ui || typeof document === 'undefined') return;
  ui = document.createElement('div');
  ui.id = 'julGuideDogUI';
  ui.innerHTML = `
   <style>
    #julGuideDogUI{position:fixed;inset:0;z-index:10058;pointer-events:none;font:600 14px/1.35 system-ui,-apple-system,sans-serif;color:#fff8ea;user-select:none}
    #julGuideDogUI .dg-overlay{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(7,25,34,.36);pointer-events:auto}
    #julGuideDogUI .dg-overlay[hidden]{display:none!important}
    #julGuideDogUI .dg-card{width:min(540px,100%);padding:18px 20px 16px;border-radius:18px;background:linear-gradient(145deg,#203b43,#13262d);border:1px solid rgba(197,170,110,.65);box-shadow:0 18px 50px rgba(5,19,29,.7);color:#f9edda;user-select:text}
    #julGuideDogUI .dg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
    #julGuideDogUI .dg-badge{color:#ffe2a0;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
    #julGuideDogUI .dg-x{appearance:none;cursor:pointer;background:rgba(255,255,255,.08);border:1px solid rgba(255,241,209,.28);border-radius:9px;width:36px;height:36px;font-size:21px;line-height:1;color:#f9e9cf;display:grid;place-items:center;touch-action:manipulation}
    #julGuideDogUI .dg-x:hover{background:rgba(255,255,255,.18)}
    #julGuideDogUI .dg-quote{margin:0 0 14px;font-size:clamp(16px,2.1vw,19.5px);line-height:1.5;color:#fff7e8;font-weight:600;font-style:italic}
    #julGuideDogUI .dg-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center}
    #julGuideDogUI .dg-btn{appearance:none;cursor:pointer;min-height:44px;padding:10px 18px;border-radius:10px;font:800 14px/1.2 system-ui,sans-serif;border:1px solid #e7c889;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#26352d;box-shadow:0 3px 0 #916e3c;touch-action:manipulation}
    #julGuideDogUI .dg-btn:hover{background:#ffe5a7}
    #julGuideDogUI .dg-btn:focus-visible,#julGuideDogUI .dg-x:focus-visible{outline:2px solid #ffe2a6;outline-offset:3px}
   </style>
   <div class="dg-overlay" role="dialog" aria-modal="true" aria-label="Tanke" hidden>
    <div class="dg-card">
     <div class="dg-head">
      <span class="dg-badge">Tanke</span>
      <button type="button" class="dg-x" aria-label="Stäng">×</button>
     </div>
     <p class="dg-quote">${DOG_THOUGHT_TEXT}</p>
     <div class="dg-actions">
      <button type="button" class="dg-btn">Följ efter</button>
     </div>
    </div>
   </div>
  `;
  document.body.appendChild(ui);

  const overlay = ui.querySelector('.dg-overlay');
  const closeBtn = ui.querySelector('.dg-x');
  const okBtn = ui.querySelector('.dg-btn');

  const dismiss = () => closeThought();
  closeBtn.addEventListener('click', dismiss);
  okBtn.addEventListener('click', dismiss);
  overlay.addEventListener('click', e => { if (e.target === overlay) dismiss(); });

  keyHandler = e => {
   if (!thoughtOpen) return;
   if (document.body?.dataset?.diplomaOpen === '1' || window.__julInCredits) return;
   const k = e.key.toLowerCase();
   if (k === 'escape' || k === 'enter' || k === ' ' || k === 'e') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) closeThought();
   }
  };
  window.addEventListener('keydown', keyHandler, true);
 }

 function openThought() {
  if (thoughtOpen || disposed) return;
  ensureThoughtUI();
  if (!ui) return;
  thoughtOpen = true;
  const overlay = ui.querySelector('.dg-overlay');
  overlay.hidden = false;
  onThoughtChange(true);
  try { window.__julSfx?.play?.('ui-tap'); } catch {}
  requestAnimationFrame(() => {
   if (thoughtOpen) ui?.querySelector('.dg-btn')?.focus?.({ preventScroll: true });
  });
 }

 function closeThought() {
  if (!thoughtOpen) return;
  thoughtOpen = false;
  const overlay = ui?.querySelector('.dg-overlay');
  if (overlay) overlay.hidden = true;
  onThoughtChange(false);
  if (state === 'greeting') {
   saved.greeted = true;
   writeDogSaved(storage, saved);
   state = 'guiding';
   stateTimer = 0;
  }
 }

 function bark(vol = 0.44, minGapMs = 240) {
  totalBarkCount++;
  dogModel?.triggerBarkAnim?.();
  barkAudio?.play?.({ vol, minGapMs });
 }

 function spawnDogAt(x, z, faceX, faceZ) {
  if (!dogModel) {
   dogModel = createGuideDogModel(T);
   scene.add(dogModel.root);
  }
  if (!barkAudio) {
   barkAudio = createDogBarkAudio();
   barkAudio.preload();
  }
  if (!wayfinder) {
   wayfinder = createDogWayfinder({
    blocked,
    minX,
    maxX,
    minZ,
    maxZ,
    step: 16
   });
  }
  dogX = x;
  dogZ = z;
  dogYaw = Math.atan2(faceX - x, faceZ - z);
  dogModel.root.position.set(dogX, 0, dogZ);
  dogModel.root.rotation.y = dogYaw;
  dogModel.root.visible = true;
  lastMoveCheckX = dogX;
  lastMoveCheckZ = dogZ;
  stuckTimer = 0;
 }

 function teardownDogResources() {
  if (thoughtOpen) closeThought();
  if (dogModel) {
   try { scene.remove(dogModel.root); } catch {}
   dogModel.dispose();
   dogModel = null;
  }
  if (barkAudio) {
   barkAudio.dispose();
   barkAudio = null;
  }
  if (wayfinder) {
   wayfinder.clear();
   wayfinder = null;
  }
  if (keyHandler) {
   window.removeEventListener('keydown', keyHandler, true);
   keyHandler = null;
  }
  if (ui) {
   try { ui.remove(); } catch {}
   ui = null;
  }
 }

 /* Collision-safe axis-separated movement step (mirrors overworld player physics). */
 function stepDogToward(tx, tz, maxDist, dt) {
  const dx = tx - dogX;
  const dz = tz - dogZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.5) return 0;
  const move = Math.min(dist, maxDist);
  const vx = (dx / dist) * move;
  const vz = (dz / dist) * move;
  const steps = Math.max(1, Math.ceil(move / 3));
  let moved = 0;
  for (let i = 0; i < steps; i++) {
   const sx = vx / steps, sz = vz / steps;
   const ox = dogX, oz = dogZ;
   if (isWalkable(dogX + sx, dogZ)) dogX += sx;
   if (isWalkable(dogX, dogZ + sz)) dogZ += sz;
   moved += Math.hypot(dogX - ox, dogZ - oz);
  }
  const targetYaw = Math.atan2(dx, dz);
  const yawDiff = Math.atan2(Math.sin(targetYaw - dogYaw), Math.cos(targetYaw - dogYaw));
  dogYaw += yawDiff * Math.min(1, dt * 11);
  return moved;
 }

 function turnDogToward(tx, tz, dt) {
  const targetYaw = Math.atan2(tx - dogX, tz - dogZ);
  const yawDiff = Math.atan2(Math.sin(targetYaw - dogYaw), Math.cos(targetYaw - dogYaw));
  dogYaw += yawDiff * Math.min(1, dt * 8.5);
 }

 function enterArrived() {
  state = 'arrived';
  stateTimer = 0;
  arrivalBarksDone = 0;
  saved.greeted = true;
  saved.completed = true;
  writeDogSaved(storage, saved);
  wayfinder?.clear?.();
 }

 function update(dt, now) {
  if (disposed || state === 'done') return;

  // Check current quest progression & safeguards
  const elig = evaluateDogEligibility(quest?.state, saved);

  // Safeguard: Dan already rescued -> never guide to Tommy; ensure Dan guidance is active instead!
  if (elig.mode === 'guide_dan') {
   if (dogModel) {
    teardownDogResources();
    state = 'done';
   }
   if (!danSafeguardApplied && !isSuspended() && quest && !quest.hasWaypoint) {
    danSafeguardApplied = true;
    try { quest.setWaypoint?.('dan'); } catch {}
   }
   return;
  }

  if (elig.mode !== 'guide_tommy' && state !== 'arrived' && state !== 'departing') {
   if (dogModel) {
    teardownDogResources();
    state = 'inactive';
   }
   return;
  }

  // Never interrupt dialogue, cinematics, credits, interiors, diplomas, or mini-games
  if (isSuspended()) {
   settleTimer = 0;
   // Hide dog during mini-games/interiors/cinematics/credits, but keep visible when paused in overworld dialogue
   if (dogModel && (typeof window !== 'undefined' && (window.__julInMinigame || window.__julInCredits))) {
    dogModel.root.visible = false;
   }
   return;
  }
  if (dogModel && (!dogModel.root.visible || (lastUpdateNow > 0 && now - lastUpdateNow > 1200))) {
   // Returning from an interior/mini-game: recover nearby if player moved far away
   const pl = getPlayer();
   if (state !== 'arrived' && state !== 'departing' && Math.hypot(pl.x - dogX, pl.z - dogZ) > 340) {
    const sp = findSpawnNearPlayer(pl.x, pl.z);
    dogX = sp.x;
    dogZ = sp.z;
    dogYaw = Math.atan2(pl.x - dogX, pl.z - dogZ);
    wayfinder?.clear?.();
   }
   dogModel.root.visible = true;
  }
  lastUpdateNow = now;

  const pl = getPlayer();
  const distPlayer = Math.hypot(pl.x - dogX, pl.z - dogZ);
  const distDogArrival = Math.hypot(DOG_ARRIVAL_LOC.x - dogX, DOG_ARRIVAL_LOC.z - dogZ);
  const distPlayerTommy = Math.hypot(TOMMY_PV_LOC.tommy.x - pl.x, TOMMY_PV_LOC.tommy.z - pl.z);

  if (state === 'inactive') {
   settleTimer += dt;
   if (settleTimer < 0.55) return;
   const sp = findSpawnNearPlayer(pl.x, pl.z);
   spawnDogAt(sp.x, sp.z, pl.x, pl.z);
   state = 'approach';
   stateTimer = 0;
   return;
  }

  stateTimer += dt;
  let animMode = 'idle';
  let lookUp = 0;
  let headYaw = 0;
  let opacity = 1;
  lastSpeed = 0;

  if (state === 'approach') {
   // If player reloaded already right next to Tommy & PV, trot to arrival spot and celebrate
   if (saved.greeted && distPlayerTommy < 175) {
    state = 'guiding';
    stateTimer = 0;
    wayfinder?.clear?.();
   } else if (distPlayer <= 48 || stateTimer > 4.2) {
    turnDogToward(pl.x, pl.z, dt);
    if (saved.greeted) {
     // Resuming unfinished guidance after reload: friendly bark, no duplicate greeting dialog!
     bark(0.42, 300);
     state = 'guiding';
     stateTimer = 0;
    } else {
     bark(0.46, 250);
     state = 'greeting';
     stateTimer = 0;
     openThought();
    }
   } else {
    // Run toward player using collision-safe step / wayfinder if obstructed
    let tx = pl.x, tz = pl.z, holdForCalc = false;
    if (!freeLine(dogX, dogZ, pl.x, pl.z)) {
     const aim = wayfinder.update({ x: dogX, z: dogZ }, { id: 'player-approach', x: pl.x, z: pl.z }, now, 0);
     if (aim && !aim.calculating && !aim.failed) { tx = aim.x; tz = aim.z; }
     else { holdForCalc = true; }
    }
    if (!holdForCalc) {
     const moved = stepDogToward(tx, tz, 175 * dt, dt);
     lastSpeed = moved / Math.max(dt, 0.001);
     animMode = lastSpeed > 20 ? 'run' : 'idle';
    } else {
     turnDogToward(pl.x, pl.z, dt);
     animMode = 'idle';
    }
   }
  } else if (state === 'greeting') {
   turnDogToward(pl.x, pl.z, dt);
   animMode = 'lookback';
   lookUp = 1;
   // Pre-warm collision-aware route to Tommy's PV while player reads thought so dog starts immediately on dismiss
   if (wayfinder) {
    wayfinder.update({ x: dogX, z: dogZ }, { id: 'tommy-pv', x: DOG_ARRIVAL_LOC.x, z: DOG_ARRIVAL_LOC.z }, now, 0);
   }
   if (stateTimer > 0.52 && totalBarkCount < 2) {
    bark(0.42, 320);
   }
  } else if (state === 'guiding') {
   // Check arrival condition first: both dog and player reached Tommy's PV area!
   if (distDogArrival <= 42 && distPlayerTommy <= 205) {
    enterArrived();
   } else if (distDogArrival <= 36) {
    // Dog arrived slightly ahead of player -> wait & look back eagerly until player walks up!
    state = 'waiting';
    stateTimer = 0;
    waitBarkCooldown = 3.2;
   } else if (distPlayer > 560) {
    // Player wandered far away exploring: recover smoothly toward player without losing guidance
    const sp = findSpawnNearPlayer(pl.x, pl.z);
    if (distPlayer > 820) {
     dogX = sp.x;
     dogZ = sp.z;
     dogYaw = Math.atan2(pl.x - dogX, pl.z - dogZ);
     wayfinder?.clear?.();
     bark(0.38, 600);
    } else {
     const aim = wayfinder.update({ x: dogX, z: dogZ }, { id: 'recover-player', x: pl.x, z: pl.z }, now, 0);
     const moved = stepDogToward(aim?.x ?? pl.x, aim?.z ?? pl.z, 190 * dt, dt);
     lastSpeed = moved / Math.max(dt, 0.001);
     animMode = lastSpeed > 18 ? 'run' : 'lookback';
    }
   } else if (distPlayer > 205) {
    // Player fell behind -> pause, turn back, wag tail, occasional bark
    state = 'waiting';
    stateTimer = 0;
    waitBarkCooldown = 4.2;
   } else {
    // Collision-aware A* guiding via dedicated dog wayfinding engine
    const aim = wayfinder.update({ x: dogX, z: dogZ }, { id: 'tommy-pv', x: DOG_ARRIVAL_LOC.x, z: DOG_ARRIVAL_LOC.z }, now, 0);
    if (aim && !aim.calculating && !aim.failed) {
     // Adaptive comfortable lead speed relative to player's 155 u/s walk speed
     const targetSpeed = distPlayer < 95 ? 182 : distPlayer < 155 ? 168 : 142;
     const moved = stepDogToward(aim.x, aim.z, targetSpeed * dt, dt);
     lastSpeed = moved / Math.max(dt, 0.001);
     animMode = lastSpeed > 18 ? 'run' : 'lookback';

     // Stuck recovery: NEVER abort an in-progress search; nudge safely off tight corners and replan.
     stuckTimer += dt;
     if (stuckTimer >= 1.1) {
      const progress = Math.hypot(dogX - lastMoveCheckX, dogZ - lastMoveCheckZ);
      lastMoveCheckX = dogX;
      lastMoveCheckZ = dogZ;
      stuckTimer = 0;
      if (progress < 10 && distDogArrival > 42) {
       const baseAng = Math.atan2(aim.x - dogX, aim.z - dogZ);
       for (const off of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.75, -Math.PI * 0.75, Math.PI]) {
        const nx = dogX + Math.sin(baseAng + off) * 14;
        const nz = dogZ + Math.cos(baseAng + off) * 14;
        if (isWalkable(nx, nz) && freeLine(dogX, dogZ, nx, nz)) {
         dogX = nx;
         dogZ = nz;
         break;
        }
       }
       wayfinder.replan?.({ x: dogX, z: dogZ }, now);
      }
     }
    } else {
     // Long-distance A* computing across frames: wait without resetting stuckTimer or charging into obstacles
     stuckTimer = 0;
     lastMoveCheckX = dogX;
     lastMoveCheckZ = dogZ;
     turnDogToward(DOG_ARRIVAL_LOC.x, DOG_ARRIVAL_LOC.z, dt);
     animMode = aim?.failed ? 'lookback' : 'idle';
    }
   }
  } else if (state === 'waiting') {
   turnDogToward(pl.x, pl.z, dt);
   animMode = 'lookback';
   lookUp = 0.85;

   if (distDogArrival <= 48 && distPlayerTommy <= 205) {
    enterArrived();
   } else if (distPlayer <= 150 && distDogArrival > 36) {
    state = 'guiding';
    stateTimer = 0;
   } else if (distPlayer > 580) {
    // Player explored far away -> gently transition back to guiding/recovery
    state = 'guiding';
    stateTimer = 0;
    wayfinder?.clear?.();
   } else {
    waitBarkCooldown -= dt;
    if (waitBarkCooldown <= 0) {
     bark(0.38, 600);
     waitBarkCooldown = 6.2 + Math.random() * 2.4;
    }
   }
  } else if (state === 'arrived') {
   // Turn toward Tommy and the stranded Volvo PV
   const midX = (TOMMY_PV_LOC.tommy.x + TOMMY_PV_LOC.pv.x) * 0.5;
   const midZ = (TOMMY_PV_LOC.tommy.z + TOMMY_PV_LOC.pv.z) * 0.5;
   turnDogToward(midX, midZ, dt);
   animMode = 'happy';
   lookUp = 0.55;

   // Exactly two joyful barks upon arrival
   if (arrivalBarksDone === 0 && stateTimer >= 0.22) {
    arrivalBarksDone = 1;
    bark(0.48, 120);
   } else if (arrivalBarksDone === 1 && stateTimer >= 0.72) {
    arrivalBarksDone = 2;
    bark(0.48, 120);
   } else if (arrivalBarksDone >= 2 && stateTimer >= 1.55) {
    departTarget = chooseDepartTarget(pl.x, pl.z);
    departFadeStart = null;
    wayfinder?.clear?.();
    state = 'departing';
    stateTimer = 0;
   }
  } else if (state === 'departing') {
   const tgt = departTarget || DEPART_TARGETS[0];
   const aim = wayfinder.update({ x: dogX, z: dogZ }, tgt, now, 0);
   if (aim && !aim.calculating && !aim.failed) {
    const moved = stepDogToward(aim.x, aim.z, 198 * dt, dt);
    lastSpeed = moved / Math.max(dt, 0.001);
    animMode = lastSpeed > 18 ? 'run' : 'idle';
   } else {
    animMode = 'idle';
   }

   const farEnough = distPlayer > 680 || Math.hypot(tgt.x - dogX, tgt.z - dogZ) < 35;
   if ((farEnough || stateTimer > 7.2) && departFadeStart === null) {
    departFadeStart = stateTimer;
   }
   if (departFadeStart !== null) {
    const fadeElapsed = Math.max(0, stateTimer - departFadeStart);
    opacity = Math.max(0, 1 - fadeElapsed / 0.45);
    if (opacity <= 0.02 || distPlayer > 760) {
     teardownDogResources();
     state = 'done';
     return;
    }
   }
  }

  if (dogModel) {
   dogModel.root.position.set(dogX, 0, dogZ);
   dogModel.root.rotation.y = dogYaw;
   dogModel.animate(dt, now, { mode: animMode, speed: lastSpeed, lookUp, headYaw, opacity });
  }
 }

 const api = {
  getState: () => ({
   state,
   x: dogX,
   z: dogZ,
   yaw: dogYaw,
   speed: lastSpeed,
   player: getPlayer(),
   saved: { ...saved },
   thoughtOpen,
   arrivalBarksDone,
   totalBarkCount,
   disposed: disposed || (state === 'done' && !dogModel),
   hasModel: !!dogModel,
   modelCounts: dogModel?.counts?.() || { geos: 0, mats: 0 },
   eligibility: evaluateDogEligibility(quest?.state, saved),
   arrivalLoc: DOG_ARRIVAL_LOC,
   danSafeguardApplied,
   pathLength: wayfinder?.path?.length || 0
  }),
  dismissThought: () => closeThought(),
  resetForTest: () => {
   saved = { greeted: false, completed: false };
   writeDogSaved(storage, saved);
   danSafeguardApplied = false;
   if (dogModel) teardownDogResources();
   state = 'inactive';
   settleTimer = 0;
   stateTimer = 0;
   arrivalBarksDone = 0;
   totalBarkCount = 0;
  }
 };

 if (typeof window !== 'undefined') window.__julGuideDog = api;

 function dispose() {
  disposed = true;
  teardownDogResources();
  if (typeof window !== 'undefined' && window.__julGuideDog === api) {
   delete window.__julGuideDog;
  }
 }

 return { update, dispose, api };
}
