/* Juljakten i Alfta — v3.68: Refined Dan facial likeness (matching Johan's photo)
   while preserving approved Nordic XC ski outfit, body proportions, snow wall,
   twitching skis, and animated shovel digging sequence. */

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

/* Stylized elderly male cross-country skier refined closely to Dan's reference photo:
   - Narrower mature oval/rectangular head (less round/doll-like)
   - Higher forehead with wider receding temples & short wispy white crown hair
   - Fuller short white hair above and behind the ears
   - Fine pale feathered eyebrows (gentle arch)
   - Smaller, calm blue-grey hooded eyes with subtle upper lids & crow's feet
   - Defined straight mature nose bridge & soft rounded tip
   - Subtle natural cheek tone, gentle forehead lines & nasolabial folds
   - Relaxed warm closed-mouth smile and sculpted jaw/chin with subtle cleft. */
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
  skin: '#dfb390',
  skinShade: '#c3906e',
  skinHighlight: '#e8c4a4',
  cheek: '#d49a87',
  hair: '#ebeff2',
  hairShade: '#cfd6dc',
  hairMid: '#dde2e6',
  brow: '#f0f2f4',
  eye: '#608398',
  lid: '#c99878',
  pupil: '#222c34',
  lip: '#b47868',
  crease: '#b98566'
 };
 const materials = {};
 const mat = c => materials[c] || (materials[c] = new T.MeshStandardMaterial({
  color: colors[c] || c, roughness: 0.87, metalness: 0.02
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

 // Legs & Nordic cross-country ski boots (preserved)
 for (const k of [-1, 1]) {
  const leg = grp(root, k < 0 ? 'Left leg' : 'Right leg', k * 4.9, 25, 0);
  lathe(leg, [[0, -23], [3.1, -23], [3.5, -13], [4.2, -4], [4.6, 1], [0, 1]], 'pants', 0.96);
  rod(leg, [k * 4.1, -18, 0.2], [k * 4.5, -3, 0.2], 0.34, 'white');
  rod(leg, [k * 4.2, -11, 0.2], [k * 4.4, -4, 0.2], 0.18, 'red');
  const boot = grp(leg, 'Boot', 0, -22.2, 0.8);
  ball(boot, 'boot', 0, -0.3, 1.4, 3.0, 2.2, 4.9);
  ball(boot, 'red', 0, 0.4, 0.4, 2.85, 0.85, 3.1);
  ball(boot, 'white', 0, -2.1, 1.5, 3.05, 0.45, 5.0);
 }

 // Torso — classic fitted Nordic cross-country ski jacket (preserved)
 const body = grp(root, 'Torso', 0, 26.5, 0);
 lathe(body, [
  [0, -1.5], [7.8, -1.2], [9.4, 1.0], [9.1, 6.0], [9.8, 12.5], [10.4, 18.0],
  [9.6, 21.6], [6.2, 23.2], [3.8, 23.5], [0, 23.5]
 ], 'navy', 0.72);
 ring(body, 'white', 0, 14.2, 0, 9.7, 0.85, 0.725);
 ring(body, 'red', 0, 12.3, 0, 9.55, 0.62, 0.725);
 ring(body, 'navyDark', 0, -0.5, 0, 8.9, 0.55, 0.72);
 rod(body, [0, -0.8, 6.55], [0, 22.8, 6.2], 0.28, 'navyDark');
 rod(body, [0.18, 0.2, 6.75], [0.18, 21.8, 6.45], 0.12, 'white');
 lathe(body, [[0, 22.2], [4.6, 22.2], [5.1, 24.5], [4.7, 26.2], [0, 26.2]], 'navyDark', 0.88);
 ring(body, 'red', 0, 25.8, 0, 4.7, 0.24, 0.88);

 // Neck (natural mature width)
 ball(body, 'skinShade', 0, 25.8, 0.15, 3.85, 3.3, 3.4);
 ball(body, 'skin', 0, 26.5, 0.35, 3.65, 2.8, 3.25);

 // Head — refined likeness matching Johan's photo closely (no hat)
 const head = grp(body, 'Head', 0, 33.4, 0.55);
 // Longer, slimmer mature oval cranium & narrower defined jawline (less round/doll-like)
 lathe(head, [
  [0, -7.8], [2.1, -7.6], [3.9, -6.5], [4.95, -4.5], [5.35, -1.8],
  [5.65, 0.8], [5.65, 3.6], [5.35, 5.8], [4.3, 7.6], [2.3, 8.6], [0, 8.8]
 ], 'skin', 0.94);

 // Subtle broad cheekbones & gentle brow ridge giving realistic planes
 for (const k of [-1, 1]) {
  ball(head, 'skinHighlight', k * 3.1, -0.2, 3.85, 1.55, 1.05, 1.25);
  ball(head, 'skinHighlight', k * 1.9, 2.55, 4.35, 1.75, 0.72, 1.05);
  // Subtle, natural mature cheek tone (far less blushy/doll-like)
  ball(head, 'cheek', k * 3.35, -1.6, 3.85, 1.0, 0.58, 0.25);
  // Realistic flat-set ears positioned cleanly behind temples
  const ear = ball(head, 'skin', k * 5.65, -0.35, -0.5, 0.82, 1.95, 1.1);
  ear.rotation.z = k * -0.06;
  ball(head, 'skinShade', k * 5.85, -0.45, -0.05, 0.28, 1.1, 0.42);
 }

 // Sculpted mature jaw corners & chin with subtle central cleft from photo
 for (const k of [-1, 1]) {
  ball(head, 'skin', k * 2.85, -5.2, 2.1, 1.55, 1.35, 1.95);
  ball(head, 'skin', k * 0.85, -6.45, 3.7, 1.2, 1.05, 1.05);
 }
 ball(head, 'skinShade', 0, -6.75, 4.45, 0.19, 0.58, 0.22);

 // Mature receding hairline: exposed high rounded forehead, wispy swept-up white crown,
 // fuller short white hair neatly at temples and back (matching photo silhouette).
 ball(head, 'hair', 0, 5.2, -2.15, 5.75, 4.05, 4.75);
 ball(head, 'hair', 0, 2.2, -3.55, 5.65, 4.35, 3.15);
 ball(head, 'hairShade', 0, -1.1, -4.2, 5.1, 2.7, 2.3);
 // Soft tousled wispy crown tuft (lighter, irregular, receding well back from forehead)
 ball(head, 'hair', -0.7, 8.2, -0.8, 2.9, 1.45, 2.65);
 ball(head, 'hairMid', 1.2, 7.9, -1.2, 2.4, 1.25, 2.35);
 ball(head, 'hair', -2.3, 7.3, -1.65, 1.95, 1.1, 2.05);
 ball(head, 'hairShade', 2.4, 7.1, -1.6, 1.75, 1.0, 1.9);
 // Thin white side hair above ears (leaving temples cleanly receding)
 for (const k of [-1, 1]) {
  ball(head, 'hair', k * 5.05, 3.3, -0.9, 1.15, 2.55, 2.65);
  ball(head, 'hairMid', k * 5.25, 1.2, -1.35, 0.95, 2.05, 1.95);
  ball(head, 'hairShade', k * 4.2, 5.6, 0.45, 1.25, 1.15, 1.85);
 }

 // Three fine horizontal forehead expression lines (distinctive feature in photo)
 for (const [y, w] of [[3.5, 2.95], [4.35, 2.6], [5.15, 1.95]]) {
  rod(head, [-w, y, 4.88], [w, y, 4.88], 0.068, 'crease');
 }

 // Calm, smaller, mature blue-grey hooded eyes + natural feathered pale eyebrows
 const eyes = [];
 for (const k of [-1, 1]) {
  const eye = grp(head, 'Eye', k * 2.05, 0.95, 4.65);
  // Subtle eye socket shading
  ball(eye, 'skinShade', 0, 0.12, -0.15, 1.22, 0.78, 0.35);
  // Natural almond eye opening (smaller & calmer than cartoon doll eyes)
  ball(eye, '#f4f0e8', 0, -0.02, 0.05, 0.92, 0.46, 0.28);
  ball(eye, 'eye', k * -0.03, -0.02, 0.26, 0.44, 0.44, 0.18);
  ball(eye, 'pupil', k * -0.03, -0.02, 0.38, 0.23, 0.23, 0.10);
  ball(eye, '#ffffff', k * -0.03 + 0.11, 0.10, 0.44, 0.09, 0.09, 0.04);
  // Mature upper eyelid hood
  const lid = ball(eye, 'lid', 0, 0.28, 0.18, 1.04, 0.26, 0.28);
  lid.rotation.z = k * -0.06;
  eyes.push(eye);

  // Feathered wispy pale white eyebrow (2 angled layered tufts, like photo)
  const browA = ball(head, 'brow', k * 1.95, 2.28, 4.78, 1.15, 0.24, 0.26);
  browA.rotation.z = k * 0.12;
  const browB = ball(head, 'hairMid', k * 2.85, 2.18, 4.62, 0.85, 0.21, 0.22);
  browB.rotation.z = k * -0.18;

  // Fine outer crow's feet / laugh lines
  rod(head, [k * 3.15, 0.95, 4.35], [k * 3.75, 0.75, 3.95], 0.052, 'crease');
  rod(head, [k * 3.15, 0.65, 4.35], [k * 3.65, 0.35, 3.95], 0.045, 'crease');
 }

 // Refined straight mature nose bridge, soft rounded tip, subtle nostrils
 rod(head, [0, 1.25, 5.02], [0, -0.85, 5.58], 0.56, 'skin');
 ball(head, 'skinHighlight', 0, -1.08, 5.65, 0.78, 0.62, 0.78);
 for (const k of [-1, 1]) {
  ball(head, 'skinShade', k * 0.64, -1.32, 5.18, 0.36, 0.28, 0.34);
  ball(head, 'skin', k * 0.68, -1.16, 5.26, 0.34, 0.34, 0.30);
 }

 // Relaxed, slightly wider closed-mouth smile (warm & authentic to reference photo)
 rod(head, [-1.72, -3.28, 4.46], [-0.72, -3.52, 4.86], 0.13, 'lip');
 rod(head, [-0.72, -3.52, 4.86], [0.72, -3.52, 4.86], 0.14, 'lip');
 rod(head, [0.72, -3.52, 4.86], [1.72, -3.28, 4.46], 0.13, 'lip');
 // Subtle shadow under lower lip & nasolabial smile folds
 rod(head, [-0.65, -4.05, 4.66], [0.65, -4.05, 4.66], 0.08, 'skinShade');
 for (const k of [-1, 1]) {
  rod(head, [k * 1.45, -1.65, 4.62], [k * 2.25, -3.35, 4.18], 0.068, 'crease');
 }

 // Articulated arms (preserved)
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

function makeSki(T) {
 const g = new T.Group();
 const base = new T.MeshStandardMaterial({ color: '#1b3556', roughness: 0.42 });
 const stripe = new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.45 });
 const white = new T.MeshStandardMaterial({ color: '#f3f6f8', roughness: 0.5 });
 const dark = new T.MeshStandardMaterial({ color: '#272c33', roughness: 0.7 });
 const plank = new T.Mesh(new T.BoxGeometry(4.4, 1.3, 62), base); plank.position.set(0, 0.65, 0); g.add(plank);
 const s1 = new T.Mesh(new T.BoxGeometry(4.5, 0.55, 22), stripe); s1.position.set(0, 1.15, -14); g.add(s1);
 const s2 = new T.Mesh(new T.BoxGeometry(4.5, 0.5, 10), white); s2.position.set(0, 1.18, -2); g.add(s2);
 const tip = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 1.3, 12), stripe); tip.rotation.x = Math.PI / 2 - 0.55; tip.scale.set(1, 1, 2.6); tip.position.set(0, 3.3, -33); g.add(tip);
 const bind = new T.Mesh(new T.BoxGeometry(3.2, 1.8, 9), dark); bind.position.set(0, 1.8, 4); g.add(bind);
 return g;
}
function makePole(T) {
 const g = new T.Group();
 const shaft = new T.Mesh(new T.CylinderGeometry(0.45, 0.55, 58, 8), new T.MeshStandardMaterial({ color: '#d7dfe3', roughness: 0.4 })); shaft.position.y = 29; g.add(shaft);
 const grip = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 9, 8), new T.MeshStandardMaterial({ color: '#1e3c5e', roughness: 0.75 })); grip.position.y = 55; g.add(grip);
 const basket = new T.Mesh(new T.TorusGeometry(2.4, 0.45, 6, 14), new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.7 })); basket.rotation.x = Math.PI / 2; basket.position.y = 5; g.add(basket);
 return g;
}
function makeShovel(T) {
 const g = new T.Group();
 const red = new T.MeshStandardMaterial({ color: '#c4353a', roughness: 0.45 });
 const wood = new T.MeshStandardMaterial({ color: '#c49661', roughness: 0.8 });
 const dark = new T.MeshStandardMaterial({ color: '#262f36', roughness: 0.7 });
 const blade = new T.Mesh(new T.BoxGeometry(14, 15, 2.2), red); blade.position.y = 7.5; blade.rotation.x = 0.22; g.add(blade);
 const lip = new T.Mesh(new T.BoxGeometry(14.3, 1.6, 2.6), new T.MeshStandardMaterial({ color: '#aeb8be', metalness: 0.6, roughness: 0.35 })); lip.position.set(0, 0.5, 1.4); g.add(lip);
 const shaft = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 34, 8), wood); shaft.position.y = 30; g.add(shaft);
 const grip = new T.Mesh(new T.TorusGeometry(3.2, 0.9, 8, 16), dark); grip.position.y = 48; g.add(grip);
 return g;
}
function playDigSound(final = false) {
 try {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ctx = new AC(), now = ctx.currentTime;
  if (final) {
   [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = now + i * 0.11;
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.45);
   });
   setTimeout(() => ctx.close().catch(() => {}), 1100); return;
  }
  const len = Math.floor(ctx.sampleRate * 0.22), buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 950; filter.Q.value = 0.65;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  src.connect(filter).connect(g).connect(ctx.destination); src.start(now);
  setTimeout(() => ctx.close().catch(() => {}), 400);
 } catch {}
}

