/* Juljakten i Alfta — v4.05: Projektbanken Connected 3D Interior
   Authentic open-plan recreation of Projektbanken in Centrumhuset, Alfta.
   Lazy-loaded on entry; suspends overworld rendering while active and
   disposes all GPU resources, listeners and UI cleanly on exit. */

import { floatingStick, instantPress } from '../minigames/input-comfort-v1.js';
import { applyRendererQuality } from '../minigames/display-quality-v1.js';
import { LINDA_NAME, LINDA_DIALOGUE, LINDA_COLLIDER, createLindaNpc } from './linda-npc-v1.js';
export { LINDA_NAME, LINDA_DIALOGUE, LINDA_COLLIDER };

export const PROJEKTBANKEN_BOUNDS = Object.freeze({
 minX: -352,
 maxX: 352,
 minZ: -302,
 maxZ: 298
});

export const PROJEKTBANKEN_SPAWN = Object.freeze({
 x: -125,
 z: 228,
 yaw: Math.PI
});

export const PROJEKTBANKEN_EXIT_ZONE = Object.freeze({
 x: -165,
 z: 266,
 radius: 56
});

/* Reserved accessible foyer position for a future NPC interaction.
   No NPC, dialogue, prize redemption or date gating is rendered yet. */
export const PROJEKTBANKEN_NPC_ANCHOR = Object.freeze({
 x: -38,
 y: 0,
 z: 112,
 yaw: -0.25,
 interactRadius: 68,
 zone: 'foyer-terrazzo'
});

/* Fitted indoor colliders (x0, z0, x1, z1) & circles (cx, cz, r).
   Exported so automated QA can verify clear walkways and collision integrity. */
export const PROJEKTBANKEN_COLLIDERS = Object.freeze({
 boxes: Object.freeze([
  /* West exterior windowsill & radiator bench */
  [-360, -310, -334, 212],
  /* Glazed entrance vestibule enclosure (SW corner) */
  [-360, 206, -214, 310],
  /* Rear round wood table + chairs (NW terrazzo) */
  [-256, -242, -172, -162],
  /* Rectangular grey dining table + 6 chairs (W terrazzo) */
  [-264, -138, -166, 2],
  /* Front round wood table + 4 chairs (SW terrazzo) */
  [-258, 72, -172, 156],
  /* Tall dark high-top bar table + cream stools between columns */
  [54, -126, 130, -24],
  /* Kitchen base cabinets & counter along NE wall */
  [306, -264, 360, 18],
  /* Round wooden kitchen table + 4 chairs (NE carpet) */
  [184, -136, 266, -54],
  /* Far NE bistro table + 2 stools */
  [172, -298, 224, -256],
  /* Warm plywood partition + low wooden cubby shelving */
  [104, 178, 136, 304],
  /* Coat rack beside plywood partition */
  [86, 214, 108, 252],
  /* Black wingback armchair near entrance mat */
  [-92, 250, -40, 298],
  /* Lounge north sofa */
  [192, 126, 326, 174],
  /* Lounge south sofa */
  [192, 254, 326, 302],
  /* Lounge west armchair */
  [148, 190, 196, 240]
 ]),
 circles: Object.freeze([
  /* Two white cylindrical structural columns */
  [92, -148, 14],
  [92, -4, 14]
 ])
});

export function isProjektbankenBlocked(x, z, radius = 10) {
 if (
  x - radius < PROJEKTBANKEN_BOUNDS.minX ||
  x + radius > PROJEKTBANKEN_BOUNDS.maxX ||
  z - radius < PROJEKTBANKEN_BOUNDS.minZ ||
  z + radius > PROJEKTBANKEN_BOUNDS.maxZ
 ) {
  return true;
 }
 for (const [x0, z0, x1, z1] of PROJEKTBANKEN_COLLIDERS.boxes) {
  if (x + radius > x0 && x - radius < x1 && z + radius > z0 && z - radius < z1) {
   return true;
  }
 }
 for (const [cx, cz, r] of PROJEKTBANKEN_COLLIDERS.circles) {
  if (Math.hypot(x - cx, z - cz) < r + radius) {
   return true;
  }
 }
 if (Math.hypot(x - LINDA_COLLIDER.x, z - LINDA_COLLIDER.z) < LINDA_COLLIDER.r + radius) {
  return true;
 }
 return false;
}

const npcHooks = new Set();

export function registerProjektbankenNpcHook(handler) {
 if (typeof handler !== 'function') return () => {};
 npcHooks.add(handler);
 return () => npcHooks.delete(handler);
}

export function unregisterProjektbankenNpcHook(handler) {
 npcHooks.delete(handler);
}

/* ---------- Procedural Texture Builders (cleanly tracked for disposal) ---------- */

function makeCanvasTexture(T, w, h, draw, { repeatX = 1, repeatY = 1, nearest = false } = {}) {
 const cv = document.createElement('canvas');
 cv.width = w;
 cv.height = h;
 const ctx = cv.getContext('2d');
 draw(ctx, w, h);
 const tex = new T.CanvasTexture(cv);
 tex.colorSpace = T.SRGBColorSpace;
 tex.wrapS = tex.wrapT = T.RepeatWrapping;
 tex.repeat.set(repeatX, repeatY);
 if (nearest) {
  tex.magFilter = T.NearestFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
 }
 tex.anisotropy = 4;
 return tex;
}

function seededRand(seed) {
 let s = seed >>> 0;
 return () => {
  s = (s * 1664525 + 1013904223) >>> 0;
  return s / 4294967296;
 };
}

function createTerrazzoTexture(T) {
 return makeCanvasTexture(T, 512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#dcdad4';
  ctx.fillRect(0, 0, w, h);
  const rand = seededRand(40511);
  // Subtle speckled stone aggregates (charcoal, warm grey, cream, olive-slate)
  const palette = ['#2a2c2e', '#464a4d', '#686d6f', '#9a968c', '#c2beb4', '#eceae4', '#555d58'];
  for (let i = 0; i < 1600; i++) {
   const x = rand() * w;
   const y = rand() * h;
   const r = 1.1 + rand() * 3.8;
   ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
   ctx.beginPath();
   const sides = 4 + Math.floor(rand() * 3);
   for (let k = 0; k < sides; k++) {
    const a = (k / sides) * Math.PI * 2 + rand() * 0.5;
    const rad = r * (0.65 + rand() * 0.5);
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
   }
   ctx.closePath();
   ctx.fill();
  }
  // Crisp terrazzo tile grout lines (2x2 tiles per texture repeat)
  ctx.strokeStyle = 'rgba(92,90,84,0.34)';
  ctx.lineWidth = 2;
  for (let p = 0; p < w; p += 128) {
   ctx.beginPath();
   ctx.moveTo(p + 0.5, 0);
   ctx.lineTo(p + 0.5, h);
   ctx.moveTo(0, p + 0.5);
   ctx.lineTo(w, p + 0.5);
   ctx.stroke();
  }
 }, { repeatX: 7, repeatY: 10 });
}

function createCarpetTexture(T) {
 return makeCanvasTexture(T, 256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#3b4045';
  ctx.fillRect(0, 0, w, h);
  const rand = seededRand(40522);
  for (let i = 0; i < 3800; i++) {
   const x = rand() * w;
   const y = rand() * h;
   const v = 46 + Math.floor(rand() * 28);
   ctx.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
   ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
   ctx.beginPath();
   ctx.moveTo(0, y);
   ctx.lineTo(w, y);
   ctx.stroke();
  }
 }, { repeatX: 6, repeatY: 9 });
}

function createPlywoodTexture(T, repeatX = 2, repeatY = 1) {
 return makeCanvasTexture(T, 256, 256, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#d8b46d');
  g.addColorStop(0.5, '#cfa55c');
  g.addColorStop(1, '#c59950');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const rand = seededRand(40533);
  for (let i = 0; i < 48; i++) {
   ctx.strokeStyle = i % 3 === 0 ? 'rgba(130,86,32,0.22)' : 'rgba(248,225,168,0.18)';
   ctx.lineWidth = 1 + rand() * 2.5;
   const y0 = rand() * h;
   ctx.beginPath();
   ctx.moveTo(0, y0);
   ctx.bezierCurveTo(w * 0.33, y0 + (rand() - 0.5) * 28, w * 0.66, y0 + (rand() - 0.5) * 28, w, y0 + (rand() - 0.5) * 14);
   ctx.stroke();
  }
  // Subtle wood knots
  for (let i = 0; i < 4; i++) {
   ctx.fillStyle = 'rgba(128,84,34,0.24)';
   ctx.beginPath();
   ctx.ellipse(30 + rand() * (w - 60), 30 + rand() * (h - 60), 10 + rand() * 8, 4 + rand() * 3, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
   ctx.fill();
  }
 }, { repeatX, repeatY });
}

function createJuteRugTexture(T) {
 return makeCanvasTexture(T, 256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#b9a68b';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) {
   ctx.fillStyle = y % 12 === 0 ? 'rgba(92,74,52,0.18)' : 'rgba(245,232,210,0.16)';
   ctx.fillRect(0, y, w, 3);
  }
  for (let x = 0; x < w; x += 8) {
   ctx.fillStyle = x % 16 === 0 ? 'rgba(85,68,48,0.13)' : 'rgba(255,244,225,0.1)';
   ctx.fillRect(x, 0, 2, h);
  }
  ctx.strokeStyle = '#9b876c';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);
 });
}

