/* Juljakten i Alfta — Stage 1 of the new finale: Räddningen av Dan.
   Localized NE secret-passage snow wall, protruding cross-country skis,
   stylized 3D Dan character (likeness reference: Johan's uploaded photo),
   and animated digging rescue sequence with snow particles and procedural SFX. */

export const DAN_LOC = {
 wallZ: -2470,
 wallMinX: 2180,
 wallMaxX: 2800,
 wallHalfDepth: 55,
 skisX: 2495,
 skisZ: -2415,
 triggerX: 2495,
 triggerZ: -2365,
 triggerDist: 145
};

export function isDanWallBlocked(x, z, danRescued) {
 if (danRescued) return false;
 return x >= DAN_LOC.wallMinX && x <= DAN_LOC.wallMaxX
  && z >= DAN_LOC.wallZ - DAN_LOC.wallHalfDepth
  && z <= DAN_LOC.wallZ + DAN_LOC.wallHalfDepth;
}

/* Subtle flat shading texture for the original lathe head: soft healthy cheek blush,
   gentle nose-underside shadow & subtle chin cleft (replaces protruding spherical balls). */
function makeSubtleHeadShade(T) {
 if (typeof document === 'undefined') return null;
 const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
 const q = cv.getContext('2d');
 q.fillStyle = '#deb089'; q.fillRect(0, 0, 512, 256);
 // Three.js LatheGeometry places +Z (front) at u=0 (and wraps seamlessly at u=1)!
 const drawAt = (uOffset, y, drawFn) => {
  for (const wrap of [0, 512]) drawFn(((uOffset % 1 + 1) % 1) * 512 + wrap - (uOffset > 0.5 ? 512 : 0), y);
 };
 for (const side of [-1, 1]) {
  drawAt(side * 0.085, 138, (cx, cy) => {
   const rg = q.createRadialGradient(cx, cy, 3, cx, cy, 32);
   rg.addColorStop(0, 'rgba(216,132,110,0.28)'); rg.addColorStop(1, 'rgba(216,132,110,0)');
   q.fillStyle = rg; q.beginPath(); q.ellipse(cx, cy, 34, 22, 0, 0, Math.PI * 2); q.fill();
  });
 }
 // Soft under-nose shadow & subtle chin cleft (replaces protruding chin/nostril spheres)
 for (const nx of [0, 512]) {
  q.fillStyle = 'rgba(162,108,78,0.24)'; q.beginPath(); q.ellipse(nx, 146, 12, 4.5, 0, 0, Math.PI * 2); q.fill();
  const cg = q.createRadialGradient(nx, 206, 1, nx, 206, 11);
  cg.addColorStop(0, 'rgba(156,100,72,0.30)'); cg.addColorStop(1, 'rgba(156,100,72,0)');
  q.fillStyle = cg; q.fillRect(nx - 12, 192, 24, 28);
 }
 // Gentle jaw underside warmth
 const jg = q.createLinearGradient(0, 216, 0, 256);
 jg.addColorStop(0, 'rgba(162,106,76,0)'); jg.addColorStop(1, 'rgba(148,96,68,0.22)');
 q.fillStyle = jg; q.fillRect(0, 216, 512, 40);
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx;
}

/* Stylized elderly male cross-country skier based directly on v3.64's dan-rescue-v1.js
   with protruding spherical cheek/chin/nose/brow balls removed and flatter eye placement. */
