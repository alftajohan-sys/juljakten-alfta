/* Juljakten i Alfta — v3.68:
   - Corrected travel cinematic: Rescue (NE bend) → Hemköp → Interflora → white house across from Interflora (NO ICA).
   - Rooftop construction cinematic: Blueprint at ground level → brief animated ladder climb onto the roof
     → BOTH Dan and the player physically stand on the roof slope beside Julskinkekanon 3000. */

import { FAMILY_HOUSE_LOC, makeBlueprintTexture } from './ham-cannon-v3.js';

const css = `
#julFinaleCine{position:fixed;inset:0;z-index:10020;pointer-events:none;font:15px/1.4 system-ui,sans-serif;color:#fff4df;display:flex;flex-direction:column;justify-content:space-between}
#julFinaleCine[hidden],#julFinaleCine [hidden]{display:none!important}
#julFinaleCine .fc-bar{position:relative;z-index:4;height:clamp(34px,7.5vh,68px);background:linear-gradient(180deg,#08131ce6,#08131c90);display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,3vw,30px);pointer-events:auto}
#julFinaleCine .fc-bar.fc-bottom{background:linear-gradient(0deg,#08131ceb,#08131c7a);justify-content:center;min-height:clamp(54px,11vh,86px);padding:8px 18px;text-align:center}
#julFinaleCine .fc-tag{font:750 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#f3d28f;opacity:.92}
#julFinaleCine .fc-skip{appearance:none;cursor:pointer;background:#10222dcc;color:#fff4df;border:1px solid #f0d7a066;border-radius:9px;padding:8px 14px;font:700 13px/1 system-ui,sans-serif;touch-action:manipulation}
#julFinaleCine .fc-skip:hover{background:#1b3847}
#julFinaleCine .fc-caption{max-width:780px;font-size:clamp(14px,2vw,18px);font-weight:600;color:#fff7e6;text-shadow:0 2px 8px #000}
#julFinaleCine .fc-fade{position:fixed;inset:0;background:#07121b;pointer-events:none;opacity:0;transition:opacity .28s ease;z-index:2}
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
   if (typeof window === 'undefined' || window.__julAudio?.isMuted?.()) return null;
   const bus = window.__julAudio?.getBus?.();
   if (bus?.ctx) return bus.ctx;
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
   g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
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
  climb: () => tone(210, 0.08, 'triangle', 0.05, 0, 260),
  hammer: () => { tone(190, 0.09, 'square', 0.065, 0, 95); noiseBurst(0.07, 1400, 0.06); },
  boing: () => tone(240, 0.28, 'sine', 0.08, 0, 520),
  clunk: () => { tone(150, 0.18, 'triangle', 0.09, 0, 62); noiseBurst(0.16, 520, 0.08); },
  snap: () => tone(520, 0.08, 'triangle', 0.07, 0, 880),
  twinkle: (i = 0) => tone(740 + i * 95, 0.22, 'sine', 0.045),
  fanfare: () => { [392, 523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => tone(hz, i === 4 ? 0.95 : 0.42, 'triangle', 0.075, i * 0.12)); },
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
 return { pos: camera.position.clone(), quat: camera.quaternion.clone(), left: camera.left, right: camera.right, top: camera.top, bottom: camera.bottom, near: camera.near, far: camera.far };
}
function restoreCamera(camera, snap) {
 if (!snap) return;
 camera.position.copy(snap.pos); camera.quaternion.copy(snap.quat);
 camera.left = snap.left; camera.right = snap.right; camera.top = snap.top; camera.bottom = snap.bottom;
 camera.near = snap.near; camera.far = snap.far;
 camera.updateProjectionMatrix?.(); camera.updateMatrixWorld?.();
}
function setOrthoShot(camera, cx, cy, cz, span, angleX = 125, distY = 460) {
 const ww = (typeof window !== 'undefined' && window.innerWidth) || 1280;
 const hh = (typeof window !== 'undefined' && window.innerHeight) || 720;
 const aspect = ww / Math.max(1, hh);
 camera.left = -span * aspect / 2; camera.right = span * aspect / 2;
 camera.top = span / 2; camera.bottom = -span / 2;
 camera.near = -2500; camera.far = 6500;
 camera.position.set(cx + angleX, cy + distY, cz + distY * 1.18);
 camera.lookAt(cx, cy, cz);
 camera.updateProjectionMatrix?.(); camera.updateMatrixWorld?.();
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };

/* Geographically accurate walking journey:
   Rescue (NE snow bend) → Hemköp → Interflora → white house across from Interflora.
   All 4 shots verified 0 blocked samples against v367.html's blocked(). NO ICA! */
export const TRAVEL_SHOTS = [
 {
  start: 0, end: 2.8,
  landmark: 'rescue',
  caption: 'På väg genom snön från nordost...',
  danA: [2495, -2365], danB: [2340, -2195],
  plrA: [2460, -2340], plrB: [2305, -2170],
  spanA: 420, spanB: 365, angle: 95, distY: 420
 },
 {
  start: 2.8, end: 6.0,
  landmark: 'hemkop',
  caption: 'Förbi Hemköp mot centrum...',
  danA: [220, -1290], danB: [-180, -1290],
  plrA: [220, -1255], plrB: [-180, -1255],
  spanA: 540, spanB: 500, angle: -80, distY: 470
 },
 {
  start: 6.0, end: 8.8,
  landmark: 'interflora',
  caption: 'Förbi Interflora...',
  danA: [-150, -385], danB: [-360, -385],
  plrA: [-150, -355], plrB: [-360, -355],
  spanA: 520, spanB: 480, angle: 90, distY: 460
 },
 {
  start: 8.8, end: 11.2,
  landmark: 'familyhouse',
  caption: 'Framme vid det vita huset mittemot Interflora!',
  danA: [-333, -385], danB: [FAMILY_HOUSE_LOC.danWaitPos.x, FAMILY_HOUSE_LOC.danWaitPos.z],
  plrA: [-295, -355], plrB: [FAMILY_HOUSE_LOC.playerSpot.x, FAMILY_HOUSE_LOC.playerSpot.z],
  spanA: 450, spanB: 380, angle: 85, distY: 430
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
   dan.root.rotation.y = Math.atan2(FAMILY_HOUSE_LOC.playerSpot.x - FAMILY_HOUSE_LOC.danWaitPos.x, FAMILY_HOUSE_LOC.playerSpot.z - FAMILY_HOUSE_LOC.danWaitPos.z);
   dan.root.visible = true; resetDanPose(joints);
  }
  if (avatar) {
   avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
   avatar.rotation.y = Math.atan2(FAMILY_HOUSE_LOC.danWaitPos.x - FAMILY_HOUSE_LOC.playerSpot.x, FAMILY_HOUSE_LOC.danWaitPos.z - FAMILY_HOUSE_LOC.playerSpot.z);
  }
  playerUpdate(0, 0, 0.016);
  restoreCamera(camera, camSnap);
  if (ui) { ui.skipBtn?.removeEventListener?.('click', onSkipClick); ui.root.hidden = true; }
  audio?.dispose(); audio = null;
  onFinish({ skipped: elapsed < duration });
 }
 function start() {
  if (running) return false;
  running = true; finished = false; elapsed = 0; lastStep = -1; lastShot = -1;
  camSnap = saveCamera(camera); joints = getDanJoints(dan?.root);
  if (typeof document !== 'undefined') {
   ui = ensureOverlay(); ui.tag.textContent = 'På väg med Dan'; ui.caption.textContent = TRAVEL_SHOTS[0].caption;
   ui.fade.style.opacity = '0'; ui.root.hidden = false; ui.skipBtn.addEventListener('click', onSkipClick);
  }
  audio = makeCineAudio(); update(0, 0); return true;
 }
 function update(dt = 0.016) {
  if (!running) return;
  elapsed += Math.max(0, dt);
  if (elapsed >= duration) { elapsed = duration; finish(); return; }
  const shotIdx = TRAVEL_SHOTS.findIndex(s => elapsed >= s.start && elapsed < s.end);
  const shot = TRAVEL_SHOTS[shotIdx >= 0 ? shotIdx : TRAVEL_SHOTS.length - 1];
  const localT = (elapsed - shot.start) / Math.max(0.001, shot.end - shot.start);
  const ease = smooth(localT);
  const changedShot = shotIdx !== lastShot;
  if (changedShot) { lastShot = shotIdx; if (ui) ui.caption.textContent = shot.caption; }
  if (ui) {
   const cutEdge = Math.min(localT, 1 - localT);
   ui.fade.style.opacity = cutEdge < 0.09 && (shotIdx > 0 || localT > 0.5) ? String(clamp(1 - cutEdge / 0.09) * 0.85) : '0';
  }
  const dx = lerp(shot.danA[0], shot.danB[0], ease), dz = lerp(shot.danA[1], shot.danB[1], ease);
  const px = lerp(shot.plrA[0], shot.plrB[0], ease), pz = lerp(shot.plrA[1], shot.plrB[1], ease);
  if (dan?.root) {
   dan.root.visible = true; dan.root.position.set(dx, 0, dz);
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
 function skip() { if (!running) return; finish(); }
 function dispose() { if (running) finish(); audio?.dispose(); audio = null; }
 return { start, update, skip, dispose, get active() { return running; }, get duration() { return duration; } };
}

/* Simple wooden ladder leaning up against the white house's north eave during build montage. */
function makeLadder(T) {
 const g = new T.Group(); g.name = 'roof-ladder';
 const mWood = new T.MeshStandardMaterial({ color: '#b88953', roughness: 0.85 });
 for (const sx of [-6, 6]) {
  const rail = new T.Mesh(new T.BoxGeometry(1.8, 66, 2.2), mWood);
  rail.position.set(sx, 33, 0); g.add(rail);
 }
 for (let y = 8; y <= 60; y += 8) {
  const rung = new T.Mesh(new T.BoxGeometry(12, 1.4, 1.6), mWood);
  rung.position.set(0, y, 0); g.add(rung);
 }
 g.position.set(-228, 0, -196);
 g.rotation.x = 0.28; // leans neatly onto north eave at z=-180, y≈56
 return g;
}

const BUILD_DURATION = 30.5;

export function createConstructionCinematic(T, scene, camera, { dan, avatar, cannon, onFinish = () => {} } = {}) {
 let running = false, elapsed = 0, finished = false;
 let camSnap = null, ui = null, audio = null, joints = null;
 let blueprintMesh = null, ladderMesh = null, tossProps = [], puffs = null, pPos = null, pVel = null, pAge = null;
 let stageFlags = {};
 const PCOUNT = 90;
 const roof = FAMILY_HOUSE_LOC.roofPos;
 const danRoof = FAMILY_HOUSE_LOC.danRoofPos;
 const plrRoof = FAMILY_HOUSE_LOC.playerRoofPos;
 const onSkipClick = () => skip();

 function spawnSnowBurst(ox, oy, oz, count = 32) {
  if (!pPos || !pVel || !pAge) return;
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = ox + (Math.random() - 0.5) * 44; pPos[k * 3 + 1] = oy + Math.random() * 14; pPos[k * 3 + 2] = oz + (Math.random() - 0.5) * 32;
   pVel[k * 3] = (Math.random() - 0.5) * 150; pVel[k * 3 + 1] = 85 + Math.random() * 130; pVel[k * 3 + 2] = (Math.random() - 0.5) * 150;
   pAge[k] = 0.01;
  }
 }
 function createFx() {
  if (typeof document !== 'undefined' && T.CanvasTexture && T.PlaneGeometry) {
   blueprintMesh = new T.Mesh(new T.PlaneGeometry(58, 36), new T.MeshBasicMaterial({ map: makeBlueprintTexture(T), side: T.DoubleSide }));
   blueprintMesh.position.set(FAMILY_HOUSE_LOC.danWaitPos.x + 12, 48, FAMILY_HOUSE_LOC.danWaitPos.z + 10);
   blueprintMesh.visible = false; scene.add(blueprintMesh);
  }
  ladderMesh = makeLadder(T); ladderMesh.visible = false; scene.add(ladderMesh);
  const propColors = ['#b58d58', '#c43238', '#c4653f', '#ecc138', '#2666a8', '#c97b6d'];
  tossProps = propColors.map(col => {
   const m = new T.Mesh(new T.BoxGeometry(10, 8, 10), new T.MeshStandardMaterial({ color: col, roughness: 0.6 }));
   m.visible = false; scene.add(m); return m;
  });
  pPos = new Float32Array(PCOUNT * 3); pVel = new Float32Array(PCOUNT * 3); pAge = new Float32Array(PCOUNT);
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage?.(T.DynamicDrawUsage) || new T.BufferAttribute(pPos, 3));
  puffs = new T.Points(pGeo, new T.PointsMaterial({ color: '#ffffff', size: 7, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: false }));
  puffs.frustumCulled = false; scene.add(puffs);
 }
 function cleanupFx() {
  if (blueprintMesh) { scene.remove(blueprintMesh); blueprintMesh = null; }
  if (ladderMesh) { scene.remove(ladderMesh); ladderMesh = null; }
  for (const m of tossProps) scene.remove(m); tossProps = [];
  if (puffs) { scene.remove(puffs); puffs = null; }
  pPos = pVel = pAge = null;
 }
 function placeBothOnRoof() {
  if (dan?.root) {
   dan.root.visible = true;
   dan.root.position.set(danRoof.x, danRoof.y, danRoof.z);
   dan.root.rotation.y = Math.atan2(roof.x - danRoof.x, roof.z - danRoof.z);
  }
  if (avatar) {
   avatar.position.set(plrRoof.x, plrRoof.y, plrRoof.z);
   avatar.rotation.y = Math.atan2(roof.x - plrRoof.x, roof.z - plrRoof.z);
  }
 }
 function finish() {
  if (!running && finished) return;
  running = false; finished = true;
  if (cannon) {
   cannon.root.visible = true;
   cannon.root.position.set(roof.x, roof.y, roof.z);
   cannon.root.rotation.set(0, 0, 0);
   cannon.setBuildProgress(1); cannon.setLightsOn(1);
  }
  // Keep BOTH characters physically on the roof ready for the final shot prep!
  placeBothOnRoof();
  resetDanPose(joints);
  cleanupFx();
  restoreCamera(camera, camSnap);
  if (ui) { ui.skipBtn?.removeEventListener?.('click', onSkipClick); ui.root.hidden = true; }
  audio?.dispose(); audio = null;
  onFinish({ skipped: elapsed < BUILD_DURATION });
 }
 function start() {
  if (running) return false;
  running = true; finished = false; elapsed = 0; stageFlags = {};
  camSnap = saveCamera(camera); joints = getDanJoints(dan?.root);
  if (cannon) {
   cannon.root.visible = true;
   cannon.root.position.set(roof.x, roof.y, roof.z);
   cannon.root.rotation.set(0, 0, 0);
   cannon.setBuildProgress(0); cannon.setLightsOn(0);
  }
  if (dan?.root) { dan.root.visible = true; dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z); dan.root.rotation.y = 0.35; }
  if (avatar) avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
  createFx();
  if (typeof document !== 'undefined') {
   ui = ensureOverlay(); ui.tag.textContent = 'Takbygget';
   ui.caption.textContent = 'Dan vecklar ut sin ”helt vetenskapliga” ritning...';
   ui.fade.style.opacity = '0'; ui.root.hidden = false;
   ui.skipBtn.addEventListener('click', onSkipClick);
  }
  audio = makeCineAudio(); update(0, 0); return true;
 }
 function once(k, fn) { if (!stageFlags[k]) { stageFlags[k] = true; fn(); } }
 function update(dt = 0.016, now = 0) {
  if (!running) return;
  elapsed += Math.max(0, dt);
  if (elapsed >= BUILD_DURATION) { elapsed = BUILD_DURATION; finish(); return; }
  const t = elapsed;

  if (puffs && pPos && pVel && pAge) {
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue; pAge[i] += dt; const k = i * 3;
    pVel[k + 1] -= 250 * dt; pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < roof.y - 40) pAge[i] = 0;
   }
   puffs.geometry.attributes.position.needsUpdate = true;
  }

  // Shot 1 (0–4.8s): Blueprint unfold at ground level
  if (t < 4.8) {
   once('s1', () => audio?.paper());
   if (blueprintMesh) {
    blueprintMesh.visible = true;
    const open = smooth(t / 1.1);
    blueprintMesh.scale.set(Math.max(0.05, open), Math.max(0.05, open), 1);
    blueprintMesh.rotation.y = 0.28 + Math.sin(t * 2.2) * 0.08;
   }
   if (joints?.armR) { joints.armR.rotation.x = -1.25; joints.armR.rotation.z = 0.35; }
   if (joints?.armL) { joints.armL.rotation.x = -1.25; joints.armL.rotation.z = -0.35; }
   if (cannon) cannon.setBuildProgress(0);
   setOrthoShot(camera, FAMILY_HOUSE_LOC.danWaitPos.x + 15, 36, FAMILY_HOUSE_LOC.danWaitPos.z + 10, lerp(310, 260, smooth(t / 4.8)), 95, 290);
   return;
  }
  if (blueprintMesh) blueprintMesh.visible = false;

  // Shot 2 (4.8–7.2s): Brief ladder transition up onto the snowy roof!
  if (t < 7.2) {
   const u = smooth((t - 4.8) / 2.4);
   once('climb', () => { if (ui) ui.caption.textContent = 'Upp på taket!'; audio?.climb(); });
   if (Math.floor((t - 4.8) * 3) > (stageFlags.cl || -1)) { stageFlags.cl = Math.floor((t - 4.8) * 3); audio?.climb(); }
   if (ladderMesh) ladderMesh.visible = true;
   if (dan?.root) {
    dan.root.position.set(lerp(-232, danRoof.x, u), lerp(4, danRoof.y, u), lerp(-198, danRoof.z, u));
    poseDanWalk(joints, (t - 4.8) * 10, 0.7);
   }
   if (avatar) {
    avatar.position.set(lerp(-222, plrRoof.x, u), lerp(0, plrRoof.y, u), lerp(-205, plrRoof.z, u));
   }
   setOrthoShot(camera, lerp(-228, roof.x - 18, u), lerp(28, roof.y + 18, u), lerp(-195, roof.z - 12, u), lerp(360, 320, u), 130, 310);
   return;
  }

  // Both characters are now physically standing flush on the roof beside the cannon!
  placeBothOnRoof();
  if (ladderMesh) ladderMesh.visible = true;

  // Shot 3 (7.2–12.5s): Base chassis & handing parts directly on the roof
  if (t < 12.5) {
   const u = (t - 7.2) / 5.3;
   once('s3', () => { ui && (ui.caption.textContent = 'Lastpall, möbelben och bildäck — rakt på taket!'); audio?.hammer(); });
   if (t > 9.0 && !stageFlags.h2) { stageFlags.h2 = true; audio?.hammer(); spawnSnowBurst(roof.x, roof.y + 12, roof.z, 26); }
   if (t > 10.8 && !stageFlags.h3) { stageFlags.h3 = true; audio?.snap(); spawnSnowBurst(roof.x, roof.y + 18, roof.z, 22); }
   tossProps.forEach((m, i) => {
    const pt = (u * 2.1) - i * 0.22;
    m.visible = pt > 0 && pt < 1;
    if (m.visible) {
     m.position.set(lerp(plrRoof.x, roof.x, pt), lerp(plrRoof.y + 28, roof.y + 18, pt) + Math.sin(pt * Math.PI) * 32, lerp(plrRoof.z, roof.z, pt));
     m.rotation.set(pt * 5, pt * 4, i);
    }
   });
   if (cannon) cannon.setBuildProgress(lerp(0.02, 0.28, smooth(u)));
   if (joints?.armR) joints.armR.rotation.x = -1.55 + Math.sin(t * 10) * 0.45;
   setOrthoShot(camera, roof.x - 18, roof.y + 16, roof.z - 14, lerp(310, 270, smooth(u)), 125, 290);
   return;
  }
  tossProps.forEach(m => { m.visible = false; });

  // Shot 4 (12.5–19.0s): Barrel aimed SOUTH + comical wobble setback & snow puff
  if (t < 19.0) {
   const u = (t - 12.5) / 6.5;
   once('s4', () => { ui && (ui.caption.textContent = 'Blomsterkruka riktad söderut mot Nabban!'); audio?.boing(); });
   if (t > 15.0 && !stageFlags.wobble) {
    stageFlags.wobble = true; audio?.clunk(); spawnSnowBurst(roof.x, roof.y + 38, roof.z, 46);
    if (ui) ui.caption.textContent = 'Oj! Den vickade lite... mer elastisk binda!';
   }
   if (t > 17.0 && !stageFlags.fix) { stageFlags.fix = true; audio?.hammer(); }
   if (cannon) {
    cannon.setBuildProgress(lerp(0.28, 0.54, smooth(u)));
    const wob = t > 14.8 && t < 17.2 ? Math.sin((t - 14.8) * 18) * 0.13 * Math.exp(-(t - 14.8) * 1.1) : 0;
    cannon.root.rotation.set(wob, 0, wob * 1.4);
   }
   if (joints?.armR) joints.armR.rotation.x = -1.35 + Math.sin(t * 8) * 0.35;
   setOrthoShot(camera, roof.x - 16, roof.y + 26, roof.z - 8, lerp(285, 245, smooth(u)), -95 + u * 65, 260);
   return;
  }

  // Shot 5 (19.0–25.0s): Household props snap on + frosted ham drops into hollow flowerpot!
  if (t < 25.0) {
   const u = (t - 19.0) / 6.0;
   once('s5', () => { ui && (ui.caption.textContent = 'Pizzaspade, kavel, verktygslåda... och kronan på verket!'); audio?.snap(); });
   if (t > 21.8 && !stageFlags.ham) {
    stageFlags.ham = true; audio?.boing(); spawnSnowBurst(roof.x, roof.y + 56, roof.z + 18, 40);
    if (ui) ui.caption.textContent = 'En fryst julskinka i den ihåliga krukan!';
   }
   if (cannon) { cannon.root.rotation.set(0, 0, 0); cannon.setBuildProgress(lerp(0.54, 0.85, smooth(u))); }
   setOrthoShot(camera, roof.x - 12, roof.y + 34, roof.z - 4, lerp(260, 235, smooth(u)), lerp(125, 45, smooth(u)), 245);
   return;
  }

  // Shot 6 (25.0–30.5s): Fairy lights illuminate & triumphant roof reveal
  const u = (t - 25.0) / 5.5;
  once('s6', () => {
   ui && (ui.caption.textContent = 'JULSKINKEKANON 3000 är redo på taket!');
   audio?.fanfare(); spawnSnowBurst(roof.x, roof.y + 50, roof.z, 48);
  });
  const tt = Math.floor(u * 6);
  if (tt > (stageFlags.tw || -1) && tt < 5) { stageFlags.tw = tt; audio?.twinkle(tt); }
  if (cannon) { cannon.setBuildProgress(lerp(0.85, 1, smooth(clamp(u * 2)))); cannon.setLightsOn(smooth(clamp(u * 1.45))); cannon.update(now || elapsed * 1000); }
  if (joints?.armR) { joints.armR.rotation.z = 2.25 + Math.sin(t * 6) * 0.2; }
  const orbit = lerp(-0.5, 0.65, smooth(u));
  setOrthoShot(camera, roof.x - 18, roof.y + 32, roof.z - 10, lerp(250, 345, smooth(u)), Math.sin(orbit) * 240, lerp(240, 355, smooth(u)));
 }
 function skip() { if (!running) return; finish(); }
 function dispose() { if (running) finish(); cleanupFx(); audio?.dispose(); audio = null; }
 return { start, update, skip, dispose, get active() { return running; }, get duration() { return BUILD_DURATION; } };
}