function createPosterTexture(T, kind) {
 return makeCanvasTexture(T, 256, 320, (ctx, w, h) => {
  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#252729';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, w - 14, h - 14);
  if (kind === 'matter') {
   ctx.fillStyle = '#222426';
   ctx.textAlign = 'center';
   ctx.textBaseline = 'middle';
   ctx.font = '700 40px Georgia, serif';
   const lines = ['DO THE', 'THINGS', 'THAT', 'MATTER'];
   lines.forEach((ln, i) => ctx.fillText(ln, w / 2, 86 + i * 50));
  } else if (kind === 'kind') {
   ctx.fillStyle = '#2f3235';
   ctx.textAlign = 'center';
   ctx.textBaseline = 'middle';
   ctx.font = '600 52px Georgia, serif';
   ctx.fillText('KIND', w / 2, h / 2);
  } else if (kind === 'leaf') {
   ctx.fillStyle = '#262b2a';
   ctx.fillRect(24, 24, w - 48, h - 48);
   ctx.strokeStyle = '#eae5dc';
   ctx.lineWidth = 5;
   for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(w / 2 + (i % 2 ? 26 : -26), 72 + i * 36, 48, 16, i % 2 ? -0.45 : 0.45, 0, Math.PI * 2);
    ctx.stroke();
   }
  } else if (kind === 'geo') {
   ctx.fillStyle = '#e7e0d4';
   ctx.fillRect(24, 24, w - 48, h - 48);
   ctx.fillStyle = '#2d3134';
   ctx.beginPath();
   ctx.arc(w * 0.38, h * 0.5, 58, Math.PI * 0.5, Math.PI * 1.5);
   ctx.fill();
   ctx.beginPath();
   ctx.arc(w * 0.62, h * 0.5, 58, -Math.PI * 0.5, Math.PI * 0.5);
   ctx.fill();
  } else if (kind === 'pb-info') {
   ctx.fillStyle = '#536e5b';
   ctx.fillRect(22, 22, w - 44, h - 44);
   ctx.fillStyle = '#f5f1e6';
   ctx.textAlign = 'center';
   ctx.font = '700 22px Georgia, serif';
   ctx.fillText('PROJEKT', w / 2, 86);
   ctx.font = '700 26px Georgia, serif';
   ctx.fillText('BANKEN', w / 2, 118);
   ctx.strokeStyle = 'rgba(245,241,230,0.65)';
   ctx.lineWidth = 2;
   for (let y = 158; y <= 246; y += 22) {
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(w - 56, y);
    ctx.stroke();
   }
  } else if (kind === 'clock') {
   ctx.fillStyle = '#3c4043';
   ctx.fillRect(0, 0, w, h);
   ctx.beginPath();
   ctx.arc(w / 2, h / 2, w * 0.44, 0, Math.PI * 2);
   ctx.fillStyle = '#474c50';
   ctx.fill();
   ctx.strokeStyle = '#c8c4bc';
   ctx.lineWidth = 6;
   ctx.stroke();
   for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(w / 2 + Math.cos(a) * 86, h / 2 + Math.sin(a) * 86);
    ctx.lineTo(w / 2 + Math.cos(a) * 102, h / 2 + Math.sin(a) * 102);
    ctx.stroke();
   }
   ctx.strokeStyle = '#efeae0';
   ctx.lineWidth = 7;
   ctx.beginPath();
   ctx.moveTo(w / 2, h / 2);
   ctx.lineTo(w / 2 + 46, h / 2 - 44);
   ctx.moveTo(w / 2, h / 2);
   ctx.lineTo(w / 2 - 22, h / 2 - 66);
   ctx.stroke();
  }
 });
}

