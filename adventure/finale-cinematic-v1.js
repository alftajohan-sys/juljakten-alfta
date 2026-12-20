/* Juljakten i Alfta — v3.65: Edited travel cinematic (Dan + player to the white house)
   and 29.5s rooftop construction montage for Julskinkekanon 3000.
   Reuses existing town geometry, Dan model, WinterChild avatar, and camera cleanly. */

import { FAMILY_HOUSE_LOC, makeBlueprintTexture } from './ham-cannon-v1.js';

const css = `
#julFinaleCine{position:fixed;inset:0;z-index:10020;pointer-events:none;font:15px/1.4 system-ui,sans-serif;color:#fff4df;display:flex;flex-direction:column;justify-content:space-between}
#julFinaleCine[hidden]{display:none!important}
#julFinaleCine .fc-bar{height:clamp(34px,7.5vh,68px);background:linear-gradient(180deg,#08131ce6,#08131c90);display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,3vw,30px);pointer-events:auto}
#julFinaleCine .fc-bar.fc-bottom{background:linear-gradient(0deg,#08131ceb,#08131c7a);justify-content:center;min-height:clamp(54px,11vh,86px);padding:8px 18px;text-align:center}
#julFinaleCine .fc-tag{font:750 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#f3d28f;opacity:.92}
#julFinaleCine .fc-skip{appearance:none;cursor:pointer;background:#10222dcc;color:#fff4df;border:1px solid #f0d7a066;border-radius:9px;padding:8px 14px;font:700 13px/1 system-ui,sans-serif;touch-action:manipulation}
#julFinaleCine .fc-skip:hover{background:#1b3847}
#julFinaleCine .fc-caption{max-width:780px;font-size:clamp(14px,2vw,18px);font-weight:600;color:#fff7e6;text-shadow:0 2px 8px #000}
#julFinaleCine .fc-fade{position:fixed;inset:0;background:#07121b;pointer-events:none;opacity:0;transition:opacity .28s ease;z-index:-1}
@media(prefers-reduced-motion:reduce){#julFinaleCine .fc-fade{transition:none}}
`;

function ensureOverlay() {
 let root = document.getElementById('julFinaleCine');
 if (!root) {
  root = document.createElement('div');
  root.id = 'julFinaleCine';
  root.hidden = true;
  root.innerHTML = `<style>${css}</style><div class="fc-fade"></div><div class="fc-bar fc-top"><span class="fc-tag"></span><button type="button" class="fc-skip" aria-label="Hoppa över filmsekvens">Hoppa över</button></div><div class="fc-bar fc-bottom"><span class="fc-caption"></span></div>`;
  document.body.append(root);
 }
 return {
  root,
  fade: root.querySelector('.fc-fade'),
  tag: root.querySelector('.fc-tag'),
  caption: root.querySelector('.fc-caption'),
  skipBtn: root.querySelector('.fc-skip')
 };
}

