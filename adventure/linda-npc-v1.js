/* Juljakten i Alfta — v4.07: Linda NPC at Projektbanken
   Stylized 3D character inspired by Linda's reference photograph:
   blonde hair in a high bun with dark scrunchie & face-framing strands,
   expressive arched eyebrows, friendly smile, dark navy quilted winter coat
   with oversized plush collar, subtle breathing, friendly wave, and smooth
   turn-toward-player behavior. */

export const LINDA_NAME = 'Linda';

export const LINDA_DIALOGUE = Object.freeze([
 'Hej och välkommen till Projektbanken! Vad roligt att du hittade hit!',
 'Den 28 december bjuder vi in alla barn i Alfta till en gemensam julklappsutdelning med lotteri här hos oss.',
 'Alla barn är välkomna, oavsett om ni har spelat Juljakten eller inte.',
 'Vi hoppas att vi ses! God jul och lycka till med äventyret!'
]);

export const LINDA_COLLIDER = Object.freeze({
 x: -38,
 z: 112,
 r: 15,
 interactRadius: 72
});

function makeLindaSkinTexture(T) {
 if (typeof document === 'undefined') return null;
 const cv = document.createElement('canvas');
 cv.width = 512;
 cv.height = 256;
 const q = cv.getContext('2d');
 q.fillStyle = '#ebbfa2';
 q.fillRect(0, 0, 512, 256);
 const drawAt = (uOffset, y, fn) => {
  for (const wrap of [0, 512]) {
   fn(((uOffset % 1 + 1) % 1) * 512 + wrap - (uOffset > 0.5 ? 512 : 0), y);
  }
 };
 // Soft rosy-pink cheek blush (flat surface shading, no protruding balls)
 for (const side of [-1, 1]) {
  drawAt(side * 0.088, 138, (cx, cy) => {
   const rg = q.createRadialGradient(cx, cy, 4, cx, cy, 34);
   rg.addColorStop(0, 'rgba(224, 128, 122, 0.36)');
   rg.addColorStop(1, 'rgba(224, 128, 122, 0)');
   q.fillStyle = rg;
   q.beginPath();
   q.ellipse(cx, cy, 36, 24, 0, 0, Math.PI * 2);
   q.fill();
  });
 }
 // Gentle under-nose warmth and subtle chin shadow
 for (const nx of [0, 512]) {
  q.fillStyle = 'rgba(176, 118, 92, 0.18)';
  q.beginPath();
  q.ellipse(nx, 148, 11, 4, 0, 0, Math.PI * 2);
  q.fill();
 }
 const jg = q.createLinearGradient(0, 212, 0, 256);
 jg.addColorStop(0, 'rgba(172, 114, 88, 0)');
 jg.addColorStop(1, 'rgba(158, 102, 78, 0.24)');
 q.fillStyle = jg;
 q.fillRect(0, 212, 512, 44);
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

export function createLindaNpc(T, { initialYaw = -0.25 } = {}) {
 const root = new T.Group();
 root.name = 'Linda';

 const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
 const up = V(0, 1, 0);

 const colors = {
  coat: '#1e2e42',
  coatMid: '#24374e',
  coatDark: '#152130',
  seam: '#131d2a',
  cuff: '#182434',
  zip: '#8c96a2',
  pants: '#252c36',
  boot: '#1f2329',
  sole: '#14171c',
  skin: '#ebbfa2',
  hairRoot: '#a88f62',
  hair: '#d5b97f',
  hairBright: '#e6d09c',
  scrunchie: '#1b222c',
  brow: '#6e5238',
  lash: '#3b3028',
  eye: '#5a839b',
  pupil: '#222b33',
  lip: '#bc6f65'
 };

 const geometries = new Set();
 const materials = {};
 const textures = new Set();
 const matList = new Set();
 const trackGeo = g => { geometries.add(g); return g; };
 const mat = c => {
  if (materials[c]) return materials[c];
  const m = new T.MeshStandardMaterial({
   color: colors[c] || c,
   roughness: c === 'coat' || c === 'coatMid' || c === 'coatDark' ? 0.72 : c === 'zip' ? 0.38 : 0.86,
   metalness: c === 'zip' ? 0.55 : 0.02
  });
  materials[c] = m;
  matList.add(m);
  return m;
 };

 const skinTex = makeLindaSkinTexture(T);
 if (skinTex) textures.add(skinTex);
 const headSkinMat = new T.MeshStandardMaterial({
  color: 0xffffff,
  map: skinTex || null,
  roughness: 0.84,
  metalness: 0
 });
 if (!skinTex) headSkinMat.color.set(colors.skin);
 matList.add(headSkinMat);

 const sphere = trackGeo(new T.SphereGeometry(1, 22, 16));
 const mesh = (parent, g, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
 };
 const ball = (parent, c, x, y, z, sx, sy, sz) => {
  const o = mesh(parent, sphere, c, x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
 };
 const grp = (parent, name, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent.add(g);
  return g;
 };
 const lathe = (parent, rings, m, zs = 1) => {
  const g = trackGeo(new T.LatheGeometry(rings.map(([r, y]) => new T.Vector2(r, y)), 28));
  const o = mesh(parent, g, m);
  o.scale.z = zs;
  return o;
 };
 const rod = (parent, a, b, r, c) => {
  const av = V(...a), bv = V(...b), d = bv.clone().sub(av);
  const g = trackGeo(new T.CylinderGeometry(r, r, d.length(), 10));
  const o = mesh(parent, g, c);
  o.position.copy(av).lerp(bv, 0.5);
  o.quaternion.setFromUnitVectors(up, d.normalize());
  return o;
 };
 const ring = (parent, c, x, y, z, r, thick, zs = 1) => {
  const g = trackGeo(new T.TorusGeometry(r, thick, 8, 36));
  const o = mesh(parent, g, c, x, y, z);
  o.rotation.x = Math.PI / 2;
  o.scale.y = zs;
  return o;
 };

 // Soft 5-layer contact shadow matching overworld character style
 const shadow = grp(root, 'Shadow');
 const shadowGeo = trackGeo(new T.CircleGeometry(1, 36));
 for (let i = 0; i < 5; i++) {
  const sm = new T.MeshBasicMaterial({
   color: '#2c373e',
   transparent: true,
   opacity: 0.048,
   depthWrite: false,
   polygonOffset: true,
   polygonOffsetFactor: -1,
   polygonOffsetUnits: -1
  });
  matList.add(sm);
  const m = new T.Mesh(shadowGeo, sm);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.35 + i * 0.01;
  m.scale.set(14.5 - i * 1.9, 10.2 - i * 1.15, 1);
  shadow.add(m);
 }

 // ---- LEGS & WINTER BOOTS (natural adult stance) ----
 for (const k of [-1, 1]) {
  const legG = grp(root, k < 0 ? 'Left leg' : 'Right leg', k * 4.4, 0, 0);
  lathe(legG, [[3.1, 4.5], [3.5, 12], [4.1, 22]], 'pants', 0.96);
  // Dark winter ankle boot with sturdy sole grounded at y = 0
  ball(legG, 'boot', 0, 2.2, 1.4, 3.3, 2.4, 4.8);
  ball(legG, 'boot', 0, 4.4, 0.1, 3.1, 2.2, 3.1);
  ball(legG, 'sole', 0, 0.65, 1.45, 3.4, 0.72, 4.95);
 }

 // ---- TORSO: DARK NAVY PADDED/QUILTED WINTER COAT ----
 const body = grp(root, 'Coat body', 0, 17, 0);
 // Long mid-thigh puffer coat silhouette (y=17..49 world)
 lathe(body, [
  [0, -1],
  [9.8, -0.5],
  [10.8, 3.5],
  [10.3, 9],
  [9.6, 15.5],
  [9.8, 22],
  [10.4, 28],
  [9.6, 30.8],
  [6.8, 32.6],
  [0, 32.8]
 ], 'coat', 0.78);

 // Horizontal puffer quilting seams & subtle rounded baffle fullness
 for (const [qy, qr] of [[5.5, 10.6], [12, 9.95], [18.5, 9.7], [25, 10.15]]) {
  ring(body, 'seam', 0, qy, 0, qr, 0.34, 0.79);
 }
 // Front zipper placket & delicate silver pull tab
 rod(body, [0, -0.2, 8.2], [0, 30.6, 7.6], 0.38, 'coatDark');
 rod(body, [0, 0.1, 8.5], [0, 30.0, 7.95], 0.16, 'zip');
 ball(body, 'zip', 0.15, 29.2, 8.35, 0.35, 0.7, 0.18);

 // Subtle angled side pockets
 for (const k of [-1, 1]) {
  rod(body, [k * 5.6, 11.2, 6.9], [k * 7.4, 6.8, 6.6], 0.32, 'seam');
 }

 // Plush oversized puffer collar & hood resting behind neck (iconic detail from photo!)
 const collar = grp(body, 'Puffer collar', 0, 31.8, -0.1);
 lathe(collar, [
  [6.4, -0.8],
  [8.6, 0.4],
  [9.5, 2.8],
  [9.3, 5.4],
  [7.8, 6.9],
  [5.4, 6.5]
 ], 'coatMid', 0.88);
 // Cozy hood volume folded neatly behind collar
 ball(collar, 'coatDark', 0, 3.0, -5.6, 8.2, 5.0, 4.4);
 // Subtle collar chin-rim seam
 ring(collar, 'seam', 0, 4.9, 0.2, 8.2, 0.28, 0.89);

 // ---- HEAD, EXPRESSIVE FACE & BLONDE HIGH-BUN HAIR ----
 const head = grp(body, 'Head', 0, 42.4, 0.35);
 // Natural oval adult head silhouette
 const headGeo = lathe(head, [
  [0, -6.9],
  [4.0, -6.2],
  [5.9, -4.1],
  [6.8, -1.0],
  [7.0, 2.2],
  [6.4, 5.2],
  [4.6, 7.1],
  [0, 7.7]
 ], headSkinMat, 0.90);
 headGeo.rotation.y = Math.PI; // align UV center (+Z) to face forward cleanly

 // Soft small ears
 for (const k of [-1, 1]) {
  ball(head, 'skin', k * 6.6, 0.1, -0.4, 1.05, 1.85, 1.2);
 }

 // Full pulled-back warm blonde hair cap following scalp cleanly down to natural forehead hairline
 ball(head, 'hairRoot', 0, 3.65, -0.35, 7.22, 5.4, 6.82);
 ball(head, 'hair', 0, 2.5, -2.9, 6.95, 5.4, 4.65);
 // Soft front swept bangs/crown strands bridging naturally into the high bun
 ball(head, 'hair', 0, 5.55, 2.15, 5.4, 2.35, 3.85);
 ball(head, 'hairBright', -1.8, 5.95, 1.3, 2.9, 2.1, 3.1);
 ball(head, 'hairBright', 1.8, 5.95, 1.3, 2.9, 2.1, 3.1);
 // Smooth side swept strands pulled upward toward bun
 for (const k of [-1, 1]) {
  const sweep = ball(head, 'hairRoot', k * 4.7, 3.5, 1.35, 2.65, 3.55, 4.25);
  sweep.rotation.z = k * 0.28;
  // Soft blonde face-framing wispy strand falling naturally beside cheek into collar
  rod(head, [k * 5.6, 2.2, 2.8], [k * 6.3, -1.8, 2.45], 0.96, 'hair');
  rod(head, [k * 6.3, -1.8, 2.45], [k * 5.95, -5.0, 1.4], 0.78, 'hairBright');
 }
 // Dark navy/black scrunchie + playful blonde high top bun (matching photo!)
 const scrunchie = ring(head, 'scrunchie', 0, 8.75, -0.55, 2.65, 0.95, 0.96);
 scrunchie.rotation.x = Math.PI / 2 - 0.16;
 const bun = grp(head, 'High bun', 0, 10.15, -0.95);
 ball(bun, 'hair', 0, 0.3, 0, 3.45, 2.75, 3.25);
 ball(bun, 'hairBright', 1.0, 1.15, -0.35, 2.25, 1.55, 1.85);
 ball(bun, 'hairBright', -1.0, 0.75, 0.55, 1.95, 1.45, 1.65);

 // Delicate refined nose
 ball(head, 'skin', 0, -0.4, 6.35, 0.85, 1.05, 0.95);

 // Expressive bright blue-grey eyes + blink animation support
 const eyes = [];
 for (const k of [-1, 1]) {
  const eye = grp(head, 'Eye', k * 2.45, 1.2, 5.75);
  ball(eye, '#f8f5ef', 0, 0, 0, 1.32, 1.02, 0.42);
  ball(eye, 'eye', 0.04 * k, 0.02, 0.32, 0.76, 0.82, 0.28);
  ball(eye, 'pupil', 0.05 * k, 0.02, 0.50, 0.44, 0.52, 0.14);
  ball(eye, '#ffffff', 0.25, 0.28, 0.62, 0.20, 0.20, 0.08);
  // Subtle upper lash line
  rod(eye, [-1.2, 0.78, 0.22], [1.2, 0.78, 0.22], 0.14, 'lash');
  eyes.push(eye);

  // Distinctive arched brown eyebrows (signature likeness feature from Linda's photo!)
  rod(head, [k * 1.1, 3.02, 5.74], [k * 2.52, 3.72, 5.82], 0.25, 'brow');
  rod(head, [k * 2.52, 3.72, 5.82], [k * 3.95, 2.88, 5.25], 0.22, 'brow');
 }

 // Friendly warm smile
 rod(head, [-1.65, -2.55, 5.58], [-0.7, -2.98, 5.95], 0.19, 'lip');
 rod(head, [-0.7, -2.98, 5.95], [0.7, -2.98, 5.95], 0.19, 'lip');
 rod(head, [0.7, -2.98, 5.95], [1.65, -2.55, 5.58], 0.19, 'lip');

 // ---- ARTICULATED ARMS (LEFT RELAXED, RIGHT FRIENDLY WAVE) ----
 function makeSleeve(side) {
  const upper = grp(body, side < 0 ? 'Left shoulder' : 'Right shoulder', side * 10.6, 28.0, 0.2);
  ball(upper, 'coatMid', 0, -0.6, 0, 3.65, 3.8, 3.55);
  lathe(upper, [[2.9, -9.2], [3.65, -5.0], [3.5, -0.5]], 'coat', 0.96);
  ring(upper, 'seam', 0, -4.8, 0, 3.58, 0.24, 0.97);

  const lower = grp(upper, 'Elbow', 0, -9.0, 0);
  ball(lower, 'coatMid', 0, 0, 0, 3.0, 2.6, 2.9);
  lathe(lower, [[2.65, -8.5], [3.4, -4.2], [3.05, 0]], 'coat', 0.96);
  ring(lower, 'seam', 0, -4.2, 0, 3.3, 0.22, 0.97);
  // Snug ribbed winter cuff
  lathe(lower, [[1.95, -9.8], [2.45, -8.5], [2.65, -8.3]], 'cuff', 0.94);
  // Natural open waving hand + thumb
  const hand = grp(lower, 'Hand', 0, -11.3, 0.1);
  ball(hand, 'skin', 0, 0, 0, 1.85, 2.35, 1.05);
  ball(hand, 'skin', -side * 1.65, 0.55, 0.35, 0.72, 1.25, 0.65);
  return { upper, lower, hand };
 }

 const leftArm = makeSleeve(-1);
 const rightArm = makeSleeve(1);

 // Default relaxed pose
 leftArm.upper.rotation.set(-0.08, 0, -0.14);
 leftArm.lower.rotation.set(-0.22, 0, 0.04);

 let facing = initialYaw;
 root.rotation.y = facing;
 let time = 0;

 function update(dt = 1 / 60, now = 0, playerPos = null, { isNear = false, talking = false } = {}) {
  dt = Math.min(0.1, Math.max(0.001, dt));
  time += dt;

  // Smoothly turn to face the player when nearby or in dialogue
  let targetYaw = initialYaw;
  if (playerPos && (isNear || talking)) {
   targetYaw = Math.atan2(playerPos.x - root.position.x, playerPos.z - root.position.z);
  }
  const diff = Math.atan2(Math.sin(targetYaw - facing), Math.cos(targetYaw - facing));
  facing += diff * (1 - Math.exp(-dt * 6.5));
  root.rotation.y = facing;

  // Subtle natural idle breathing
  const breath = Math.sin(time * 2.1);
  body.position.y = 17 + breath * 0.32;
  head.rotation.x = -breath * 0.025 + (talking ? Math.sin(time * 4.2) * 0.035 : 0);
  head.rotation.z = talking ? Math.sin(time * 2.6) * 0.045 : Math.sin(time * 1.1) * 0.02;

  // Left arm gentle relaxed breathing sway
  leftArm.upper.rotation.z = -0.15 - breath * 0.015;
  leftArm.upper.rotation.x = -0.06;

  // Friendly waving animation: arm out slightly with bent elbow raised upright waving cheerfully
  const waveCycle = (time % 5.8);
  const idleWave = waveCycle < 2.4 ? Math.sin((waveCycle / 2.4) * Math.PI) : 0;
  const waveBlend = talking ? 0.95 : isNear ? 1.0 : Math.max(0.28, idleWave * 0.9);
  const waveOsc = Math.sin(time * 6.4);

  rightArm.upper.rotation.z = 0.16 + waveBlend * 1.32;
  rightArm.upper.rotation.x = -0.10 - waveBlend * 0.28;
  rightArm.lower.rotation.z = 0.04 + waveBlend * (1.28 + waveOsc * 0.28);
  rightArm.lower.rotation.x = -0.18 - waveBlend * 0.12;

  // Gentle natural blinking
  const blink = (time + 1.4) % 4.3;
  const eyeScaleY = blink < 0.13 ? Math.max(0.1, Math.abs(blink - 0.065) / 0.065) : 1;
  for (const e of eyes) e.scale.y = eyeScaleY;
 }

 function dispose() {
  for (const g of geometries) { try { g.dispose(); } catch {} }
  for (const m of matList) { try { m.dispose(); } catch {} }
  for (const tx of textures) { try { tx.dispose(); } catch {} }
  geometries.clear();
  matList.clear();
  textures.clear();
 }

 update(0.016, 0, null, { isNear: false, talking: false });
 return { root, head, leftArm, rightArm, update, dispose };
}