export function createDanModel(T) {
 const root = new T.Group();
 root.name = 'Dan';
 const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
 const up = V(0, 1, 0);

 const colors = {
  navy: '#1e3c5e',
  navyDark: '#162b45',
  navyLight: '#2b527d',
  red: '#b83238',
  white: '#f2f5f7',
  pants: '#222b36',
  boot: '#272c33',
  glove: '#2c3440',
  skin: '#deb089',
  skinShade: '#c6916d',
  cheek: '#d6927c',
  hair: '#eaedf0',
  hairShade: '#cfd6dc',
  brow: '#f1f3f5',
  eye: '#5a7f96',
  pupil: '#232e38',
  lip: '#b47463',
  crease: '#be8968'
 };
 const materials = {};
 const mat = c => materials[c] || (materials[c] = new T.MeshStandardMaterial({
  color: colors[c] || c, roughness: 0.86, metalness: 0.02
 }));
 const sphere = new T.SphereGeometry(1, 20, 14);
 const mesh = (p, g, c, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(g, mat(c));
  m.position.set(x, y, z);
  p.add(m);
  return m;
 };
 const ball = (p, c, x, y, z, sx, sy, sz) => {
  const m = mesh(p, sphere, c, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
 };
 const grp = (p, name, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  p.add(g);
  return g;
 };
 const lathe = (p, rings, c, zs = 1) => {
  const m = mesh(p, new T.LatheGeometry(rings.map(([r, y]) => new T.Vector2(r, y)), 28), c);
  m.scale.z = zs;
  return m;
 };
 const rod = (p, a, b, r, c) => {
  const av = V(...a), bv = V(...b), d = bv.clone().sub(av);
  const m = mesh(p, new T.CylinderGeometry(r, r, d.length(), 10), c);
  m.position.copy(av).lerp(bv, 0.5);
  m.quaternion.setFromUnitVectors(up, d.normalize());
  return m;
 };
 const ring = (p, c, x, y, z, r, thick, zs = 1) => {
  const m = mesh(p, new T.TorusGeometry(r, thick, 8, 32), c, x, y, z);
  m.rotation.x = Math.PI / 2;
  m.scale.y = zs;
  return m;
 };

 // Soft ground contact shadow
 for (let i = 0; i < 4; i++) {
  const sh = new T.Mesh(
   new T.CircleGeometry(1, 32),
   new T.MeshBasicMaterial({ color: '#39464e', transparent: true, opacity: 0.055, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.14 + i * 0.005;
  sh.scale.set(14 - i * 1.8, 9.5 - i * 1.1, 1);
  root.add(sh);
 }

 // Legs & Nordic cross-country ski boots
 const legs = [];
 for (const k of [-1, 1]) {
  const leg = grp(root, k < 0 ? 'Left leg' : 'Right leg', k * 4.9, 25, 0);
  lathe(leg, [[0, -23], [3.1, -23], [3.5, -13], [4.2, -4], [4.6, 1], [0, 1]], 'pants', 0.96);
  // Crisp white/red racing stripe down outer thigh
  rod(leg, [k * 4.1, -18, 0.2], [k * 4.5, -3, 0.2], 0.34, 'white');
  rod(leg, [k * 4.2, -11, 0.2], [k * 4.4, -4, 0.2], 0.18, 'red');
  // XC Ski boot
  const boot = grp(leg, 'Boot', 0, -22.2, 0.8);
  ball(boot, 'boot', 0, -0.3, 1.4, 3.0, 2.2, 4.9);
  ball(boot, 'red', 0, 0.4, 0.4, 2.85, 0.85, 3.1);
  ball(boot, 'white', 0, -2.1, 1.5, 3.05, 0.45, 5.0);
  legs.push(leg);
 }

 // Torso — classic fitted Nordic cross-country ski jacket
 const body = grp(root, 'Torso', 0, 26.5, 0);
 lathe(body, [
  [0, -1.5], [7.8, -1.2], [9.4, 1.0], [9.1, 6.0], [9.8, 12.5], [10.4, 18.0],
  [9.6, 21.6], [6.2, 23.2], [3.8, 23.5], [0, 23.5]
 ], 'navy', 0.72);
 // Classic Nordic white & red chest band + zipper
 ring(body, 'white', 0, 14.2, 0, 9.7, 0.85, 0.725);
 ring(body, 'red', 0, 12.3, 0, 9.55, 0.62, 0.725);
 ring(body, 'navyDark', 0, -0.5, 0, 8.9, 0.55, 0.72);
 rod(body, [0, -0.8, 6.55], [0, 22.8, 6.2], 0.28, 'navyDark');
 rod(body, [0.18, 0.2, 6.75], [0.18, 21.8, 6.45], 0.12, 'white');
 // Warm stand-up XC ski collar
 lathe(body, [[0, 22.2], [4.6, 22.2], [5.1, 24.5], [4.7, 26.2], [0, 26.2]], 'navyDark', 0.88);
 ring(body, 'red', 0, 25.8, 0, 4.7, 0.24, 0.88);

 // Neck
 ball(body, 'skin', 0, 26.2, 0.3, 3.65, 3.2, 3.3);

 // Head — exact original v3.64 lathe shape & short white hair (protruding cheek/chin/nose spheres removed!)
 const head = grp(body, 'Head', 0, 32.8, 0.55);
 const headShadeTex = makeSubtleHeadShade(T);
 const headMesh = new T.Mesh(
  new T.LatheGeometry([
   [0, -7.2], [2.4, -6.9], [4.7, -5.6], [5.9, -3.2], [6.3, 0.2],
   [6.35, 3.0], [5.8, 5.5], [4.4, 7.2], [2.2, 8.0], [0, 8.15]
  ].map(([r, y]) => new T.Vector2(r, y)), 28),
  new T.MeshStandardMaterial({ map: headShadeTex || undefined, color: headShadeTex ? '#ffffff' : colors.skin, roughness: 0.86, metalness: 0.02 })
 );
 headMesh.scale.z = 0.90;
 head.add(headMesh);

 // Outer ears (preserved, slightly flatter against head)
 for (const k of [-1, 1]) {
  ball(head, 'skin', k * 6.08, -0.3, -0.3, 0.82, 1.85, 1.05);
  ball(head, 'skinShade', k * 6.32, -0.3, 0.15, 0.28, 0.98, 0.36);
 }

 // Original short white hair: receding gently on forehead, fuller at temples, back & crown (preserved)
 ball(head, 'hair', 0, 5.1, -1.7, 6.25, 4.2, 5.15);
 ball(head, 'hair', 0, 2.5, -3.6, 6.05, 4.4, 3.4);
 ball(head, 'hairShade', 0, -0.7, -4.4, 5.4, 2.8, 2.4);
 ball(head, 'hair', -0.6, 7.6, -0.2, 3.4, 1.65, 3.1);
 ball(head, 'hair', 1.4, 7.2, -0.8, 2.8, 1.45, 2.7);
 ball(head, 'hairShade', -2.4, 6.7, -1.2, 2.2, 1.2, 2.2);
 for (const k of [-1, 1]) {
  ball(head, 'hair', k * 5.35, 3.2, -0.2, 1.45, 2.7, 3.0);
  ball(head, 'hair', k * 5.65, 1.5, -1.1, 1.15, 2.2, 2.2);
  ball(head, 'hairShade', k * 4.55, 5.0, 1.2, 1.55, 1.35, 2.1);
 }

 // Subtle horizontal forehead lines resting flush on forehead surface
 for (const [y, w] of [[3.5, 2.7], [4.45, 2.1]]) {
  rod(head, [-w, y, 5.42], [w, y, 5.42], 0.072, 'crease');
 }

 // Kind blue-grey eyes — flush against front face (zero bulging, zero clipping!) + clean pale eyebrows
 const eyes = [];
 for (const k of [-1, 1]) {
  const eye = grp(head, 'Eye', k * 2.15, 0.85, 5.34);
  eye.rotation.y = k * 0.34; // follow face curvature so full eye & centered iris sit cleanly flush!
  ball(eye, '#f7f3ec', 0, 0, 0, 1.08, 0.72, 0.16);
  ball(eye, 'eye', 0, 0, 0.12, 0.56, 0.60, 0.08);
  ball(eye, 'pupil', 0, 0, 0.17, 0.30, 0.32, 0.05);
  ball(eye, '#ffffff', 0.14, 0.14, 0.21, 0.12, 0.12, 0.025);
  eyes.push(eye);
  // Signature pale eyebrows slightly arched & flush on brow curve
  const brow = ball(head, 'brow', k * 2.18, 2.12, 5.40, 1.42, 0.30, 0.14);
  brow.rotation.z = k * -0.10;
  brow.rotation.y = k * 0.34;
  // Subtle smile creases near outer eye corners
  rod(head, [k * 3.45, 0.85, 4.78], [k * 3.98, 0.55, 4.42], 0.055, 'crease');
 }

 // Single clean low-profile nose (extra bulbous tip & nostril balls removed!)
 ball(head, 'skin', 0, -0.65, 5.72, 0.72, 1.0, 0.52);

 // Warm friendly closed-mouth smile + gentle nasolabial lines resting flush on cheek surface
 rod(head, [-1.45, -3.15, 5.20], [-0.55, -3.35, 5.44], 0.145, 'lip');
 rod(head, [-0.55, -3.35, 5.44], [0.55, -3.35, 5.44], 0.145, 'lip');
 rod(head, [0.55, -3.35, 5.44], [1.45, -3.15, 5.20], 0.145, 'lip');
 for (const k of [-1, 1]) {
  rod(head, [k * 1.85, -1.85, 5.10], [k * 2.28, -3.12, 4.78], 0.062, 'crease');
 }

 // Articulated arms (winter XC sleeves + gloves)
 const arms = [];
 for (const k of [-1, 1]) {
  const sh = grp(body, k < 0 ? 'Left arm' : 'Right arm', k * 9.8, 19.6, 0);
  ball(sh, 'navy', 0, -0.5, 0, 3.2, 3.2, 3.1);
  lathe(sh, [[0, -10.2], [2.4, -10.2], [2.9, -3.5], [3.1, 0], [0, 0]], 'navyLight', 0.94);
  ring(sh, 'white', 0, -5.0, 0, 2.75, 0.34, 0.94);
  ring(sh, 'red', 0, -10.0, 0, 2.45, 0.36, 0.94);
  const el = grp(sh, 'Forearm', 0, -10.0, 0);
  lathe(el, [[0, -8.5], [2.05, -8.5], [2.4, -2.5], [2.4, 0], [0, 0]], 'navy', 0.95);
  ball(el, 'glove', 0, -9.8, 0.2, 2.15, 2.6, 1.85);
  ball(el, 'glove', -k * 1.45, -9.2, 0.85, 1.0, 1.35, 0.95);
  arms.push({ sh, el, k });
 }

 function update(dt = 0.016, now = 0, wave = false) {
  const t = now * 0.001;
  body.position.y = 26.5 + Math.sin(t * 2.1) * 0.24;
  head.rotation.y = Math.sin(t * 0.75) * 0.14;
  head.rotation.x = Math.sin(t * 1.1) * 0.04;
  const blink = (t + 1.3) % 4.4;
  for (const e of eyes) e.scale.y = blink < 0.13 ? Math.max(0.1, Math.abs(blink - 0.065) / 0.065) : 1;
  for (const a of arms) {
   if (wave && a.k === 1) {
    a.sh.rotation.z = 2.15 + Math.sin(t * 6.5) * 0.22;
    a.sh.rotation.x = -0.25;
    a.el.rotation.z = 0.2 + Math.sin(t * 6.5) * 0.25;
   } else {
    a.sh.rotation.z = a.k * 0.14;
    a.sh.rotation.x = -0.06 + Math.sin(t * 1.4 + a.k) * 0.04;
    a.el.rotation.z = 0;
    a.el.rotation.x = -0.18;
   }
  }
 }
 root.scale.setScalar(1.06);
 update(0.016, 0, true);
 return { root, update };
}

/* Build a single stylized Nordic cross-country ski with curved tip & binding. */
function makeSki(T) {
 const g = new T.Group();
 const base = new T.MeshStandardMaterial({ color: '#1b3556', roughness: 0.42 });
 const stripe = new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.45 });
 const white = new T.MeshStandardMaterial({ color: '#f3f6f8', roughness: 0.5 });
 const dark = new T.MeshStandardMaterial({ color: '#272c33', roughness: 0.7 });
 const plank = new T.Mesh(new T.BoxGeometry(4.4, 1.3, 62), base);
 plank.position.set(0, 0.65, 0);
 g.add(plank);
 const s1 = new T.Mesh(new T.BoxGeometry(4.5, 0.55, 22), stripe);
 s1.position.set(0, 1.15, -14);
 g.add(s1);
 const s2 = new T.Mesh(new T.BoxGeometry(4.5, 0.5, 10), white);
 s2.position.set(0, 1.18, -2);
 g.add(s2);
 const tip = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 1.3, 12), stripe);
 tip.rotation.x = Math.PI / 2 - 0.55;
 tip.scale.set(1, 1, 2.6);
 tip.position.set(0, 3.3, -33);
 g.add(tip);
 const bind = new T.Mesh(new T.BoxGeometry(3.2, 1.8, 9), dark);
 bind.position.set(0, 1.8, 4);
 g.add(bind);
 return g;
}