function makeCineAudio() {
 let ctx = null;
 const ensure = () => {
  try {
   if (typeof window === 'undefined') return null;
   const AC = window.AudioContext || window.webkitAudioContext;
   if (!AC) return null;
   if (!ctx) ctx = new AC();
   if (ctx.state === 'suspended') ctx.resume().catch(() => {});
   return ctx;
  } catch { return null; }
 };
 const tone = (freq, dur, type = 'triangle', gain = 0.08, delay = 0, slideTo = null) => {
  const c = ensure(); if (!c) return;
  try {
   const t = c.currentTime + delay;
   const o = c.createOscillator(), g = c.createGain();
   o.type = type; o.frequency.setValueAtTime(freq, t);
   if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
   g.gain.setValueAtTime(gain, t);
   g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   o.connect(g).connect(c.destination);
   o.start(t); o.stop(t + dur + 0.02);
  } catch {}
 };
 const noiseBurst = (dur = 0.14, freq = 1000, gain = 0.09) => {
  const c = ensure(); if (!c) return;
  try {
   const len = Math.max(2, Math.floor(c.sampleRate * dur));
   const buf = c.createBuffer(1, len, c.sampleRate);
   const d = buf.getChannelData(0);
   for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
   const src = c.createBufferSource(); src.buffer = buf;
   const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
   const g = c.createGain(); g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
   src.connect(f).connect(g).connect(c.destination); src.start();
  } catch {}
 };
 return {
  step: () => noiseBurst(0.11, 780, 0.05),
  paper: () => noiseBurst(0.28, 1900, 0.06),
  hammer: () => { tone(190, 0.09, 'square', 0.065, 0, 95); noiseBurst(0.07, 1400, 0.06); },
  boing: () => tone(240, 0.28, 'sine', 0.08, 0, 520),
  clunk: () => { tone(150, 0.18, 'triangle', 0.09, 0, 62); noiseBurst(0.16, 520, 0.08); },
  snap: () => tone(520, 0.08, 'triangle', 0.07, 0, 880),
  twinkle: (i = 0) => tone(740 + i * 95, 0.22, 'sine', 0.045),
  fanfare: () => {
   [392, 523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => tone(hz, i === 4 ? 0.95 : 0.42, 'triangle', 0.075, i * 0.12));
  },
  dispose: () => { try { ctx?.close?.().catch?.(() => {}); } catch {} ctx = null; }
 };
}

function getDanJoints(danRoot) {
 return {
  legL: danRoot?.getObjectByName?.('Left leg') || null,
  legR: danRoot?.getObjectByName?.('Right leg') || null,
  armL: danRoot?.getObjectByName?.('Left arm') || null,
  armR: danRoot?.getObjectByName?.('Right arm') || null,
  torso: danRoot?.getObjectByName?.('Torso') || null,
  head: danRoot?.getObjectByName?.('Head') || null
 };
}

function poseDanWalk(joints, phase, speed = 1) {
 const s = Math.sin(phase) * speed;
 if (joints.legL) joints.legL.rotation.x = s * 0.48;
 if (joints.legR) joints.legR.rotation.x = -s * 0.48;
 if (joints.armL) { joints.armL.rotation.x = -s * 0.42; joints.armL.rotation.z = -0.14; }
 if (joints.armR) { joints.armR.rotation.x = s * 0.42; joints.armR.rotation.z = 0.14; }
 if (joints.torso) joints.torso.position.y = 26.5 + Math.abs(Math.cos(phase)) * 1.15 * speed;
}

function resetDanPose(joints) {
 if (joints.legL) joints.legL.rotation.set(0, 0, 0);
 if (joints.legR) joints.legR.rotation.set(0, 0, 0);
 if (joints.armL) joints.armL.rotation.set(-0.06, 0, -0.14);
 if (joints.armR) joints.armR.rotation.set(-0.06, 0, 0.14);
 if (joints.torso) joints.torso.position.y = 26.5;
}

function saveCamera(camera) {
 return {
  pos: camera.position.clone(),
  quat: camera.quaternion.clone(),
  left: camera.left, right: camera.right,
  top: camera.top, bottom: camera.bottom,
  near: camera.near, far: camera.far
 };
}

function restoreCamera(camera, snap) {
 if (!snap) return;
 camera.position.copy(snap.pos);
 camera.quaternion.copy(snap.quat);
 camera.left = snap.left; camera.right = snap.right;
 camera.top = snap.top; camera.bottom = snap.bottom;
 camera.near = snap.near; camera.far = snap.far;
 camera.updateProjectionMatrix?.();
 camera.updateMatrixWorld?.();
}

function setOrthoShot(camera, cx, cy, cz, span, angleX = 125, distY = 480) {
 const ww = (typeof window !== 'undefined' && window.innerWidth) || 1280;
 const hh = (typeof window !== 'undefined' && window.innerHeight) || 720;
 const aspect = ww / Math.max(1, hh);
 camera.left = -span * aspect / 2;
 camera.right = span * aspect / 2;
 camera.top = span / 2;
 camera.bottom = -span / 2;
 camera.near = -2500;
 camera.far = 6500;
 camera.position.set(cx + angleX, cy + distY, cz + distY * 1.18);
 camera.lookAt(cx, cy, cz);
 camera.updateProjectionMatrix?.();
 camera.updateMatrixWorld?.();
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };

/* -------------------------------------------------------------------------
 * 1) Edited multi-shot travel cinematic: Dan + Player walk from the NE bend
 *    through Alfta to the white house across the street from Interflora.
 *    Duration: 9.2 seconds. Every coordinate verified unblocked via routes.
 * ------------------------------------------------------------------------- */
const TRAVEL_SHOTS = [
 {
  start: 0, end: 3.1,
  caption: 'På väg genom Alfta...',
  danA: [2495, -2365], danB: [2340, -2200],
  plrA: [2460, -2340], plrB: [2305, -2175],
  spanA: 420, spanB: 360, angle: 95, distY: 420
 },
 {
  start: 3.1, end: 6.1,
  caption: 'Längs Långgatan mot det vita huset...',
  danA: [880, 650], danB: [650, 650],
  plrA: [850, 685], plrB: [620, 685],
  spanA: 430, spanB: 390, angle: -110, distY: 440
 },
 {
  start: 6.1, end: 9.2,
  caption: 'Framme hos Dan — mittemot Interflora!',
  danA: [-240, -275], danB: [FAMILY_HOUSE_LOC.danWaitPos.x, FAMILY_HOUSE_LOC.danWaitPos.z],
  plrA: [-200, -290], plrB: [FAMILY_HOUSE_LOC.playerSpot.x, FAMILY_HOUSE_LOC.playerSpot.z],
  spanA: 460, spanB: 380, angle: 85, distY: 430
 }
];