function createWinterWindowTexture(T) {
 return makeCanvasTexture(T, 256, 256, (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#a8c6da');
  sky.addColorStop(0.55, '#d6e6f0');
  sky.addColorStop(0.58, '#ebf2f7');
  sky.addColorStop(1, '#dce7ee');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // Subtle snowy courtyard trees & neighboring birch silhouettes outside
  ctx.fillStyle = '#8fa8b5';
  ctx.fillRect(0, 128, w, 24);
  ctx.fillStyle = '#4f6d63';
  for (let x = 22; x < w; x += 58) {
   ctx.beginPath();
   ctx.moveTo(x, 148);
   ctx.lineTo(x + 18, 86);
   ctx.lineTo(x + 36, 148);
   ctx.closePath();
   ctx.fill();
  }
  ctx.fillStyle = '#eef5f8';
  ctx.fillRect(0, 148, w, 108);
  // Soft diagonal glass sheen
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(95, 0);
  ctx.lineTo(25, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
 });
}

/* ---------- Soft Indoor Footsteps (mute-aware, terrazzo vs carpet) ---------- */

function createIndoorFootsteps() {
 let ctx = null;
 let master = null;
 let lastPlay = -Infinity;
 function ensure() {
  if (ctx) {
   if (ctx.state === 'suspended') ctx.resume().catch(() => {});
   return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
   ctx = new AC();
   master = ctx.createGain();
   master.gain.value = window.__julAudio?.isMuted?.() ? 0 : 0.14;
   master.connect(ctx.destination);
   window.__julAudio?.registerGain?.(master, 0.14);
   return true;
  } catch {
   return false;
  }
 }
 function step(onCarpet, now) {
  if (window.__julAudio?.isMuted?.() || now - lastPlay < 120) return;
  if (!ensure() || !ctx || ctx.state !== 'running') return;
  lastPlay = now;
  try {
   const t = ctx.currentTime;
   const dur = onCarpet ? 0.055 : 0.048;
   const len = Math.floor(ctx.sampleRate * dur);
   const buf = ctx.createBuffer(1, len, ctx.sampleRate);
   const ch = buf.getChannelData(0);
   for (let i = 0; i < len; i++) {
    const env = Math.pow(1 - i / len, onCarpet ? 1.8 : 2.6);
    ch[i] = (Math.random() * 2 - 1) * env * (onCarpet ? 0.35 : 0.55);
   }
   const src = ctx.createBufferSource();
   src.buffer = buf;
   const filter = ctx.createBiquadFilter();
   filter.type = 'bandpass';
   filter.frequency.value = onCarpet ? 320 + Math.random() * 90 : 880 + Math.random() * 220;
   filter.Q.value = onCarpet ? 0.9 : 1.4;
   const g = ctx.createGain();
   g.gain.setValueAtTime(onCarpet ? 0.55 : 0.72, t);
   g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   src.connect(filter);
   filter.connect(g);
   g.connect(master);
   src.onended = () => {
    try { src.disconnect(); filter.disconnect(); g.disconnect(); } catch {}
   };
   src.start(t);
  } catch {}
 }
 function dispose() {
  if (ctx) {
   try { ctx.close(); } catch {}
   ctx = null;
   master = null;
  }
 }
 return { step, dispose };
}

/* ---------- Main Entry Point ---------- */

export function startProjektbankenInterior(T, renderer, onExit, { createPlayer } = {}) {
 let closed = false;
 let rafId = 0;
 const disposables = { geometries: new Set(), materials: new Set(), textures: new Set() };
 const trackGeo = g => { disposables.geometries.add(g); return g; };
 const trackMat = m => { disposables.materials.add(m); return m; };
 const trackTex = tx => { disposables.textures.add(tx); return tx; };

 // Soften overworld music gently indoors without starting any extra track
 const mainAudio = document.getElementById('mainTheme');
 const prevMainVol = mainAudio ? mainAudio.volume : null;
 if (mainAudio && !window.__julAudio?.isMuted?.() && mainAudio.volume > 0.14) {
  try { mainAudio.volume = Math.max(0.14, mainAudio.volume * 0.72); } catch {}
 }

 applyRendererQuality(renderer, { kind: 'webgl' });
 renderer.setSize(window.innerWidth, window.innerHeight, false);

 const scene = new T.Scene();
 scene.background = new T.Color('#23292d');

 // Gentle indoor diorama perspective camera (32° FOV) reveals West windows, North meeting rooms AND East kitchen/lounge simultaneously
 const camera = new T.PerspectiveCamera(32, window.innerWidth / Math.max(1, window.innerHeight), 10, 4500);

 // Warm Nordic indoor lighting: soft daylight from exterior windows + cozy interior warmth
 const hemi = new T.HemisphereLight(0xf8f5ee, 0x8f8a82, 1.38);
 scene.add(hemi);
 const windowKey = new T.DirectionalLight(0xeef6ff, 1.05);
 windowKey.position.set(-480, 560, 220);
 scene.add(windowKey);
 const warmFill = new T.DirectionalLight(0xffdfad, 0.92);
 warmFill.position.set(340, 420, -140);
 scene.add(warmFill);

 // Cached material factory
 const mats = {};
 function mat(color, opts = {}) {
  const key = color + '|' + JSON.stringify(opts);
  if (mats[key]) return mats[key];
  const m = trackMat(new T.MeshStandardMaterial({
   color,
   roughness: opts.roughness ?? 0.84,
   metalness: opts.metalness ?? 0.04,
   transparent: !!opts.transparent,
   opacity: opts.opacity ?? 1,
   emissive: opts.emissive ?? 0x000000,
   emissiveIntensity: opts.emissiveIntensity ?? 0,
   side: opts.doubleSide ? T.DoubleSide : T.FrontSide,
   depthWrite: opts.depthWrite !== false
  }));
  mats[key] = m;
  return m;
 }

 // Shared unit primitives to keep GPU memory low
 const unitBox = trackGeo(new T.BoxGeometry(1, 1, 1));
 const unitCyl = trackGeo(new T.CylinderGeometry(1, 1, 1, 20));
 const unitSphere = trackGeo(new T.SphereGeometry(1, 14, 10));

 function box(parent, x, y, z, w, h, d, material) {
  const m = new T.Mesh(unitBox, typeof material === 'string' ? mat(material) : material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  parent.add(m);
  return m;
 }
 function cyl(parent, x, y, z, rx, h, rz, material) {
  const m = new T.Mesh(unitCyl, typeof material === 'string' ? mat(material) : material);
  m.position.set(x, y, z);
  m.scale.set(rx, h, rz ?? rx);
  parent.add(m);
  return m;
 }

 // Procedural textures
 const terrazzoTex = trackTex(createTerrazzoTexture(T));
 const carpetTex = trackTex(createCarpetTexture(T));
 const plywoodTex = trackTex(createPlywoodTexture(T, 2.6, 1));
 const plywoodPartTex = trackTex(createPlywoodTexture(T, 1.4, 1.2));
 const rugTex = trackTex(createJuteRugTexture(T));
 const winterWinTex = trackTex(createWinterWindowTexture(T));

 const terrazzoMat = trackMat(new T.MeshStandardMaterial({ map: terrazzoTex, roughness: 0.56, metalness: 0.05 }));
 const carpetMat = trackMat(new T.MeshStandardMaterial({ map: carpetTex, roughness: 0.96, metalness: 0 }));
 const plywoodMat = trackMat(new T.MeshStandardMaterial({ map: plywoodTex, roughness: 0.72, emissive: '#6e4918', emissiveIntensity: 0.14 }));
 const plywoodPartMat = trackMat(new T.MeshStandardMaterial({ map: plywoodPartTex, roughness: 0.74, emissive: '#764e18', emissiveIntensity: 0.16 }));
 const rugMat = trackMat(new T.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }));
 const winterWinMat = trackMat(new T.MeshBasicMaterial({ map: winterWinTex }));
 const curtainMat = trackMat(new T.MeshStandardMaterial({ color: '#ece5d7', roughness: 0.92, transparent: true, opacity: 0.86, side: T.DoubleSide }));
 const glassMat = trackMat(new T.MeshStandardMaterial({ color: '#c7dce4', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide }));
 const warmGlowMat = trackMat(new T.MeshBasicMaterial({ color: '#ffdf8c' }));
 const fairyMat = trackMat(new T.MeshBasicMaterial({ color: '#ffe599' }));
 const adventRedMat = trackMat(new T.MeshBasicMaterial({ color: '#d83834', side: T.DoubleSide }));

 const room = new T.Group();
 scene.add(room);

 /* ========== 1. FLOOR: TERRAZZO + DARK GREY CARPET + MEETING ROOM CARPET ========== */
 // Full terrazzo base
 const baseFloorGeo = trackGeo(new T.PlaneGeometry(728, 628));
 const baseFloor = new T.Mesh(baseFloorGeo, terrazzoMat);
 baseFloor.rotation.x = -Math.PI / 2;
 baseFloor.position.set(0, 0, 0);
 room.add(baseFloor);

 // Dark grey carpeted eastern half with authentic beveled NW corner near the north column
 // Negate Z in Shape Y so rotation.x = -Math.PI/2 yields upward +Y normals (no backface culling)
 const carpetShape = new T.Shape();
 carpetShape.moveTo(45, 185);
 carpetShape.lineTo(78, 218);
 carpetShape.lineTo(255, 218);
 carpetShape.lineTo(255, 270);
 carpetShape.lineTo(360, 270);
 carpetShape.lineTo(360, -310);
 carpetShape.lineTo(45, -310);
 carpetShape.closePath();
 const carpetGeo = trackGeo(new T.ShapeGeometry(carpetShape));
 const cPos = carpetGeo.attributes.position;
 const cUv = carpetGeo.attributes.uv;
 for (let i = 0; i < cPos.count; i++) {
  cUv.setXY(i, cPos.getX(i) / 140, cPos.getY(i) / 140);
 }
 const carpetMesh = new T.Mesh(carpetGeo, carpetMat);
 carpetMesh.rotation.x = -Math.PI / 2;
 carpetMesh.position.y = 0.25;
 room.add(carpetMesh);

 // Brushed light-grey transition strip hugging the exact terrazzo/carpet boundary
 box(room, 45, 0.45, 62.5, 2.2, 0.5, 495, '#c5c2ba');
 {
  const diag = box(room, 61.5, 0.45, -201.5, 2.2, 0.5, 47, '#c5c2ba');
  diag.rotation.y = -Math.PI / 4;
 }
 box(room, 166.5, 0.45, -218, 177, 0.5, 2.2, '#c5c2ba');

 // Blue-grey carpet in the visible back meeting-room alcoves
 const meetFloorGeo = trackGeo(new T.PlaneGeometry(440, 124));
 const meetFloor = new T.Mesh(meetFloorGeo, mat('#596b7c', { roughness: 0.94 }));
 meetFloor.rotation.x = -Math.PI / 2;
 meetFloor.position.set(-80, 0.15, -372);
 room.add(meetFloor);

 /* ========== 2. OUTER WALLS (North Back, West Windows, East Kitchen/Lounge, Cutaway South) ========== */
 const WALL_H = 118;
 const offWhite = '#ebe7df';
 const trimGrey = '#d8d5cd';
 const sageKitchen = '#6e7c71';

 // --- NORTH BACK WALL (Z = -310) with two meeting-room doorways & two internal windows ---
 // Wall segments around openings:
 // Left window: [-285..-205], Left door: [-185..-110], Right door: [-55..20], Right window: [40..120], NE pantry door: [255..305]
 box(room, -323, WALL_H / 2, -310, 76, WALL_H, 8, offWhite); // far left corner
 box(room, -245, 18, -310, 80, 36, 8, offWhite); // under left window
 box(room, -245, 102, -310, 80, 32, 8, offWhite); // above left window
 box(room, -195, WALL_H / 2, -310, 20, WALL_H, 8, offWhite); // pier win-door
 box(room, -147.5, 102, -310, 75, 32, 8, offWhite); // above left door
 box(room, -82.5, WALL_H / 2, -310, 55, WALL_H, 8, offWhite); // center pier (clock + poster)
 box(room, -17.5, 102, -310, 75, 32, 8, offWhite); // above right door
 box(room, 30, WALL_H / 2, -310, 20, WALL_H, 8, offWhite); // pier door-win
 box(room, 80, 18, -310, 80, 36, 8, offWhite); // under right window
 box(room, 80, 102, -310, 80, 32, 8, offWhite); // above right window
 box(room, 188, WALL_H / 2, -310, 136, WALL_H, 8, offWhite); // wall behind bistro table
 box(room, 280, 102, -310, 50, 32, 8, offWhite); // above NE corridor door
 box(room, 333, WALL_H / 2, -310, 56, WALL_H, 8, offWhite); // far NE corner

 // Internal window frames, glass panes & mullions
 for (const wx of [-245, 80]) {
  box(room, wx, 36, -309, 82, 3, 10, trimGrey);
  box(room, wx, 86, -309, 82, 3, 10, trimGrey);
  box(room, wx - 40, 61, -309, 3, 52, 10, trimGrey);
  box(room, wx + 40, 61, -309, 3, 52, 10, trimGrey);
  const pane = new T.Mesh(trackGeo(new T.PlaneGeometry(78, 48)), glassMat);
  pane.position.set(wx, 61, -310);
  room.add(pane);
 }
 // Meeting room doorway frames
 for (const dx of [-147.5, -17.5]) {
  box(room, dx - 37.5, 43, -309, 3, 86, 10, trimGrey);
  box(room, dx + 37.5, 43, -309, 3, 86, 10, trimGrey);
  box(room, dx, 86, -309, 78, 3, 10, trimGrey);
 }

 // Center pier: Round dark wall clock & framed Projektbanken poster
 const clockTex = trackTex(createPosterTexture(T, 'clock'));
 const clockMesh = new T.Mesh(trackGeo(new T.CircleGeometry(10.5, 24)), trackMat(new T.MeshBasicMaterial({ map: clockTex })));
 clockMesh.position.set(-82.5, 74, -305.2);
 room.add(clockMesh);

 const pbPosterTex = trackTex(createPosterTexture(T, 'pb-info'));
 const pbPoster = new T.Mesh(trackGeo(new T.PlaneGeometry(18, 23)), trackMat(new T.MeshBasicMaterial({ map: pbPosterTex })));
 pbPoster.position.set(-82.5, 49, -305.4);
 room.add(pbPoster);

 // Warm fairy lights outlining both internal windows and meeting-room doorways (authentic signature detail!)
 const fairyPts = [];
 // Horizontal drape across left window -> left door -> right door -> right window
 for (let x = -284; x <= 120; x += 9) {
  const sag = Math.sin(((x + 284) % 80) / 80 * Math.PI) * 3.5;
  fairyPts.push([x, 86.5 - sag, -304.8]);
 }
 // Vertical drops along outer edges of left window & right window
 for (let y = 36; y <= 84; y += 8) {
  fairyPts.push([-285, y, -304.8]);
  fairyPts.push([121, y, -304.8]);
 }
 // Door frame inner highlights
 for (let y = 26; y <= 82; y += 11) {
  fairyPts.push([-110, y, -304.8]);
  fairyPts.push([20, y, -304.8]);
 }
 const fairyGeo = trackGeo(new T.SphereGeometry(1.45, 7, 6));
 const fairyInst = new T.InstancedMesh(fairyGeo, fairyMat, fairyPts.length);
 const dummy = new T.Object3D();
 fairyPts.forEach(([x, y, z], i) => {
  dummy.position.set(x, y, z);
  dummy.scale.set(1, 1, 1);
  dummy.updateMatrix();
  fairyInst.setMatrixAt(i, dummy.matrix);
 });
 room.add(fairyInst);

 // --- VISIBLE MEETING ROOMS BEHIND NORTH WALL (Z ∈ [-430, -310]) ---
 box(room, -80, WALL_H / 2, -430, 444, WALL_H, 6, '#e7e4dc'); // far back wall
 box(room, -302, WALL_H / 2, -370, 6, WALL_H, 120, '#e3e0d8'); // west divider
 box(room, -82, WALL_H / 2, -370, 6, WALL_H, 120, '#e3e0d8'); // center divider between the 2 rooms
 box(room, 140, WALL_H / 2, -370, 6, WALL_H, 120, '#e3e0d8'); // east divider

 // Left meeting room: white round table + chairs + pastel wall prints
 cyl(room, -162, 29, -378, 28, 2.2, 28, '#f0eee8');
 cyl(room, -162, 14.5, -378, 3, 29, 3, '#c8c6c0');
 for (let a = 0; a < 4; a++) {
  const ang = a * Math.PI * 0.5 + 0.4;
  box(room, -162 + Math.cos(ang) * 34, 18, -378 + Math.sin(ang) * 34, 14, 2, 14, '#54616d');
  box(room, -162 + Math.cos(ang) * 39, 26, -378 + Math.sin(ang) * 39, 14, 15, 2, '#54616d');
 }
 for (const [px, py, col] of [[-174, 72, '#e8d0c8'], [-144, 72, '#d3ded6'], [-174, 48, '#d4dceb'], [-144, 48, '#eadcc6']]) {
  box(room, px, py, -426, 20, 18, 1.5, '#d4c3aa');
  box(room, px, py, -425, 16, 14, 1, col);
 }

 // Right meeting room: cream rug, desk + chair, and the small illuminated Christmas tree!
 box(room, -5, 0.4, -374, 74, 0.5, 64, '#d8d4ca');
 box(room, -12, 28, -374, 44, 2.2, 26, '#edeae2');
 box(room, -30, 14, -374, 2.5, 28, 22, '#6c757d');
 box(room, 6, 14, -374, 2.5, 28, 22, '#6c757d');
 box(room, 14, 18, -365, 16, 2.5, 16, '#5c6a74');
 // Small lit Christmas tree visible through the right meeting-room door & window!
 cyl(room, 72, 6, -364, 7, 12, 7, '#684e3d');
 const coneGeo = trackGeo(new T.ConeGeometry(1, 1, 10));
 for (let j = 0; j < 4; j++) {
  const tier = new T.Mesh(coneGeo, mat(j % 2 ? '#29543c' : '#214732'));
  tier.position.set(72, 19 + j * 9.5, -364);
  tier.scale.set(16 - j * 3.1, 16, 16 - j * 3.1);
  room.add(tier);
 }
 // Warm tree lights on mini tree
 const treeLights = [];
 for (let j = 0; j < 14; j++) {
  const h = 16 + (j / 14) * 34;
  const r = (1 - (h - 14) / 40) * 14 + 2;
  const a = j * 2.1;
  treeLights.push([72 + Math.cos(a) * r, h, -364 + Math.sin(a) * r]);
 }
 const tlInst = new T.InstancedMesh(fairyGeo, fairyMat, treeLights.length);
 treeLights.forEach(([x, y, z], i) => {
  dummy.position.set(x, y, z);
  dummy.scale.set(0.95, 0.95, 0.95);
  dummy.updateMatrix();
  tlInst.setMatrixAt(i, dummy.matrix);
 });
 room.add(tlInst);

 // Far NE recessed pantry doorway + tall white bistro table + 2 cream stools
 box(room, 280, 44, -318, 52, 88, 12, '#3a2c20');
 box(room, 280, 46, -322, 42, 78, 2, '#5c4122');
 cyl(room, 198, 42, -278, 16, 2, 16, '#f0eee8');
 cyl(room, 198, 21, -278, 1.8, 42, 1.8, '#b8bcc0');
 cyl(room, 198, 1, -278, 12, 2, 12, '#b8bcc0');
 // Tiny dark mushroom lamp on bistro table
 cyl(room, 203, 46, -280, 1, 7, 1, '#2f3235');
 cyl(room, 203, 50, -280, 4.5, 2.5, 4.5, '#3b423b');
 for (const sx of [177, 219]) {
  cyl(room, sx, 29, -278, 7.5, 2.5, 7.5, '#dbd4c6');
  cyl(room, sx, 14.5, -278, 1.4, 29, 1.4, '#c4c7ca');
  cyl(room, sx, 1, -278, 7, 1.5, 7, '#c4c7ca');
 }

 // --- WEST EXTERIOR WINDOW WALL (X = -360, Z ∈ [-310, +210]) ---
 const winCenters = [-190, -20, 140];
 const winW = 112;
 // Solid upper header, lower radiator wall & piers between windows
 box(room, -360, 104, -50, 8, 28, 524, offWhite);
 box(room, -360, 13, -50, 8, 26, 524, offWhite);
 // Piers
 box(room, -360, WALL_H / 2, -278, 8, WALL_H, 68, offWhite);
 box(room, -360, WALL_H / 2, -105, 8, WALL_H, 58, offWhite);
 box(room, -360, WALL_H / 2, 60, 8, WALL_H, 48, offWhite);
 box(room, -360, WALL_H / 2, 205, 8, WALL_H, 18, offWhite);

 // Continuous white windowsill radiator bench + dark metal legs along West windows
 box(room, -347, 22, -30, 22, 3, 485, '#eae7df');
 box(room, -352, 13, -30, 10, 15, 480, '#dfddd6');
 for (let z = -255; z <= 195; z += 56) {
  box(room, -338, 11, z, 1.8, 22, 1.8, '#26282b');
 }

 // Windows, mullions, snowy winter exterior panes, snake plants, sheer cream curtains & warm hanging bulbs
 const plantLeafMat = mat('#365e3b', { roughness: 0.72 });
 const plantEdgeMat = mat('#809e58', { roughness: 0.72 });
 function addSnakePlant(x, y, z, scale = 1) {
  cyl(room, x, y + 6.5 * scale, z, 5.2 * scale, 13 * scale, 5.2 * scale, '#555b5c');
  for (let i = 0; i < 6; i++) {
   const a = (i / 6) * Math.PI * 2 + 0.3;
   const h = (18 + (i % 3) * 6) * scale;
   const blade = box(room, x + Math.cos(a) * 2.1 * scale, y + 12 * scale + h * 0.45, z + Math.sin(a) * 2.1 * scale, 2.2 * scale, h, 0.7 * scale, i % 2 ? plantLeafMat : plantEdgeMat);
   blade.rotation.y = a;
   blade.rotation.z = (i % 2 ? 1 : -1) * 0.08;
  }
 }

 for (const wz of winCenters) {
  // Snowy winter view pane
  const wPane = new T.Mesh(trackGeo(new T.PlaneGeometry(winW, 66)), winterWinMat);
  wPane.rotation.y = Math.PI / 2;
  wPane.position.set(-361, 58, wz);
  room.add(wPane);
  // Pale wood/cream window frame & T-mullions
  box(room, -357, 25.5, wz, 5, 3, winW + 4, '#d9d3c5');
  box(room, -357, 90.5, wz, 5, 3, winW + 4, '#d9d3c5');
  box(room, -357, 58, wz - winW / 2, 5, 68, 3, '#d9d3c5');
  box(room, -357, 58, wz + winW / 2, 5, 68, 3, '#d9d3c5');
  box(room, -356.5, 58, wz, 3, 66, 2.8, '#d9d3c5');
  box(room, -356.5, 72, wz, 3, 2.6, winW, '#d9d3c5');
  // Sheer cream curtains framing each window bay
  for (const side of [-1, 1]) {
   const cz = wz + side * (winW * 0.48);
   for (let fold = 0; fold < 3; fold++) {
    const cPanel = box(room, -349 + fold * 1.1, 57, cz - side * fold * 5.2, 2.2, 108, 6.2, curtainMat);
    cPanel.rotation.y = side * 0.06;
   }
  }
  // Hanging warm filament bulb inside window
  cyl(room, -346, 86, wz - 6, 0.45, 26, 0.45, '#2b2d30');
  const bulb = new T.Mesh(unitSphere, warmGlowMat);
  bulb.position.set(-346, 72, wz - 6);
  bulb.scale.set(2.8, 3.6, 2.8);
  room.add(bulb);
  // Potted snake plants on windowsill
  addSnakePlant(-347, 23.5, wz - 28, 0.95);
  addSnakePlant(-347, 23.5, wz + 26, 1.05);
 }
 // Curtain rail running along West wall
 box(room, -348, 111, -30, 2, 2, 510, '#ccc8be');

 /* ========== 3. EAST WALL: KITCHEN (NE) + LOUNGE (SE) ========== */
 // Sage-green kitchen wall (Z ∈ [-310, +35])
 box(room, 360, WALL_H / 2, -138, 8, WALL_H, 346, sageKitchen);
 // Off-white lounge wall (Z ∈ [+35, +310])
 box(room, 360, WALL_H / 2, 172, 8, WALL_H, 276, offWhite);

 // --- KITCHEN CABINETRY, COUNTERTOP, PLYWOOD BACKSPLASH & OPEN SHELVES ---
 // White base cabinets (Z ∈ [-262, +14])
 box(room, 336, 18, -124, 42, 34, 276, '#f2f0eb');
 box(room, 338, 1.5, -124, 38, 3, 276, '#c5c4be'); // recessed toe-kick
 // Crisp vertical cabinet door seams
 for (let z = -232; z <= -12; z += 36) {
  box(room, 314.8, 18.5, z, 0.7, 32, 0.9, '#c7c5be');
 }
 // Black countertop
 box(room, 335, 36.2, -124, 45, 2.4, 278, '#232629');
 // Warm birch/plywood backsplash glowing under shelves
 box(room, 355.5, 62, -124, 2.2, 48, 272, plywoodMat);
 // Warm under-shelf light strip glow
 box(room, 347, 63, -196, 10, 1.2, 92, warmGlowMat);
 box(room, 347, 63, -46, 10, 1.2, 96, warmGlowMat);

 // Two black metal-framed open wall shelf units with mugs, glasses & jars
 function addKitchenShelf(zCenter, len) {
  const xWall = 354;
  const depth = 16;
  // Two horizontal wooden shelves + black steel side & middle frames
  for (const sy of [64, 81]) {
   box(room, xWall - depth / 2, sy, zCenter, depth, 1.5, len, '#26292c');
  }
  for (const dz of [-len / 2, -len / 6, len / 6, len / 2]) {
   box(room, xWall - depth + 0.8, 72.5, zCenter + dz, 1.4, 32, 1.4, '#232629');
   box(room, xWall - 1, 72.5, zCenter + dz, 1.4, 32, 1.4, '#232629');
   box(room, xWall - depth / 2, 88.5, zCenter + dz, depth, 1.4, 1.4, '#232629');
  }
  // Mugs, glasses and jars neatly arrayed on shelves
  for (let i = 0; i < 9; i++) {
   const pz = zCenter - len * 0.42 + i * (len * 0.84 / 8);
   const isWhite = i % 3 !== 2;
   cyl(room, xWall - 7, 67.2, pz, 2.2, 4.8, 2.2, isWhite ? '#f3efe6' : '#c6d6da');
   cyl(room, xWall - 7.5, 84.5, pz + 1.2, 2.4, 5.5, 2.4, i % 2 ? '#e9e4d9' : '#c59d63');
  }
 }
 addKitchenShelf(-196, 92);
 addKitchenShelf(-46, 96);

 // Framed "DO THE THINGS THAT MATTER" print centered on plywood backsplash between shelves
 const matterTex = trackTex(createPosterTexture(T, 'matter'));
 const matterFrame = new T.Mesh(trackGeo(new T.PlaneGeometry(24, 30)), trackMat(new T.MeshBasicMaterial({ map: matterTex })));
 matterFrame.rotation.y = -Math.PI / 2;
 matterFrame.position.set(353.8, 73, -122);
 room.add(matterFrame);

 // Sink, arched black faucet, muted sage dish towel & woven kitchen runner mat
 box(room, 334, 37.6, -54, 24, 0.7, 36, '#1b1d20'); // recessed dark sink basin
 cyl(room, 347, 45, -54, 1, 14, 1, '#1e2022'); // faucet vertical neck
 box(room, 342, 51.5, -54, 10, 1.6, 1.6, '#1e2022'); // faucet spout
 box(room, 314.2, 24, -68, 1.6, 18, 12, '#647261'); // hanging sage dish towel
 box(room, 286, 0.5, -54, 32, 0.5, 78, rugMat); // kitchen runner mat

 // Professional espresso/coffee machine (south end) + small red/black appliances (north end)
 box(room, 333, 46, -12, 26, 17, 30, '#2a2d31');
 box(room, 324, 48, -12, 10, 10, 26, '#c6cbd0'); // stainless group head
 box(room, 333, 42, -238, 20, 11, 22, '#282a2d'); // coffee brewer
 box(room, 332, 43, -254, 15, 13, 12, '#a7312e'); // red mini appliance

 /* ========== 4. TWO WHITE CYLINDRICAL STRUCTURAL COLUMNS + HIGH-TOP BAR TABLE ========== */
 for (const cz of [-148, -4]) {
  cyl(room, 92, WALL_H / 2, cz, 11.5, WALL_H, 11.5, '#f0eee8');
  cyl(room, 92, 2, cz, 12.6, 4, 12.6, '#dad7cf'); // subtle base trim
  // Vertical electrical conduit & white sockets facing east/south
  box(room, 103.8, 22, cz, 1.6, 44, 3.6, '#e2dfd7');
  box(room, 105, 18, cz, 1.8, 11, 4.4, '#f7f5f0');
 }

 // Tall dark charcoal high-top table centered between columns
 box(room, 92, 42.5, -76, 38, 2.8, 92, '#2a2827');
 for (const [lx, lz] of [[75, -118], [109, -118], [75, -34], [109, -34]]) {
  box(room, lx, 21, lz, 3.5, 42, 3.5, '#222120');
 }
 // Horizontal stretcher bars
 box(room, 92, 11, -118, 34, 2, 2, '#222120');
 box(room, 92, 11, -34, 34, 2, 2, '#222120');

 // Advent 4-candle candlestick + two warm votives on high-top table
 box(room, 92, 44.8, -58, 16, 1.8, 7, '#8f2c2b');
 for (let i = 0; i < 4; i++) {
  const cx = 86.5 + i * 3.6;
  const ch = 10 + (i % 2) * 3;
  cyl(room, cx, 45.5 + ch / 2, -58, 0.9, ch, 0.9, '#f6f2e8');
  const fl = new T.Mesh(unitSphere, warmGlowMat);
  fl.position.set(cx, 46 + ch + 1.2, -58);
  fl.scale.set(1.0, 1.6, 1.0);
  room.add(fl);
 }
 for (const vz of [-88, -100]) {
  cyl(room, 94, 45.2, vz, 2.4, 3, 2.4, '#c46a2a');
  const glow = new T.Mesh(unitSphere, warmGlowMat);
  glow.position.set(94, 47.2, vz);
  glow.scale.set(1.2, 1.2, 1.2);
  room.add(glow);
 }

 // 4 cream upholstered high-back bar stools (2 west, 2 east)
 function addBarStool(x, z, faceDirX) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  room.add(g);
  // Black slender legs + footrest
  for (const [lx, lz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
   box(g, lx, 15, lz, 1.6, 30, 1.6, '#1f2124');
  }
  box(g, 0, 9, -7, 14, 1.2, 1.2, '#1f2124');
  box(g, 0, 9, 7, 14, 1.2, 1.2, '#1f2124');
  // Cream upholstered seat & curved backrest
  box(g, 0, 31, 0, 16, 3.2, 16, '#ded8cc');
  box(g, -faceDirX * 7.2, 41, 0, 2.8, 19, 15.5, '#d7d0c3');
 }
 addBarStool(66, -98, 1);
 addBarStool(66, -54, 1);
 addBarStool(118, -98, -1);
 addBarStool(118, -54, -1);

 // Matte black dome pendant lamp hanging centrally over high-top table (non-obstructing height)
 cyl(room, 92, 99, -76, 0.55, 38, 0.55, '#1e2022');
 const domeGeo = trackGeo(new T.SphereGeometry(15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54));
 const dome = new T.Mesh(domeGeo, mat('#202225', { roughness: 0.42, doubleSide: true }));
 dome.position.set(92, 76, -76);
 room.add(dome);
 const domeGlow = new T.Mesh(trackGeo(new T.CircleGeometry(12.5, 18)), warmGlowMat);
 domeGlow.rotation.x = Math.PI / 2;
 domeGlow.position.set(92, 76.2, -76);
 room.add(domeGlow);

 /* ========== 5. WINDOW SEATING & KITCHEN TABLE (ROUND WOOD + RECTANGULAR GREY + BLACK MOLDED CHAIRS) ========== */
 function addBlackChair(x, z, rotY) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  room.add(g);
  // Splayed black Eiffel-style legs
  for (const [lx, lz] of [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]]) {
   const leg = box(g, lx, 9.2, lz, 1.2, 18.8, 1.2, '#1d1f22');
   leg.rotation.z = lx > 0 ? 0.1 : -0.1;
   leg.rotation.x = lz > 0 ? -0.1 : 0.1;
  }
  // Black molded shell seat + angled backrest
  box(g, 0, 18.6, 0, 15.5, 2.2, 15, '#222528');
  const back = box(g, 0, 27, -6.8, 15, 16, 2.2, '#222528');
  back.rotation.x = -0.12;
 }

 function addRoundTable(cx, cz, radius, chairAngles, candleColor = '#7d2038') {
  cyl(room, cx, 30, cz, radius, 2.4, radius, '#a9855a');
  // 4 sleek black angled legs
  for (let i = 0; i < 4; i++) {
   const a = i * Math.PI * 0.5 + Math.PI / 4;
   box(room, cx + Math.cos(a) * radius * 0.55, 14.5, cz + Math.sin(a) * radius * 0.55, 2.2, 29, 2.2, '#1e2022');
  }
  // Subtle pillar candle centerpiece
  cyl(room, cx, 33.4, cz, 2.3, 4.8, 2.3, candleColor);
  for (const a of chairAngles) {
   const dist = radius + 11;
   addBlackChair(cx + Math.cos(a) * dist, cz + Math.sin(a) * dist, Math.atan2(-Math.cos(a), -Math.sin(a)));
  }
 }

 // Front round wooden table + 4 black chairs + red pillar candle (SW terrazzo)
 addRoundTable(-215, 114, 30, [0.35, 1.9, 3.5, 5.05], '#8a223a');
 // Rear round wooden table + 3 black chairs (NW terrazzo)
 addRoundTable(-215, -202, 28, [0.5, 2.4, 4.4], '#3c4246');
 // Kitchen round wooden table + 4 black chairs on dark carpet (NE carpet)
 addRoundTable(225, -95, 28, [0.25, 1.85, 3.4, 4.95], '#2f3538');

 // Center rectangular muted-grey table + 6 black chairs on natural woven jute rug
 box(room, -215, 0.5, -68, 134, 0.5, 184, rugMat);
 box(room, -215, 30.2, -68, 66, 2.6, 124, '#8d8b84');
 // Sleek dark sled legs
 for (const lz of [-122, -14]) {
  box(room, -242, 15, lz, 2.6, 30, 2.6, '#232629');
  box(room, -188, 15, lz, 2.6, 30, 2.6, '#232629');
  box(room, -215, 1.5, lz, 56, 2, 2.6, '#232629');
 }
 // Potted centerpiece plant + dark candle on rectangular table
 cyl(room, -215, 35, -66, 4.2, 7, 4.2, '#b88c78');
 for (let i = 0; i < 5; i++) {
  const a = (i / 5) * Math.PI * 2;
  const leaf = new T.Mesh(unitSphere, plantLeafMat);
  leaf.position.set(-215 + Math.cos(a) * 5, 41 + (i % 2) * 2.5, -66 + Math.sin(a) * 5);
  leaf.scale.set(4.5, 2.2, 3.2);
  room.add(leaf);
 }
 cyl(room, -215, 33.4, -77, 2.2, 4.2, 2.2, '#2d3236');
 // 6 chairs (3 west side, 3 east side)
 for (const cz of [-108, -68, -28]) {
  addBlackChair(-254, cz, Math.PI / 2);
  addBlackChair(-176, cz, -Math.PI / 2);
 }

 /* ========== 6. LOUNGE AREA (SE CARPET) + WARM PLYWOOD PARTITION WITH FAIRY LIGHTS ========== */
 // Woven rug under lounge seating
 box(room, 255, 0.55, 214, 118, 0.5, 92, rugMat);

 // Two plush dark charcoal sofas facing each other
 function addSofa(cx, cz, faceZ) {
  const g = new T.Group();
  g.position.set(cx, 0, cz);
  if (faceZ < 0) g.rotation.y = Math.PI;
  room.add(g);
  box(g, 0, 10, 0, 126, 20, 42, '#43484d'); // seat base
  box(g, -30, 17, 2, 56, 7, 34, '#4c5258'); // left seat cushion
  box(g, 30, 17, 2, 56, 7, 34, '#4c5258'); // right seat cushion
  box(g, 0, 24, -15, 126, 24, 12, '#3d4247'); // backrest
  box(g, -58, 19, 0, 12, 20, 42, '#3d4247'); // left arm
  box(g, 58, 19, 0, 12, 20, 42, '#3d4247'); // right arm
  // Cozy warm cushion accents
  box(g, -42, 25, -7, 16, 13, 6, '#7a6f62');
  box(g, 42, 25, -7, 16, 13, 6, '#5c6a62');
 }
 addSofa(258, 150, 1);
 addSofa(258, 278, -1);

 // Muted sage-grey armchair facing east
 {
  const arm = new T.Group();
  arm.position.set(172, 0, 214);
  arm.rotation.y = Math.PI / 2;
  room.add(arm);
  box(arm, 0, 10, 0, 44, 20, 40, '#6a7473');
  box(arm, 0, 17.5, 2, 34, 6, 32, '#778280');
  box(arm, 0, 24, -14, 44, 24, 11, '#616b6a');
  box(arm, -18, 19, 0, 9, 19, 40, '#616b6a');
  box(arm, 18, 19, 0, 9, 19, 40, '#616b6a');
 }

 // Hanging woven wicker pendant lamp over lounge
 cyl(room, 260, 101, 214, 0.5, 34, 0.5, '#252729');
 const wickerMat = mat('#c89347', { roughness: 0.78, emissive: '#945b18', emissiveIntensity: 0.35, doubleSide: true });
 const wickerShade = new T.Mesh(trackGeo(new T.CylinderGeometry(7, 17, 15, 14, 1, true)), wickerMat);
 wickerShade.position.set(260, 82, 214);
 room.add(wickerShade);
 const wickerBulb = new T.Mesh(unitSphere, warmGlowMat);
 wickerBulb.position.set(260, 80, 214);
 wickerBulb.scale.set(3.2, 3.2, 3.2);
 room.add(wickerBulb);

 // Framed wall art ("KIND", leaf, geometric) + glowing red Advent star in lounge east window
 const kindTex = trackTex(createPosterTexture(T, 'kind'));
 const leafTex = trackTex(createPosterTexture(T, 'leaf'));
 const geoTex = trackTex(createPosterTexture(T, 'geo'));
 function addWallPrint(tex, x, y, z, w, h, rotY) {
  const m = new T.Mesh(trackGeo(new T.PlaneGeometry(w, h)), trackMat(new T.MeshBasicMaterial({ map: tex })));
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  room.add(m);
 }
 addWallPrint(kindTex, 355.4, 72, 146, 22, 28, -Math.PI / 2);
 addWallPrint(leafTex, 355.4, 78, 112, 24, 30, -Math.PI / 2);
 addWallPrint(geoTex, 355.4, 48, 130, 26, 20, -Math.PI / 2);

 // Lounge window on East wall (Z = 214) with glowing red 7-point Advent star
 const loungeWin = new T.Mesh(trackGeo(new T.PlaneGeometry(54, 58)), winterWinMat);
 loungeWin.rotation.y = -Math.PI / 2;
 loungeWin.position.set(356.2, 64, 214);
 room.add(loungeWin);
 box(room, 355.5, 34, 214, 4, 3, 58, trimGrey);
 box(room, 355.5, 93, 214, 4, 3, 58, trimGrey);
 box(room, 355.5, 64, 185, 4, 60, 3, trimGrey);
 box(room, 355.5, 64, 243, 4, 60, 3, trimGrey);

 function addAdventStar(x, y, z, rotY, radius = 11) {
  const starShape = new T.Shape();
  for (let i = 0; i < 14; i++) {
   const a = (i / 14) * Math.PI * 2 + Math.PI / 2;
   const r = i % 2 === 0 ? radius : radius * 0.36;
   if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
   else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const sMesh = new T.Mesh(trackGeo(new T.ShapeGeometry(starShape)), adventRedMat);
  sMesh.position.set(x, y, z);
  sMesh.rotation.y = rotY;
  room.add(sMesh);
  const core = new T.Mesh(unitSphere, warmGlowMat);
  core.position.set(x, y, z);
  core.scale.set(2.3, 2.3, 2.3);
  room.add(core);
 }
 addAdventStar(352, 66, 214, -Math.PI / 2, 11.5);

 // Distinctive warm raw-plywood partition with fairy lights + low wooden cubby shelving
 box(room, 118, 48, 242, 4.5, 96, 124, plywoodPartMat);
 // Low wooden cubby shelf against the lounge-facing side of the partition
 box(room, 128, 16, 232, 16, 32, 86, '#d9ba7b');
 for (const sy of [10, 21]) box(room, 128, sy, 232, 17, 1.5, 86, '#b89553');
 for (const sz of [205, 232, 259]) box(room, 128, 16, sz, 17, 32, 1.5, '#b89553');
 addSnakePlant(128, 32, 210, 0.8);
 // Warm fairy lights draped across plywood partition
 const partFairies = [];
 for (let z = 186; z <= 298; z += 9) {
  const sag = Math.sin(((z - 186) % 56) / 56 * Math.PI) * 5;
  partFairies.push([121, 90 - sag, z]);
  partFairies.push([115, 90 - sag, z]);
 }
 for (let y = 34; y <= 86; y += 9) {
  partFairies.push([115, y, 183]);
  partFairies.push([121, y, 183]);
 }
 const pfInst = new T.InstancedMesh(fairyGeo, fairyMat, partFairies.length);
 partFairies.forEach(([x, y, z], i) => {
  dummy.position.set(x, y, z);
  dummy.scale.set(1.05, 1.05, 1.05);
  dummy.updateMatrix();
  pfInst.setMatrixAt(i, dummy.matrix);
 });
 room.add(pfInst);

 // Coat rack with hanging dark winter coats right on the foyer side of the plywood partition
 cyl(room, 98, 34, 233, 1.3, 68, 1.3, '#252729');
 cyl(room, 98, 1, 233, 9, 2, 9, '#252729');
 box(room, 97, 42, 229, 10, 34, 9, '#222831'); // dark navy winter parka
 box(room, 101, 44, 238, 9, 30, 8, '#38443d'); // dark green jacket

 /* ========== 7. SOUTH CUTAWAY ENTRANCE VESTIBULE, MAT & WINGBACK ARMCHAIR ========== */
 // Low cutaway south boundary wall so player & foyer stay 100% visible from the 40° camera
 const southCutawayGroup = new T.Group();
 room.add(southCutawayGroup);
 box(southCutawayGroup, 240, 10, 310, 244, 20, 6, offWhite);
 box(southCutawayGroup, -20, 10, 310, 290, 20, 6, offWhite);

 // Large beige woven entrance mat immediately inside entrance doors
 box(room, -102, 0.55, 256, 154, 0.5, 76, rugMat);

 // Black wingback armchair near entrance mat (matching Photos 3 & 4!)
 {
  const wc = new T.Group();
  wc.position.set(-66, 0, 274);
  wc.rotation.y = Math.PI;
  room.add(wc);
  box(wc, 0, 11, 0, 34, 14, 32, '#222427');
  box(wc, 0, 26, -12, 34, 34, 8, '#1e2023'); // high wingback
  box(wc, -15, 22, -4, 6, 22, 24, '#1e2023');
  box(wc, 15, 22, -4, 6, 22, 24, '#1e2023');
  for (const [lx, lz] of [[-13, -12], [13, -12], [-13, 12], [13, 12]]) {
   box(wc, lx, 3, lz, 2.4, 6, 2.4, '#473629');
  }
 }

 // Subtle low foyer window frame with glowing red Advent star (matching Photo 4)
 box(southCutawayGroup, 28, 21, 307, 40, 2.5, 5, trimGrey);
 addAdventStar(28, 34, 306, 0, 9.5);

 // Glazed entrance vestibule (SW corner: X ∈ [-356, -218], Z ∈ [+212, +308])
 // Framed with crisp pale-grey mullions & clear translucent glass panes so it reads unmistakably while never hiding the player
 const vestFrame = '#c5cbce';
 // North glass partition of vestibule (Z = 212)
 box(room, -287, 1.5, 212, 138, 3, 3.5, vestFrame);
 box(room, -287, 46, 212, 138, 2.6, 3.5, vestFrame);
 box(room, -287, 86, 212, 138, 3, 3.5, vestFrame);
 for (const vx of [-355, -310, -264, -218]) {
  box(room, vx, 44, 212, 3.2, 88, 3.5, vestFrame);
 }
 {
  const nGlass = new T.Mesh(trackGeo(new T.PlaneGeometry(136, 84)), glassMat);
  nGlass.position.set(-287, 44, 212);
  room.add(nGlass);
 }
 // East glass wall with glazed double entrance doors (X = -218, Z ∈ [212, 308])
 box(room, -218, 86, 260, 3.5, 3, 96, vestFrame);
 box(room, -218, 46, 260, 3.5, 2.2, 96, vestFrame);
 box(room, -218, 9, 260, 3.5, 18, 96, '#aeb6ba'); // metal kickplate
 for (const vz of [212, 244, 276, 308]) {
  box(room, -218, 44, vz, 3.5, 88, 3.2, vestFrame);
 }
 {
  const eGlass = new T.Mesh(trackGeo(new T.PlaneGeometry(94, 68)), glassMat);
  eGlass.rotation.y = Math.PI / 2;
  eGlass.position.set(-218, 52, 260);
  room.add(eGlass);
 }
 // Silver door push-handles & green Scandinavian exit sign above doors
 box(room, -215.5, 39, 256, 1.8, 12, 1.5, '#d9dfe2');
 box(room, -215.5, 39, 264, 1.8, 12, 1.5, '#d9dfe2');
 box(room, -215.5, 92, 260, 1.6, 6.5, 14, '#248c52');
 box(room, -214.4, 92, 260, 0.5, 4, 8, '#f0fff4');

 // Three compact dark stools neatly tucked outside the north vestibule glass (exact Photo 4 detail!)
 for (const sx of [-315, -284, -253]) {
  cyl(room, sx, 22, 198, 6.5, 2, 6.5, '#25282b');
  for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
   box(room, sx + dx, 11, 198 + dz, 1.2, 22, 1.2, '#25282b');
  }
 }

 // Ceiling fixtures kept strictly to non-obstructing signature pendants (high-top black dome, lounge wicker pendant, window bulbs).

 /* ========== 8. PLAYER CHARACTER (REUSING EXACT OVERWORLD MODEL) ========== */
 const playerChar = typeof createPlayer === 'function' ? createPlayer(T) : null;
 const playerRoot = playerChar ? playerChar.root : new T.Group();
 if (!playerChar) {
  cyl(playerRoot, 0, 26, 0, 10, 52, 10, '#347b78');
 }
 scene.add(playerRoot);

 const player = { x: PROJEKTBANKEN_SPAWN.x, z: PROJEKTBANKEN_SPAWN.z };
 const camPos = { x: player.x, z: player.z };
 playerRoot.position.set(player.x, 0, player.z);
 playerRoot.rotation.y = PROJEKTBANKEN_SPAWN.yaw;

 const footsteps = createIndoorFootsteps();

 /* ========== 8b. LINDA NPC AT PROJEKTBANKEN_NPC_ANCHOR ========== */
 const linda = createLindaNpc(T, { initialYaw: PROJEKTBANKEN_NPC_ANCHOR.yaw });
 linda.root.position.set(PROJEKTBANKEN_NPC_ANCHOR.x, PROJEKTBANKEN_NPC_ANCHOR.y, PROJEKTBANKEN_NPC_ANCHOR.z);
 room.add(linda.root);
 let lindaDialogueOpen = false;
 let lindaDialogueIdx = 0;

 /* ========== 9. CLEAN MINIMAL UI OVERLAY (LOCATION BADGE, EXIT BUTTON, PROMPT, DIALOGUE & MOBILE JOYSTICK) ========== */
 const ui = document.createElement('div');
 ui.id = 'julProjektbankenUI';
 ui.innerHTML = `
  <style>
   #julProjektbankenUI{position:fixed;inset:0;z-index:40;pointer-events:none;font:600 14px/1.3 system-ui,-apple-system,sans-serif;color:#fff8ea;user-select:none}
   #julProjektbankenUI.pb-talking{z-index:10060}
   #julProjektbankenUI .pb-top{position:fixed;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));right:max(72px,calc(env(safe-area-inset-right) + 64px));display:flex;align-items:center;gap:10px;flex-wrap:wrap;pointer-events:none}
   #julProjektbankenUI .pb-exit{pointer-events:auto;appearance:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:9px 15px;border-radius:12px;border:1px solid rgba(232,203,138,.65);background:rgba(20,40,36,.92);color:#fff6e2;font:700 14px/1 system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.38);backdrop-filter:blur(5px);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
   #julProjektbankenUI .pb-exit:hover{background:rgba(31,61,54,.96)}
   #julProjektbankenUI .pb-exit:focus-visible{outline:2px solid #ffe2a6;outline-offset:3px}
   #julProjektbankenUI .pb-badge{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:7px 13px;border-radius:12px;background:rgba(20,35,38,.86);border:1px solid rgba(226,204,154,.4);box-shadow:0 6px 18px rgba(0,0,0,.3);backdrop-filter:blur(5px)}
   #julProjektbankenUI .pb-badge strong{font-size:14px;color:#fff6e0;letter-spacing:.01em}
   #julProjektbankenUI .pb-badge span{font-size:12px;color:#cbdcd4;font-weight:500}
   #julProjektbankenUI .pb-door-prompt,#julProjektbankenUI .pb-linda-prompt{position:fixed;left:50%;top:50%;transform:translate(-50%,-100%);pointer-events:auto;appearance:none;cursor:pointer;display:none;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:5px 10px;background:transparent;border:0;color:#fff;font:700 15px/1 system-ui,sans-serif;touch-action:manipulation;white-space:nowrap}
   #julProjektbankenUI .pb-door-prompt .pb-k,#julProjektbankenUI .pb-linda-prompt .pb-k{display:grid;place-items:center;width:34px;height:34px;border:1.5px solid #f5f0df;border-radius:8px;background:linear-gradient(180deg,#32464f,#182931);color:#fffdf1;font:800 20px/1 system-ui,sans-serif;box-shadow:0 3px 0 #0b1820,0 4px 11px rgba(0,0,0,.35)}
   #julProjektbankenUI .pb-door-prompt .pb-t,#julProjektbankenUI .pb-linda-prompt .pb-t{color:#fff;font-weight:750;text-shadow:0 1px 2px #14242d,1px 0 #14242d,-1px 0 #14242d,0 -1px #14242d,0 2px 6px rgba(0,0,0,.7)}
   #julProjektbankenUI .pb-joy{position:fixed;bottom:max(22px,env(safe-area-inset-bottom));left:max(22px,env(safe-area-inset-left));width:116px;height:116px;border:2px solid rgba(255,255,255,.38);border-radius:50%;background:rgba(32,54,65,.38);pointer-events:auto;touch-action:none;display:none}
   #julProjektbankenUI .pb-knob{position:absolute;left:36px;top:36px;width:40px;height:40px;border-radius:50%;background:rgba(229,237,240,.78);pointer-events:none}
   /* Matches #julAdventure .qa-dan-dialog visual language */
   #julProjektbankenUI .pb-dialog-overlay{position:fixed;inset:0;z-index:10060;display:flex;align-items:flex-end;justify-content:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(7,25,34,.42);pointer-events:auto;overscroll-behavior:contain}
   #julProjektbankenUI .pb-dialog-overlay[hidden]{display:none!important}
   #julProjektbankenUI .pb-dialog{position:relative;width:min(580px,100%);padding:20px 22px 18px;border-radius:20px;background:linear-gradient(145deg,#203b43,#13262d);border:1px solid rgba(197,170,110,.65);box-shadow:0 20px 60px rgba(5,19,29,.72),inset 0 1px rgba(255,255,255,.12);color:#f9edda;user-select:text}
   #julProjektbankenUI .pb-d-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
   #julProjektbankenUI .pb-d-badge{color:#ffe2a0;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
   #julProjektbankenUI .pb-d-right{display:flex;align-items:center;gap:10px}
   #julProjektbankenUI .pb-d-step{font-size:12px;color:#cbdcd4;font-weight:700}
   #julProjektbankenUI .pb-d-close{appearance:none;cursor:pointer;background:rgba(255,255,255,.08);border:1px solid rgba(255,241,209,.28);border-radius:10px;width:38px;height:38px;font-size:22px;line-height:1;color:#f9e9cf;display:grid;place-items:center;touch-action:manipulation}
   #julProjektbankenUI .pb-d-close:hover{background:rgba(255,255,255,.18)}
   #julProjektbankenUI .pb-d-quote{margin:0 0 16px;font-size:clamp(16px,2.3vw,20px);line-height:1.52;color:#fff7e8;font-weight:600}
   #julProjektbankenUI .pb-d-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
   #julProjektbankenUI .pb-d-btn{appearance:none;cursor:pointer;min-height:44px;padding:10px 18px;border-radius:10px;font:800 14px/1.2 system-ui,sans-serif;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
   #julProjektbankenUI .pb-d-primary{border:1px solid #e7c889;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#26352d;box-shadow:0 3px 0 #916e3c}
   #julProjektbankenUI .pb-d-primary:hover{background:#ffe5a7}
   #julProjektbankenUI .pb-d-secondary{border:1px solid rgba(170,191,158,.5);background:rgba(255,255,255,.08);color:#f5edda}
   #julProjektbankenUI .pb-d-secondary:hover{background:rgba(255,255,255,.16)}
   #julProjektbankenUI .pb-d-btn:focus-visible,#julProjektbankenUI .pb-d-close:focus-visible{outline:2px solid #ffe2a6;outline-offset:3px}
   @media (any-pointer:coarse),(max-width:900px){#julProjektbankenUI .pb-joy{display:block}}
   @media (max-width:600px){#julProjektbankenUI .pb-badge span{display:none}#julProjektbankenUI .pb-exit{padding:8px 12px;font-size:13px}#julProjektbankenUI .pb-dialog{padding:16px 17px 14px;border-radius:18px}#julProjektbankenUI .pb-d-quote{font-size:16px;line-height:1.48;margin-bottom:13px}}
   @media (max-height:460px){#julProjektbankenUI .pb-joy{width:98px;height:98px;bottom:max(12px,env(safe-area-inset-bottom));left:max(14px,env(safe-area-inset-left))}#julProjektbankenUI .pb-knob{left:29px;top:29px;width:36px;height:36px}#julProjektbankenUI .pb-dialog-overlay{padding:10px 14px 12px}#julProjektbankenUI .pb-dialog{padding:14px 18px 12px}#julProjektbankenUI .pb-d-quote{margin-bottom:10px;font-size:15.5px;line-height:1.42}}
  </style>
  <div class="pb-top">
   <button type="button" class="pb-exit" aria-label="Gå ut till Alfta">← Gå ut</button>
   <div class="pb-badge"><strong>Projektbanken</strong><span>Centrumhuset · Alfta</span></div>
  </div>
  <button type="button" class="pb-door-prompt" aria-label="Gå ut ur Projektbanken">
   <span class="pb-k" aria-hidden="true">E</span>
   <span class="pb-t">Gå ut</span>
  </button>
  <button type="button" class="pb-linda-prompt" aria-label="Prata med Linda">
   <span class="pb-k" aria-hidden="true">E</span>
   <span class="pb-t">Prata med Linda</span>
  </button>
  <div class="pb-dialog-overlay" role="dialog" aria-modal="true" aria-labelledby="pbLindaSpeaker" hidden>
   <div class="pb-dialog">
    <div class="pb-d-head">
     <span id="pbLindaSpeaker" class="pb-d-badge">${LINDA_NAME} · Projektbanken</span>
     <div class="pb-d-right">
      <span class="pb-d-step"></span>
      <button type="button" class="pb-d-close" aria-label="Stäng dialog">×</button>
     </div>
    </div>
    <p class="pb-d-quote"></p>
    <div class="pb-d-actions">
     <button type="button" class="pb-d-btn pb-d-secondary pb-d-back" hidden>Tillbaka</button>
     <button type="button" class="pb-d-btn pb-d-primary pb-d-next">Nästa</button>
    </div>
   </div>
  </div>
  <div class="pb-joy" aria-label="Styrspak"><div class="pb-knob"></div></div>
 `;
 document.body.appendChild(ui);

 const exitBtn = ui.querySelector('.pb-exit');
 const doorPrompt = ui.querySelector('.pb-door-prompt');
 const lindaPrompt = ui.querySelector('.pb-linda-prompt');
 const dialogOverlay = ui.querySelector('.pb-dialog-overlay');
 const dialogQuote = ui.querySelector('.pb-d-quote');
 const dialogStep = ui.querySelector('.pb-d-step');
 const dialogClose = ui.querySelector('.pb-d-close');
 const dialogBack = ui.querySelector('.pb-d-back');
 const dialogNext = ui.querySelector('.pb-d-next');
 const joyEl = ui.querySelector('.pb-joy');
 const knobEl = ui.querySelector('.pb-knob');

 // Hide overworld HUD bits cleanly while indoors (restored on exit)
 const overworldJoy = document.getElementById('joy');
 const prevJoyDisplay = overworldJoy ? overworldJoy.style.display : '';
 if (overworldJoy) overworldJoy.style.display = 'none';

 const keys = {};
 const stick = { x: 0, y: 0 };
 const stickCtrl = floatingStick({
  zone: joyEl,
  knob: knobEl,
  radius: 30,
  dead: 3,
  enabled: () => !lindaDialogueOpen,
  value: (sx, sy) => { stick.x = sx; stick.y = sy; }
 });

 function clearInputs() {
  for (const k of Object.keys(keys)) keys[k] = false;
  stick.x = 0;
  stick.y = 0;
  stickCtrl.release();
 }

 function renderLindaDialogue() {
  dialogQuote.textContent = LINDA_DIALOGUE[lindaDialogueIdx] || '';
  dialogStep.textContent = `${lindaDialogueIdx + 1} / ${LINDA_DIALOGUE.length}`;
  dialogBack.hidden = lindaDialogueIdx === 0;
  dialogNext.textContent = lindaDialogueIdx >= LINDA_DIALOGUE.length - 1 ? 'Stäng' : 'Nästa';
 }

 function openLindaDialogue() {
  if (closed || lindaDialogueOpen) return;
  lindaDialogueOpen = true;
  lindaDialogueIdx = 0;
  clearInputs();
  renderLindaDialogue();
  lindaPrompt.style.display = 'none';
  doorPrompt.style.display = 'none';
  joyEl.style.visibility = 'hidden';
  dialogOverlay.hidden = false;
  ui.classList.add('pb-talking');
  window.__julSfx?.play?.('ui-open');
 }

 function closeLindaDialogue() {
  if (!lindaDialogueOpen) return;
  lindaDialogueOpen = false;
  clearInputs();
  dialogOverlay.hidden = true;
  ui.classList.remove('pb-talking');
  joyEl.style.visibility = '';
  window.__julSfx?.play?.('ui-close');
 }

 function advanceLindaDialogue() {
  if (!lindaDialogueOpen) return;
  if (lindaDialogueIdx < LINDA_DIALOGUE.length - 1) {
   lindaDialogueIdx++;
   renderLindaDialogue();
   window.__julSfx?.play?.('ui-tap');
  } else {
   closeLindaDialogue();
  }
 }

 function nearExit() {
  return Math.hypot(player.x - PROJEKTBANKEN_EXIT_ZONE.x, player.z - PROJEKTBANKEN_EXIT_ZONE.z) < PROJEKTBANKEN_EXIT_ZONE.radius;
 }

 function nearLinda() {
  return Math.hypot(player.x - PROJEKTBANKEN_NPC_ANCHOR.x, player.z - PROJEKTBANKEN_NPC_ANCHOR.z) < LINDA_COLLIDER.interactRadius;
 }

 const enteredAt = performance.now();
 function triggerExit() {
  if (closed) return;
  if (performance.now() - enteredAt < 220) return;
  closeLindaDialogue();
  cleanup();
  window.__julSfx?.play?.('door-enter');
  onExit?.();
 }

 instantPress(exitBtn, triggerExit);
 instantPress(doorPrompt, triggerExit);
 instantPress(lindaPrompt, openLindaDialogue);
 dialogClose.addEventListener('click', closeLindaDialogue);
 dialogBack.addEventListener('click', () => {
  if (lindaDialogueIdx > 0) {
   lindaDialogueIdx--;
   renderLindaDialogue();
   window.__julSfx?.play?.('ui-tap');
  }
 });
 dialogNext.addEventListener('click', advanceLindaDialogue);
 dialogOverlay.addEventListener('click', e => {
  if (e.target === dialogOverlay) closeLindaDialogue();
 });

 function onKeyDown(e) {
  if (closed) return;
  if (document.body.dataset.diplomaOpen === '1' || window.__julInCredits) return;
  const k = e.key.toLowerCase();
  if (lindaDialogueOpen) {
   if (k === 'escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeLindaDialogue();
    return;
   }
   if (k === 'enter' || k === ' ' || k === 'e') {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) advanceLindaDialogue();
    return;
   }
   if (k === 'arrowleft' && !e.repeat && lindaDialogueIdx > 0) {
    e.preventDefault();
    lindaDialogueIdx--;
    renderLindaDialogue();
    return;
   }
   if (k === 'arrowright' && !e.repeat) {
    e.preventDefault();
    advanceLindaDialogue();
    return;
   }
   // Block all movement keys while dialogue is open
   e.stopPropagation();
   return;
  }
  if (k === 'escape') {
   e.preventDefault();
   e.stopImmediatePropagation();
   triggerExit();
   return;
  }
  if (k === 'e' && !e.repeat) {
   if (nearLinda()) {
    e.preventDefault();
    e.stopImmediatePropagation();
    openLindaDialogue();
    for (const fn of npcHooks) {
     try { fn({ anchor: PROJEKTBANKEN_NPC_ANCHOR, player: { ...player }, npc: LINDA_NAME }); } catch {}
    }
    return;
   }
   if (nearExit()) {
    e.preventDefault();
    e.stopImmediatePropagation();
    triggerExit();
    return;
   }
  }
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
   keys[k] = true;
   e.stopPropagation();
  }
 }

 function onKeyUp(e) {
  const k = e.key.toLowerCase();
  if (k in keys) keys[k] = false;
 }

 function onBlur() {
  for (const k of Object.keys(keys)) keys[k] = false;
  stick.x = 0;
  stick.y = 0;
  stickCtrl.release();
 }

 function onResize() {
  if (closed) return;
  try {
   applyRendererQuality(renderer, { kind: 'webgl' });
   renderer.setSize(window.innerWidth, window.innerHeight, false);
  } catch {}
 }

 window.addEventListener('keydown', onKeyDown, true);
 window.addEventListener('keyup', onKeyUp, true);
 window.addEventListener('blur', onBlur);
 window.addEventListener('resize', onResize);
 window.addEventListener('juljakten:orientation-change', onResize);

 const screenPt = new T.Vector3();
 let prevTime = performance.now();
 let lastW = 0, lastH = 0;

 // Expose inspection & future NPC integration API
 const api = {
  getNpcAnchor: () => PROJEKTBANKEN_NPC_ANCHOR,
  registerNpcHook: registerProjektbankenNpcHook,
  unregisterNpcHook: unregisterProjektbankenNpcHook,
  getState: () => ({
   active: !closed,
   player: { x: player.x, z: player.z },
   nearExit: nearExit(),
   nearLinda: nearLinda(),
   talkingToLinda: lindaDialogueOpen,
   dialogueIndex: lindaDialogueIdx,
   npcAnchor: PROJEKTBANKEN_NPC_ANCHOR
  }),
  openLindaDialogue,
  closeLindaDialogue,
  advanceLindaDialogue,
  setPlayerPosition: (x, z, yaw) => {
   if (!isProjektbankenBlocked(x, z)) {
    player.x = x;
    player.z = z;
    camPos.x = x;
    camPos.z = z;
    playerRoot.position.set(x, 0, z);
    if (typeof yaw === 'number') playerRoot.rotation.y = yaw;
    return true;
   }
   return false;
  },
  setCameraOverride: opts => { cameraOverride = opts || null; },
  exit: triggerExit
 };
 let cameraOverride = null;
 window.__julProjektbanken = api;

 function loop(now) {
  if (closed) return;
  const dt = Math.min(0.085, (now - prevTime) / 1000);
  prevTime = now;

  let mx = lindaDialogueOpen ? 0 : stick.x + (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  let mz = lindaDialogueOpen ? 0 : stick.y + (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  const len = Math.max(1, Math.hypot(mx, mz));
  const speed = 152;
  mx = (mx / len) * speed * dt;
  mz = (mz / len) * speed * dt;

  const oldX = player.x;
  const oldZ = player.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 3));
  for (let i = 0; i < steps; i++) {
   if (!isProjektbankenBlocked(player.x + mx / steps, player.z)) player.x += mx / steps;
   if (!isProjektbankenBlocked(player.x, player.z + mz / steps)) player.z += mz / steps;
  }

  playerRoot.position.set(player.x, 0, player.z);
  const landed = playerChar ? playerChar.update(player.x - oldX, player.z - oldZ, dt) : -1;
  if (landed >= 0) {
   const onCarpet = player.x > 45 && player.z > -218;
   footsteps.step(onCarpet, now);
  }

  // Smooth indoor orthographic camera follow with gentle room framing bounds
  const ww = window.innerWidth;
  const hh = window.innerHeight;
  if (ww !== lastW || hh !== lastH) {
   lastW = ww;
   lastH = hh;
   renderer.setSize(ww, hh, false);
  }

  const targetCamX = Math.max(-210, Math.min(210, player.x * 0.85));
  const targetCamZ = Math.max(-165, Math.min(185, player.z));
  camPos.x += (targetCamX - camPos.x) * Math.min(1, dt * 8.5);
  camPos.z += (targetCamZ - camPos.z) * Math.min(1, dt * 8.5);

  const aspect = ww / Math.max(1, hh);
  if (camera.aspect !== aspect) {
   camera.aspect = aspect;
   camera.updateProjectionMatrix();
  }
  const distScale = cameraOverride?.distScale ?? (ww < 600 ? 1.24 : hh < 460 ? 0.96 : 1.0);
  const cx = cameraOverride?.x ?? camPos.x;
  const cz = cameraOverride?.z ?? camPos.z;
  const ox = cameraOverride?.ox ?? 0;
  const oy = (cameraOverride?.oy ?? 560) * distScale;
  const oz = (cameraOverride?.oz ?? 580) * distScale;
  camera.position.set(cx + ox, oy, cz + oz);
  camera.lookAt(cx, 16, cz - 14);
  camera.updateMatrixWorld();

  const atLinda = nearLinda();
  linda.update(dt, now, player, { isNear: atLinda, talking: lindaDialogueOpen });

  // Position world-anchored prompts ("E · Prata med Linda" and "E · Gå ut")
  const showLinda = atLinda && !lindaDialogueOpen;
  lindaPrompt.style.display = showLinda ? 'flex' : 'none';
  if (showLinda) {
   screenPt.set(PROJEKTBANKEN_NPC_ANCHOR.x, 78, PROJEKTBANKEN_NPC_ANCHOR.z).project(camera);
   const lx = Math.max(88, Math.min(ww - 88, (screenPt.x * 0.5 + 0.5) * ww));
   const ly = Math.max(66, Math.min(hh - 16, (0.5 - screenPt.y * 0.5) * hh - 6));
   lindaPrompt.style.left = lx.toFixed(1) + 'px';
   lindaPrompt.style.top = ly.toFixed(1) + 'px';
  }

  const showDoor = nearExit() && !showLinda && !lindaDialogueOpen;
  doorPrompt.style.display = showDoor ? 'flex' : 'none';
  if (showDoor) {
   screenPt.set(player.x, 66, player.z).project(camera);
   const px = Math.max(64, Math.min(ww - 64, (screenPt.x * 0.5 + 0.5) * ww));
   const py = Math.max(64, Math.min(hh - 16, (0.5 - screenPt.y * 0.5) * hh - 6));
   doorPrompt.style.left = px.toFixed(1) + 'px';
   doorPrompt.style.top = py.toFixed(1) + 'px';
  }

  // Subtle warm shimmer on fairy lights
  fairyMat.color.setHSL(0.115, 0.95, 0.78 + Math.sin(now * 0.0032) * 0.04);

  renderer.render(scene, camera);
  rafId = requestAnimationFrame(loop);
 }

 function cleanup() {
  if (closed) return;
  closed = true;
  if (rafId) cancelAnimationFrame(rafId);
  window.removeEventListener('keydown', onKeyDown, true);
  window.removeEventListener('keyup', onKeyUp, true);
  window.removeEventListener('blur', onBlur);
  window.removeEventListener('resize', onResize);
  window.removeEventListener('juljakten:orientation-change', onResize);
  stickCtrl.release();
  linda.dispose();
  footsteps.dispose();
  ui.remove();
  if (overworldJoy) overworldJoy.style.display = prevJoyDisplay;
  if (mainAudio && prevMainVol !== null && !window.__julAudio?.isMuted?.()) {
   try { mainAudio.volume = prevMainVol; } catch {}
  }
  // Dispose player model geometries & materials created solely for this indoor session
  playerRoot.traverse(o => {
   if (o.isMesh) {
    if (o.geometry) disposables.geometries.add(o.geometry);
    if (Array.isArray(o.material)) o.material.forEach(m => disposables.materials.add(m));
    else if (o.material) disposables.materials.add(o.material);
   }
  });
  for (const g of disposables.geometries) { try { g.dispose(); } catch {} }
  for (const m of disposables.materials) { try { m.dispose(); } catch {} }
  for (const tx of disposables.textures) { try { tx.dispose(); } catch {} }
  disposables.geometries.clear();
  disposables.materials.clear();
  disposables.textures.clear();
  if (window.__julProjektbanken === api) delete window.__julProjektbanken;
 }

 rafId = requestAnimationFrame(loop);
 return { exit: triggerExit, dispose: cleanup, api };
}