function makePole(T) {
 const g = new T.Group();
 const shaft = new T.Mesh(new T.CylinderGeometry(0.45, 0.55, 58, 8), new T.MeshStandardMaterial({ color: '#d7dfe3', roughness: 0.4 }));
 shaft.position.y = 29;
 g.add(shaft);
 const grip = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 9, 8), new T.MeshStandardMaterial({ color: '#1e3c5e', roughness: 0.75 }));
 grip.position.y = 55;
 g.add(grip);
 const basket = new T.Mesh(new T.TorusGeometry(2.4, 0.45, 6, 14), new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.7 }));
 basket.rotation.x = Math.PI / 2;
 basket.position.y = 5;
 g.add(basket);
 return g;
}

function makeShovel(T) {
 const g = new T.Group();
 const red = new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.45 });
 const wood = new T.MeshStandardMaterial({ color: '#c49661', roughness: 0.8 });
 const dark = new T.MeshStandardMaterial({ color: '#262f36', roughness: 0.7 });
 const blade = new T.Mesh(new T.BoxGeometry(14, 15, 2.2), red);
 blade.position.y = 7.5;
 blade.rotation.x = 0.22;
 g.add(blade);
 const lip = new T.Mesh(new T.BoxGeometry(14.3, 1.6, 2.6), new T.MeshStandardMaterial({ color: '#aeb8be', metalness: 0.6, roughness: 0.35 }));
 lip.position.set(0, 0.5, 1.4);
 g.add(lip);
 const shaft = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 34, 8), wood);
 shaft.position.y = 30;
 g.add(shaft);
 const grip = new T.Mesh(new T.TorusGeometry(3.2, 0.9, 8, 16), dark);
 grip.position.y = 48;
 g.add(grip);
 return g;
}