export function createDanRescueScene(T, scene, { rescued = false } = {}) {
 const root = new T.Group(); root.name = 'DanRescueScene'; scene.add(root);
 const wall = new T.Group(); wall.name = 'DanSnowWall'; root.add(wall);
 const wMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: T.DoubleSide });
 const cool = new T.Color('#b6d0e3'), bright = new T.Color('#f4f7f9'), col = new T.Color();
 const nx = 38, nz = 14, verts = [], colors = [], idx = [];
 const x0 = DAN_LOC.wallMinX - 60, x1 = DAN_LOC.wallMaxX + 60, z0 = DAN_LOC.wallZ - 95, z1 = DAN_LOC.wallZ + 70;
 for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
  const u = i / nx, v = j / nz, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * v;
  const ridge = Math.sin(v * Math.PI);
  const mound = Math.pow(ridge, 0.85) * (108 + 26 * Math.sin(u * 9.5) + 14 * Math.cos(u * 17 + v * 5) + 42 * Math.pow(Math.abs(u * 2 - 1), 2.2));
  const bump = ridge * (6 * Math.sin(x * 0.045) * Math.cos(z * 0.055));
  const h = Math.max(-2, mound + bump - 2);
  verts.push(x, h, z); col.copy(cool).lerp(bright, 0.35 + 0.65 * Math.min(1, h / 100)); colors.push(col.r, col.g, col.b);
  if (i < nx && j < nz) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
 }
 const wGeo = new T.BufferGeometry();
 wGeo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
 wGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
 wGeo.setIndex(idx); wGeo.computeVertexNormals(); wall.add(new T.Mesh(wGeo, wMat));

 const puffMat = new T.MeshStandardMaterial({ color: '#eff4f7', roughness: 0.96 });
 for (const [mx, my, mz, sx, sy, sz] of [[DAN_LOC.skisX - 38, 12, DAN_LOC.skisZ + 12, 42, 22, 34], [DAN_LOC.skisX + 36, 14, DAN_LOC.skisZ + 8, 44, 24, 34], [DAN_LOC.skisX, 18, DAN_LOC.skisZ - 10, 48, 28, 36]]) {
  const m = new T.Mesh(new T.SphereGeometry(1, 16, 10), puffMat); m.position.set(mx, my, mz); m.scale.set(sx, sy, sz); wall.add(m);
 }
 const skisGroup = new T.Group(); skisGroup.position.set(DAN_LOC.skisX, 18, DAN_LOC.skisZ + 4); root.add(skisGroup);
 const skiL = makeSki(T), skiR = makeSki(T), poleL = makePole(T), poleR = makePole(T);
 skiL.position.set(-10, 12, 6); skiL.rotation.set(1.02, 0.14, -0.18);
 skiR.position.set(10, 14, 4); skiR.rotation.set(0.95, -0.18, 0.14);
 poleL.position.set(-22, -4, 12); poleL.rotation.set(0.32, 0, 0.25);
 poleR.position.set(24, -6, 10); poleR.rotation.set(0.28, 0, -0.28);
 skisGroup.add(skiL, skiR, poleL, poleR);

 const dan = createDanModel(T); dan.root.position.set(DAN_LOC.skisX, 0, DAN_LOC.skisZ + 38); dan.root.visible = false; root.add(dan.root);
 const shovel = makeShovel(T); shovel.visible = false; shovel.position.set(DAN_LOC.skisX + 36, 16, DAN_LOC.skisZ + 58); root.add(shovel);
 const PCOUNT = 120, pPos = new Float32Array(PCOUNT * 3), pVel = new Float32Array(PCOUNT * 3), pAge = new Float32Array(PCOUNT);
 const pGeo = new T.BufferGeometry(); pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage(T.DynamicDrawUsage));
 const puffs = new T.Points(pGeo, new T.PointsMaterial({ color: '#ffffff', size: 7.5, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: false }));
 puffs.visible = false; puffs.frustumCulled = false; root.add(puffs);

 let isRescued = !!rescued, digging = false, digT = 0, lastScoop = -1, digDoneCb = null, nextTwitch = 1.6, twitchT = 0, twitchActive = false;
 function applyRescuedState() {
  isRescued = true; digging = false; wall.visible = false; shovel.visible = false; puffs.visible = false;
  skisGroup.position.set(DAN_LOC.skisX + 44, 0, DAN_LOC.skisZ + 12);
  skiL.position.set(-4, 24, 0); skiL.rotation.set(Math.PI / 2 - 0.12, 0.08, 0.05);
  skiR.position.set(5, 24, 2); skiR.rotation.set(Math.PI / 2 - 0.10, -0.06, -0.04);
  poleL.position.set(-14, 0, 2); poleL.rotation.set(0.08, 0, 0.1);
  poleR.position.set(14, 0, 3); poleR.rotation.set(0.06, 0, -0.08);
  dan.root.position.set(DAN_LOC.skisX, 0, DAN_LOC.skisZ + 38); dan.root.rotation.y = 0.08; dan.root.visible = true;
 }
 if (isRescued) applyRescuedState();

 function spawnBurst(count = 26) {
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = DAN_LOC.skisX + (Math.random() - 0.5) * 90; pPos[k * 3 + 1] = 28 + Math.random() * 25; pPos[k * 3 + 2] = DAN_LOC.skisZ + (Math.random() - 0.5) * 35;
   pVel[k * 3] = (Math.random() - 0.5) * 140; pVel[k * 3 + 1] = 95 + Math.random() * 140; pVel[k * 3 + 2] = 65 + Math.random() * 110; pAge[k] = 0.01;
  }
 }
 function startRescue(onDone) {
  if (isRescued || digging) return;
  digging = true; digT = 0; lastScoop = -1; digDoneCb = onDone; shovel.visible = true; puffs.visible = true;
  dan.root.visible = true; dan.root.position.set(DAN_LOC.skisX, -58, DAN_LOC.skisZ - 14); pAge.fill(0); spawnBurst(40);
 }
 function update(dt, now) {
  const t = now * 0.001;
  if (digging) {
   digT += dt; const dur = 3.1, p = Math.min(1, digT / dur), scoop = Math.floor(digT / 0.68);
   if (scoop > lastScoop && scoop < 4) { lastScoop = scoop; spawnBurst(38); playDigSound(false); }
   const swing = Math.sin(digT * Math.PI * 2 / 0.68);
   shovel.position.set(DAN_LOC.skisX + 34 - swing * 12, 22 + Math.abs(swing) * 18, DAN_LOC.skisZ + 48 - swing * 16);
   shovel.rotation.set(-0.5 + swing * 0.55, -0.45, 0.25);
   wall.position.y = -p * p * 145; wall.scale.y = Math.max(0.05, 1 - p * 0.92);
   dan.root.position.y = -58 * (1 - p); dan.root.position.z = DAN_LOC.skisZ - 14 + p * 52; dan.update(dt, now, p > 0.72);
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue; pAge[i] += dt; const k = i * 3;
    pVel[k + 1] -= 260 * dt; pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < 0) pAge[i] = 0;
   }
   pGeo.attributes.position.needsUpdate = true;
   if (p >= 1) { playDigSound(true); applyRescuedState(); const cb = digDoneCb; digDoneCb = null; cb?.(); }
   return;
  }
  if (isRescued) { dan.update(dt, now, true); return; }
  nextTwitch -= dt;
  if (nextTwitch <= 0) { twitchActive = true; twitchT = 0.65; nextTwitch = 2.6 + Math.random() * 2.2; }
  if (twitchActive) {
   twitchT -= dt; const w = Math.sin(t * 28) * Math.max(0, twitchT / 0.65) * 0.14;
   skiL.rotation.z = -0.18 + w; skiR.rotation.z = 0.14 - w * 1.1; poleL.rotation.z = 0.25 + w * 0.6;
   if (twitchT <= 0) { twitchActive = false; skiL.rotation.z = -0.18; skiR.rotation.z = 0.14; poleL.rotation.z = 0.25; }
  }
 }
 return { root, wall, skisGroup, dan, startRescue, applyRescuedState, update, get rescuing() { return digging; }, get rescued() { return isRescued; } };
}