export function createTravelCinematic(T, scene, camera, { dan, avatar, playerUpdate = () => {}, onFinish = () => {} } = {}) {
 let running = false, elapsed = 0, lastStep = -1, lastShot = -1, finished = false;
 let camSnap = null, ui = null, audio = null, joints = null;
 const duration = TRAVEL_SHOTS[TRAVEL_SHOTS.length - 1].end;

 const onSkipClick = () => skip();

 function finish() {
  if (!running && finished) return;
  running = false; finished = true;
  if (dan?.root) {
   dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z);
   dan.root.rotation.y = Math.atan2(
    FAMILY_HOUSE_LOC.playerSpot.x - FAMILY_HOUSE_LOC.danWaitPos.x,
    FAMILY_HOUSE_LOC.playerSpot.z - FAMILY_HOUSE_LOC.danWaitPos.z
   );
   dan.root.visible = true;
   resetDanPose(joints);
  }
  if (avatar) {
   avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
   avatar.rotation.y = Math.atan2(
    FAMILY_HOUSE_LOC.danWaitPos.x - FAMILY_HOUSE_LOC.playerSpot.x,
    FAMILY_HOUSE_LOC.danWaitPos.z - FAMILY_HOUSE_LOC.playerSpot.z
   );
  }
  playerUpdate(0, 0, 0.016);
  restoreCamera(camera, camSnap);
  if (ui) {
   ui.skipBtn?.removeEventListener?.('click', onSkipClick);
   ui.root.hidden = true;
  }
  audio?.dispose(); audio = null;
  onFinish({ skipped: elapsed < duration });
 }

 function start() {
  if (running) return false;
  running = true; finished = false; elapsed = 0; lastStep = -1; lastShot = -1;
  camSnap = saveCamera(camera);
  joints = getDanJoints(dan?.root);
  if (typeof document !== 'undefined') {
   ui = ensureOverlay();
   ui.tag.textContent = 'På väg med Dan';
   ui.caption.textContent = TRAVEL_SHOTS[0].caption;
   ui.fade.style.opacity = '0';
   ui.root.hidden = false;
   ui.skipBtn.addEventListener('click', onSkipClick);
  }
  audio = makeCineAudio();
  update(0, 0);
  return true;
 }

 function update(dt = 0.016, now = 0) {
  if (!running) return;
  elapsed += Math.max(0, dt);
  if (elapsed >= duration) { elapsed = duration; finish(); return; }

  const shotIdx = TRAVEL_SHOTS.findIndex(s => elapsed >= s.start && elapsed < s.end);
  const shot = TRAVEL_SHOTS[shotIdx >= 0 ? shotIdx : TRAVEL_SHOTS.length - 1];
  const localT = (elapsed - shot.start) / Math.max(0.001, shot.end - shot.start);
  const ease = smooth(localT);

  const changedShot = shotIdx !== lastShot;
  if (changedShot) {
   lastShot = shotIdx;
   if (ui) ui.caption.textContent = shot.caption;
  }
  // Brief soft fade cut at shot boundaries
  if (ui) {
   const cutEdge = Math.min(localT, 1 - localT);
   ui.fade.style.opacity = cutEdge < 0.09 && (shotIdx > 0 || localT > 0.5) ? String(clamp(1 - cutEdge / 0.09) * 0.85) : '0';
  }

  const dx = lerp(shot.danA[0], shot.danB[0], ease);
  const dz = lerp(shot.danA[1], shot.danB[1], ease);
  const px = lerp(shot.plrA[0], shot.plrB[0], ease);
  const pz = lerp(shot.plrA[1], shot.plrB[1], ease);

  if (dan?.root) {
   dan.root.visible = true;
   dan.root.position.set(dx, 0, dz);
   dan.root.rotation.y = Math.atan2(shot.danB[0] - shot.danA[0], shot.danB[1] - shot.danA[1]);
   poseDanWalk(joints, elapsed * 7.8, 1);
  }
  if (avatar) {
   const prevX = avatar.position.x, prevZ = avatar.position.z;
   avatar.position.set(px, 0, pz);
   const stepDx = !changedShot && dt > 0 ? px - prevX : (shot.plrB[0] - shot.plrA[0]) * 0.01;
   const stepDz = !changedShot && dt > 0 ? pz - prevZ : (shot.plrB[1] - shot.plrA[1]) * 0.01;
   playerUpdate(stepDx, stepDz, Math.max(0.01, dt));
  }

  const stepTick = Math.floor(elapsed / 0.42);
  if (stepTick > lastStep) { lastStep = stepTick; audio?.step(); }

  setOrthoShot(camera, (dx + px) * 0.5, 22, (dz + pz) * 0.5, lerp(shot.spanA, shot.spanB, ease), shot.angle, shot.distY);
 }

 function skip() {
  if (!running) return;
  finish();
 }

 function dispose() {
  if (running) finish();
  audio?.dispose(); audio = null;
 }

 return { start, update, skip, dispose, get active() { return running; }, get duration() { return duration; } };
}

/* -------------------------------------------------------------------------
 * 2) 29.5-second rooftop construction montage for Julskinkekanon 3000.
 *    Shot 1 (0–5s): Dan unfolds the ridiculous illustrated blueprint.
 *    Shot 2 (5–11s): Player tosses parts up; pallet, legs & tires pop on.
 *    Shot 3 (11–18s): Barrel + shovel lever wobble humorously with snow burst!
 *    Shot 4 (18–24s): Household props snap on + frozen julskinka lands in muzzle!
 *    Shot 5 (24–29.5s): Fairy lights twinkle on, sweeping reveal + triumphant chord!
 * ------------------------------------------------------------------------- */
const BUILD_DURATION = 29.5;