function playDigSound(final = false) {
 if (typeof window !== 'undefined' && window.__julAudio?.isMuted?.()) return;
 try {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const now = ctx.currentTime;
  if (final) {
   [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = now + i * 0.11;
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.45);
   });
   setTimeout(() => ctx.close().catch(() => {}), 1100);
   return;
  }
  const len = Math.floor(ctx.sampleRate * 0.22);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 950;
  filter.Q.value = 0.65;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.16, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(now);
  setTimeout(() => ctx.close().catch(() => {}), 400);
 } catch {}
}

/* Builds the snow wall, protruding twitching skis, Dan character, and animated rescue FX. */
export function createDanRescueScene(T, scene, { rescued = false } = {}) {
 const root = new T.Group();
 root.name = 'DanRescueScene';
 scene.add(root);

 // Organic sculpted snowdrift wall blending seamlessly into flanking snowbanks (no spheres, no flat ends).
 const wall = new T.Group();
 wall.name = 'DanSnowWall';
 root.add(wall);
 const wMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, metalness: 0.0, side: T.FrontSide });
 const cool = new T.Color('#cfe0ec'), midCol = new T.Color('#e6eff5'), bright = new T.Color('#f4f7f9'), col = new T.Color();
 const nx = 44, nz = 22, verts = [], colors = [], idx = [];
 const x0 = DAN_LOC.wallMinX - 210, x1 = DAN_LOC.wallMaxX + 210, z0 = DAN_LOC.wallZ - 145, z1 = DAN_LOC.wallZ + 125;
 const smoothstep = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
 for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
  const u = i / nx, v = j / nz;
  const x = x0 + (x1 - x0) * u;
  const z = z0 + (z1 - z0) * v;
  // Smooth zero-slope feathering at all four edges so drift merges organically into ground snow.
  const fx = smoothstep(0, 0.22, u) * smoothstep(0, 0.22, 1 - u);
  const fz = smoothstep(0, 0.34, v) * smoothstep(0, 0.36, 1 - v);
  const env = fx * fz;
  // Slight organic S-curve centerline so the ridge never looks ruler-straight.
  const zCenter = DAN_LOC.wallZ - 10 + Math.sin((u - 0.5) * 4.4) * 18 + Math.cos(u * 7.2) * 8;
  const dzMain = (z - zCenter) / 86;
  const mainProfile = Math.exp(-dzMain * dzMain * 2.1);
  // Rise slightly at east/west shoulders to merge smoothly into the tall flanking perimeter banks.
  const shoulder = 32 * Math.pow(Math.min(1, Math.abs(u * 2 - 1) / 0.85), 2.1);
  const ripple = 14 * Math.sin(u * 8.2 + 0.5) + 9 * Math.cos(u * 15.0 + v * 4.5) + 4.5 * Math.sin(x * 0.032 + z * 0.028);
  const wallH = env * mainProfile * (92 + shoulder + ripple);
  // Integrated asymmetric ski-burying foreground drift (replaces the three spheres).
  const dxS = (x - DAN_LOC.skisX) / 88;
  const dzS = (z - (DAN_LOC.skisZ + 2)) / 52;
  const skiR2 = dxS * dxS + dzS * dzS;
  const skiDrift = skiR2 < 1.35
   ? 30 * Math.pow(Math.max(0, 1 - skiR2 / 1.35), 2.0) * (1 + 0.16 * Math.sin((x - DAN_LOC.skisX) * 0.065) - 0.10 * Math.cos((z - DAN_LOC.skisZ) * 0.07))
   : 0;
  const h = Math.max(-0.8, wallH + skiDrift * smoothstep(0, 0.18, 1 - v) - 0.8);
  verts.push(x, h, z);
  const tCol = Math.min(1, Math.max(0, h / 88));
  if (tCol < 0.45) col.copy(cool).lerp(midCol, tCol / 0.45);
  else col.copy(midCol).lerp(bright, (tCol - 0.45) / 0.55);
  colors.push(col.r, col.g, col.b);
  if (i < nx && j < nz) {
   const a = j * (nx + 1) + i;
   idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
  }
 }
 const wGeo = new T.BufferGeometry();
 wGeo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
 wGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
 wGeo.setIndex(idx);
 wGeo.computeVertexNormals();
 const wMesh = new T.Mesh(wGeo, wMat);
 wall.add(wMesh);

 // Protruding cross-country skis & poles
 const skisGroup = new T.Group();
 skisGroup.position.set(DAN_LOC.skisX, 18, DAN_LOC.skisZ + 4);
 root.add(skisGroup);
 const skiL = makeSki(T), skiR = makeSki(T);
 skiL.position.set(-10, 12, 6); skiL.rotation.set(1.02, 0.14, -0.18);
 skiR.position.set(10, 14, 4); skiR.rotation.set(0.95, -0.18, 0.14);
 const poleL = makePole(T), poleR = makePole(T);
 poleL.position.set(-22, -4, 12); poleL.rotation.set(0.32, 0, 0.25);
 poleR.position.set(24, -6, 10); poleR.rotation.set(0.28, 0, -0.28);
 skisGroup.add(skiL, skiR, poleL, poleR);

 // Dan's stylized 3D character
 const dan = createDanModel(T);
 dan.root.position.set(DAN_LOC.skisX, 0, DAN_LOC.skisZ + 38);
 dan.root.visible = false;
 root.add(dan.root);

 // Animated rescue shovel + snow particle spray
 const shovel = makeShovel(T);
 shovel.visible = false;
 shovel.position.set(DAN_LOC.skisX + 36, 16, DAN_LOC.skisZ + 58);
 root.add(shovel);

 const PCOUNT = 120;
 const pPos = new Float32Array(PCOUNT * 3);
 const pVel = new Float32Array(PCOUNT * 3);
 const pAge = new Float32Array(PCOUNT);
 const pGeo = new T.BufferGeometry();
 pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage(T.DynamicDrawUsage));
 const pMat = new T.PointsMaterial({ color: '#ffffff', size: 7.5, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: false });
 const puffs = new T.Points(pGeo, pMat);
 puffs.visible = false;
 puffs.frustumCulled = false;
 root.add(puffs);

 let isRescued = !!rescued;
 let digging = false, digT = 0, lastScoop = -1, digDoneCb = null;
 let nextTwitch = 1.6, twitchT = 0, twitchActive = false;

 function applyRescuedState() {
  isRescued = true;
  digging = false;
  wall.visible = false;
  shovel.visible = false;
  puffs.visible = false;
  // Rest skis neatly upright in a snow mound beside Dan so the scene stays charming & grounded.
  skisGroup.position.set(DAN_LOC.skisX + 44, 0, DAN_LOC.skisZ + 12);
  skiL.position.set(-4, 24, 0); skiL.rotation.set(Math.PI / 2 - 0.12, 0.08, 0.05);
  skiR.position.set(5, 24, 2); skiR.rotation.set(Math.PI / 2 - 0.10, -0.06, -0.04);
  poleL.position.set(-14, 0, 2); poleL.rotation.set(0.08, 0, 0.1);
  poleR.position.set(14, 0, 3); poleR.rotation.set(0.06, 0, -0.08);
  dan.root.position.set(DAN_LOC.skisX, 0, DAN_LOC.skisZ + 38);
  dan.root.rotation.y = 0.08;
  dan.root.visible = true;
 }
 if (isRescued) applyRescuedState();

 function spawnBurst(count = 26) {
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = DAN_LOC.skisX + (Math.random() - 0.5) * 90;
   pPos[k * 3 + 1] = 28 + Math.random() * 25;
   pPos[k * 3 + 2] = DAN_LOC.skisZ + (Math.random() - 0.5) * 35;
   pVel[k * 3] = (Math.random() - 0.5) * 140;
   pVel[k * 3 + 1] = 95 + Math.random() * 140;
   pVel[k * 3 + 2] = 65 + Math.random() * 110;
   pAge[k] = 0.01;
  }
 }

 function startRescue(onDone) {
  if (isRescued || digging) return;
  digging = true;
  digT = 0;
  lastScoop = -1;
  digDoneCb = onDone;
  shovel.visible = true;
  puffs.visible = true;
  dan.root.visible = true;
  dan.root.position.set(DAN_LOC.skisX, -58, DAN_LOC.skisZ - 14);
  pAge.fill(0);
  spawnBurst(40);
 }

 function update(dt, now) {
  const t = now * 0.001;
  if (digging) {
   digT += dt;
   const dur = 3.1;
   const p = Math.min(1, digT / dur);
   // 4 rhythmic shovel scoops with particles & sound
   const scoop = Math.floor(digT / 0.68);
   if (scoop > lastScoop && scoop < 4) {
    lastScoop = scoop;
    spawnBurst(38);
    playDigSound(false);
   }
   const swing = Math.sin(digT * Math.PI * 2 / 0.68);
   shovel.position.set(DAN_LOC.skisX + 34 - swing * 12, 22 + Math.abs(swing) * 18, DAN_LOC.skisZ + 48 - swing * 16);
   shovel.rotation.set(-0.5 + swing * 0.55, -0.45, 0.25);

   // Lower and sink the localized snow wall progressively
   wall.position.y = -p * p * 145;
   wall.scale.y = Math.max(0.05, 1 - p * 0.92);

   // Gradually reveal Dan rising up and stepping free
   dan.root.position.y = -58 * (1 - p);
   dan.root.position.z = DAN_LOC.skisZ - 14 + p * 52;
   dan.update(dt, now, p > 0.72);

   // Update snow particle spray
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue;
    pAge[i] += dt;
    const k = i * 3;
    pVel[k + 1] -= 260 * dt;
    pPos[k] += pVel[k] * dt;
    pPos[k + 1] += pVel[k + 1] * dt;
    pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < 0) pAge[i] = 0;
   }
   pGeo.attributes.position.needsUpdate = true;

   if (p >= 1) {
    playDigSound(true);
    applyRescuedState();
    const cb = digDoneCb;
    digDoneCb = null;
    cb?.();
   }
   return;
  }

  if (isRescued) {
   dan.update(dt, now, true);
   return;
  }

  // Pre-rescue: occasional subtle wiggle of the protruding skis suggesting someone is trapped!
  nextTwitch -= dt;
  if (nextTwitch <= 0) {
   twitchActive = true;
   twitchT = 0.65;
   nextTwitch = 2.6 + Math.random() * 2.2;
  }
  if (twitchActive) {
   twitchT -= dt;
   const w = Math.sin(t * 28) * Math.max(0, twitchT / 0.65) * 0.14;
   skiL.rotation.z = -0.18 + w;
   skiR.rotation.z = 0.14 - w * 1.1;
   poleL.rotation.z = 0.25 + w * 0.6;
   if (twitchT <= 0) {
    twitchActive = false;
    skiL.rotation.z = -0.18;
    skiR.rotation.z = 0.14;
    poleL.rotation.z = 0.25;
   }
  }
 }

 return {
  root,
  wall,
  skisGroup,
  dan,
  startRescue,
  applyRescuedState,
  update,
  get rescuing() { return digging; },
  get rescued() { return isRescued; }
 };
}