export function createConstructionCinematic(T, scene, camera, { dan, avatar, cannon, onFinish = () => {} } = {}) {
 let running = false, elapsed = 0, finished = false;
 let camSnap = null, ui = null, audio = null, joints = null;
 let blueprintMesh = null, tossProps = [], puffs = null, pPos = null, pVel = null, pAge = null;
 let stageFlags = {};
 const PCOUNT = 90;
 const roof = FAMILY_HOUSE_LOC.roofPos;
 const onSkipClick = () => skip();

 function spawnSnowBurst(ox, oy, oz, count = 32) {
  if (!pPos || !pVel || !pAge) return;
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = ox + (Math.random() - 0.5) * 44;
   pPos[k * 3 + 1] = oy + Math.random() * 14;
   pPos[k * 3 + 2] = oz + (Math.random() - 0.5) * 32;
   pVel[k * 3] = (Math.random() - 0.5) * 150;
   pVel[k * 3 + 1] = 85 + Math.random() * 130;
   pVel[k * 3 + 2] = (Math.random() - 0.5) * 150;
   pAge[k] = 0.01;
  }
 }

 function createFx() {
  // Blueprint plane held up by Dan during Shot 1
  if (typeof document !== 'undefined' && T.CanvasTexture && T.PlaneGeometry) {
   const bpTex = makeBlueprintTexture(T);
   const bpGeo = new T.PlaneGeometry(58, 36);
   const bpMat = new T.MeshBasicMaterial({ map: bpTex, side: T.DoubleSide });
   blueprintMesh = new T.Mesh(bpGeo, bpMat);
   blueprintMesh.position.set(FAMILY_HOUSE_LOC.danWaitPos.x + 12, 48, FAMILY_HOUSE_LOC.danWaitPos.z + 10);
   blueprintMesh.visible = false;
   scene.add(blueprintMesh);
  }
  // Small tumbling prop silhouettes tossed from player toward roof during Shot 2 & 4
  const propColors = ['#b58d58', '#c43238', '#c4653f', '#ecc138', '#2666a8', '#c97b6d'];
  tossProps = propColors.map(col => {
   const m = new T.Mesh(new T.BoxGeometry(10, 8, 10), new T.MeshStandardMaterial({ color: col, roughness: 0.6 }));
   m.visible = false;
   scene.add(m);
   return m;
  });
  // Pooled snow bursts
  pPos = new Float32Array(PCOUNT * 3);
  pVel = new Float32Array(PCOUNT * 3);
  pAge = new Float32Array(PCOUNT);
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage?.(T.DynamicDrawUsage) || new T.BufferAttribute(pPos, 3));
  puffs = new T.Points(pGeo, new T.PointsMaterial({ color: '#ffffff', size: 7, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: false }));
  puffs.frustumCulled = false;
  scene.add(puffs);
 }

 function cleanupFx() {
  if (blueprintMesh) { scene.remove(blueprintMesh); blueprintMesh = null; }
  for (const m of tossProps) scene.remove(m);
  tossProps = [];
  if (puffs) { scene.remove(puffs); puffs = null; }
  pPos = pVel = pAge = null;
 }

 function finish() {
  if (!running && finished) return;
  running = false; finished = true;
  if (cannon) {
   cannon.root.visible = true;
   cannon.root.rotation.set(0, 0.55, 0);
   cannon.setBuildProgress(1);
   cannon.setLightsOn(1);
  }
  if (dan?.root) {
   dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z);
   dan.root.rotation.y = 0.25;
   resetDanPose(joints);
  }
  if (avatar) {
   avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
  }
  cleanupFx();
  restoreCamera(camera, camSnap);
  if (ui) {
   ui.skipBtn?.removeEventListener?.('click', onSkipClick);
   ui.root.hidden = true;
  }
  audio?.dispose(); audio = null;
  onFinish({ skipped: elapsed < BUILD_DURATION });
 }

 function start() {
  if (running) return false;
  running = true; finished = false; elapsed = 0; stageFlags = {};
  camSnap = saveCamera(camera);
  joints = getDanJoints(dan?.root);
  if (cannon) {
   cannon.root.visible = true;
   cannon.root.position.set(roof.x, roof.y, roof.z);
   cannon.root.rotation.set(0, 0.55, 0);
   cannon.setBuildProgress(0);
   cannon.setLightsOn(0);
  }
  if (dan?.root) {
   dan.root.visible = true;
   dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z);
   dan.root.rotation.y = 0.35;
  }
  if (avatar) {
   avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
  }
  createFx();
  if (typeof document !== 'undefined') {
   ui = ensureOverlay();
   ui.tag.textContent = 'Takbygget';
   ui.caption.textContent = 'Dan vecklar ut sin ”helt vetenskapliga” ritning...';
   ui.fade.style.opacity = '0';
   ui.root.hidden = false;
   ui.skipBtn.addEventListener('click', onSkipClick);
  }
  audio = makeCineAudio();
  update(0, 0);
  return true;
 }

 function once(key, fn) { if (!stageFlags[key]) { stageFlags[key] = true; fn(); } }

 function update(dt = 0.016, now = 0) {
  if (!running) return;
  elapsed += Math.max(0, dt);
  if (elapsed >= BUILD_DURATION) { elapsed = BUILD_DURATION; finish(); return; }

  const t = elapsed;
  // Animate snow puffs
  if (puffs && pPos && pVel && pAge) {
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue;
    pAge[i] += dt;
    const k = i * 3;
    pVel[k + 1] -= 250 * dt;
    pPos[k] += pVel[k] * dt;
    pPos[k + 1] += pVel[k + 1] * dt;
    pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < roof.y - 40) pAge[i] = 0;
   }
   puffs.geometry.attributes.position.needsUpdate = true;
  }

  // Shot 1: Blueprint unfold (0–5 s)
  if (t < 5) {
   once('s1', () => { audio?.paper(); });
   if (blueprintMesh) {
    blueprintMesh.visible = true;
    const open = smooth(t / 1.1);
    blueprintMesh.scale.set(Math.max(0.05, open), Math.max(0.05, open), 1);
    blueprintMesh.rotation.y = 0.28 + Math.sin(t * 2.2) * 0.08;
   }
   if (joints?.armR) { joints.armR.rotation.x = -1.25; joints.armR.rotation.z = 0.35; }
   if (joints?.armL) { joints.armL.rotation.x = -1.25; joints.armL.rotation.z = -0.35; }
   if (cannon) cannon.setBuildProgress(0);
   setOrthoShot(camera, FAMILY_HOUSE_LOC.danWaitPos.x + 15, 36, FAMILY_HOUSE_LOC.danWaitPos.z + 10, lerp(310, 260, smooth(t / 5)), 95, 290);
   return;
  }

  if (blueprintMesh) blueprintMesh.visible = false;

  // Shot 2: Base chassis + tossing props onto the roof (5–11 s)
  if (t < 11) {
   const u = (t - 5) / 6;
   once('s2', () => { ui && (ui.caption.textContent = 'Lastpall, möbelben och gamla bildäck åker upp på taket!'); audio?.hammer(); });
   if (t > 7.2 && !stageFlags.h2) { stageFlags.h2 = true; audio?.hammer(); spawnSnowBurst(roof.x, roof.y + 12, roof.z, 26); }
   if (t > 9.0 && !stageFlags.h3) { stageFlags.h3 = true; audio?.snap(); spawnSnowBurst(roof.x, roof.y + 18, roof.z, 22); }
   tossProps.forEach((m, i) => {
    const pt = ((u * 2.2) - i * 0.22);
    m.visible = pt > 0 && pt < 1;
    if (m.visible) {
     m.position.set(
      lerp(FAMILY_HOUSE_LOC.playerSpot.x, roof.x, pt),
      lerp(36, roof.y + 18, pt) + Math.sin(pt * Math.PI) * 95,
      lerp(FAMILY_HOUSE_LOC.playerSpot.z, roof.z, pt)
     );
     m.rotation.set(pt * 5, pt * 4, i);
    }
   });
   if (cannon) cannon.setBuildProgress(lerp(0.02, 0.28, smooth(u)));
   if (joints?.armR) joints.armR.rotation.x = -1.6 + Math.sin(t * 9) * 0.45;
   setOrthoShot(camera, lerp(FAMILY_HOUSE_LOC.danWaitPos.x, roof.x, 0.58), 52, lerp(FAMILY_HOUSE_LOC.danWaitPos.z, roof.z, 0.58), lerp(430, 340, smooth(u)), 135, 340);
   return;
  }

  tossProps.forEach(m => { m.visible = false; });

  // Shot 3: Barrel mounts + comical wobble setback & snow puff! (11–18 s)
  if (t < 18) {
   const u = (t - 11) / 7;
   once('s3', () => { ui && (ui.caption.textContent = 'Blomsterkruka, innebandyklubbor och elastisk binda — hoppsan!'); audio?.boing(); });
   if (t > 13.8 && !stageFlags.wobble) {
    stageFlags.wobble = true;
    audio?.clunk();
    spawnSnowBurst(roof.x, roof.y + 38, roof.z, 46);
    if (ui) ui.caption.textContent = 'Oj! Den vickade lite... lite mer tejp bara!';
   }
   if (t > 15.8 && !stageFlags.fix) { stageFlags.fix = true; audio?.hammer(); }
   if (cannon) {
    cannon.setBuildProgress(lerp(0.28, 0.54, smooth(u)));
    // Humorous recoil wobble during setback!
    const wob = t > 13.6 && t < 16.0 ? Math.sin((t - 13.6) * 18) * 0.14 * Math.exp(-(t - 13.6) * 1.1) : 0;
    cannon.root.rotation.set(wob, 0.55 + Math.sin(u * 3) * 0.04, wob * 1.4);
   }
   setOrthoShot(camera, roof.x, roof.y + 32, roof.z, lerp(310, 260, smooth(u)), -110 + u * 80, 280);
   return;
  }

  // Shot 4: Household props snap on + Fryst julskinka drops into muzzle! (18–24 s)
  if (t < 24) {
   const u = (t - 18) / 6;
   once('s4', () => { ui && (ui.caption.textContent = 'Pizzaspade, kavel, verktygslåda... och kronan på verket!'); audio?.snap(); });
   if (t > 20.6 && !stageFlags.ham) {
    stageFlags.ham = true;
    audio?.boing();
    spawnSnowBurst(roof.x, roof.y + 60, roof.z, 40);
    if (ui) ui.caption.textContent = 'En fryst julskinka i mynningen!';
   }
   if (cannon) {
    cannon.root.rotation.set(0, 0.55, 0);
    cannon.setBuildProgress(lerp(0.54, 0.85, smooth(u)));
   }
   setOrthoShot(camera, roof.x, roof.y + 42, roof.z, lerp(270, 240, smooth(u)), lerp(140, 40, smooth(u)), 255);
   return;
  }

  // Shot 5: Lights illuminate & dramatic sweeping reveal! (24–29.5 s)
  const u = (t - 24) / 5.5;
  once('s5', () => {
   ui && (ui.caption.textContent = 'JULSKINKEKANON 3000 är redo! Nu ska Nabban få smaka på julen!');
   audio?.fanfare();
   spawnSnowBurst(roof.x, roof.y + 52, roof.z, 48);
  });
  const twinkleTick = Math.floor(u * 6);
  if (twinkleTick > (stageFlags.tw || -1) && twinkleTick < 5) {
   stageFlags.tw = twinkleTick;
   audio?.twinkle(twinkleTick);
  }
  if (cannon) {
   cannon.setBuildProgress(lerp(0.85, 1, smooth(clamp(u * 2))));
   cannon.setLightsOn(smooth(clamp(u * 1.45)));
   cannon.update(now || elapsed * 1000);
  }
  const orbit = lerp(-0.55, 0.72, smooth(u));
  setOrthoShot(camera, roof.x, roof.y + 38, roof.z, lerp(240, 355, smooth(u)), Math.sin(orbit) * 260, lerp(240, 370, smooth(u)));
 }

 function skip() {
  if (!running) return;
  finish();
 }

 function dispose() {
  if (running) finish();
  cleanupFx();
  audio?.dispose(); audio = null;
 }

 return { start, update, skip, dispose, get active() { return running; }, get duration() { return BUILD_DURATION; } };
}
