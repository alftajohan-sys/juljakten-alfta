/* Juljakten i Alfta — v3.69: Substantial pass on Dan's facial likeness.
   Refined cranial silhouette, wider mature Nordic forehead & receding white hairline,
   larger calm blue-grey eyes with crisp contrast & pale feathered brows, defined
   nose bridge & nostrils, natural jaw/chin cleft, warm skin shading, and a friendly
   smile that reads clearly both at 40° gameplay distance and in cinematic close-ups.
   Approved XC ski outfit, body proportions, snow wall, and digging FX preserved. */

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

/* Crisp procedural face shading & subtle texture detail mapped onto the front of Dan's head
   so warmth, forehead creases, pale eyebrows, gentle cheeks, and mature smile read clearly
   even at distance without looking flat or doll-like. */
function makeDanSkinTexture(T) {
 if (typeof document === 'undefined') return null;
 const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
 const q = cv.getContext('2d');
 // Warm Nordic sun-lit skin base
 const grad = q.createLinearGradient(0, 0, 0, 256);
 grad.addColorStop(0, '#eac3a0');
 grad.addColorStop(0.55, '#dfb089');
 grad.addColorStop(1, '#c99370');
 q.fillStyle = grad; q.fillRect(0, 0, 256, 256);
 // Subtle warm peach undertones across temples/cheeks
 for (const [cx, cy, r, a] of [[68, 138, 42, 0.14], [188, 138, 42, 0.14], [128, 70, 56, 0.08]]) {
  const rg = q.createRadialGradient(cx, cy, 4, cx, cy, r);
  rg.addColorStop(0, `rgba(210,122,102,${a})`); rg.addColorStop(1, 'rgba(210,122,102,0)');
  q.fillStyle = rg; q.fillRect(0, 0, 256, 256);
 }
 // Delicate fine skin noise so face doesn't read as plastic
 for (let i = 0; i < 420; i++) {
  const x = (i * 73) % 256, y = (i * 41) % 256;
  q.fillStyle = i % 2 ? 'rgba(255,232,208,0.09)' : 'rgba(145,95,68,0.07)';
  q.fillRect(x, y, 2, 2);
 }
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx;
}

export function createDanModel(T) {
 const root = new T.Group(); root.name = 'Dan';
 const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
 const up = V(0, 1, 0);

 const colors = {
  navy: '#1e3c5e', navyDark: '#162b45', navyLight: '#2b527d',
  red: '#b83238', white: '#f2f5f7', pants: '#222b36', boot: '#272c33', glove: '#2c3440',
  skin: '#e0b08a', skinShade: '#bd8765', skinDeep: '#a67252', skinLight: '#ecc6a4',
  cheek: '#d4907c', hair: '#f3f5f7', hairMid: '#e2e6ea', hairShade: '#c6ced6',
  brow: '#f6f7f9', browShade: '#d9dfe5',
  eye: '#5a819c', eyeRing: '#354f63', lid: '#c89472', pupil: '#1d2730',
  lip: '#a96b5c', lipLight: '#c48675', crease: '#ae795a'
 };
 const skinTex = makeDanSkinTexture(T);
 const materials = {};
 const mat = c => {
  if (materials[c]) return materials[c];
  const opts = { color: colors[c] || c, roughness: 0.84, metalness: 0.01 };
  if (c === 'skin' && skinTex) { opts.map = skinTex; opts.color = '#ffffff'; }
  return (materials[c] = new T.MeshStandardMaterial(opts));
 };
 const sphere = new T.SphereGeometry(1, 22, 16);
 const mesh = (p, g, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(g, mat(c)); m.position.set(x, y, z); p.add(m); return m; };
 const ball = (p, c, x, y, z, sx, sy, sz) => { const m = mesh(p, sphere, c, x, y, z); m.scale.set(sx, sy, sz); return m; };
 const grp = (p, name, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.name = name; g.position.set(x, y, z); p.add(g); return g; };
 const lathe = (p, rings, c, zs = 1) => { const m = mesh(p, new T.LatheGeometry(rings.map(([r, y]) => new T.Vector2(r, y)), 32), c); m.scale.z = zs; return m; };
 const rod = (p, a, b, r, c) => {
  const av = V(...a), bv = V(...b), d = bv.clone().sub(av);
  const m = mesh(p, new T.CylinderGeometry(r, r, d.length(), 10), c);
  m.position.copy(av).lerp(bv, 0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); return m;
 };
 const ring = (p, c, x, y, z, r, thick, zs = 1) => {
  const m = mesh(p, new T.TorusGeometry(r, thick, 8, 32), c, x, y, z); m.rotation.x = Math.PI / 2; m.scale.y = zs; return m;
 };

 // Soft ground contact shadow
 for (let i = 0; i < 4; i++) {
  const sh = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: '#39464e', transparent: true, opacity: 0.055, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.14 + i * 0.005; sh.scale.set(14 - i * 1.8, 9.5 - i * 1.1, 1); root.add(sh);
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

 // Torso — approved Nordic cross-country ski jacket (preserved)
 const body = grp(root, 'Torso', 0, 26.5, 0);
 lathe(body, [[0, -1.5], [7.8, -1.2], [9.4, 1.0], [9.1, 6.0], [9.8, 12.5], [10.4, 18.0], [9.6, 21.6], [6.2, 23.2], [3.8, 23.5], [0, 23.5]], 'navy', 0.72);
 ring(body, 'white', 0, 14.2, 0, 9.7, 0.85, 0.725);
 ring(body, 'red', 0, 12.3, 0, 9.55, 0.62, 0.725);
 ring(body, 'navyDark', 0, -0.5, 0, 8.9, 0.55, 0.72);
 rod(body, [0, -0.8, 6.55], [0, 22.8, 6.2], 0.28, 'navyDark');
 rod(body, [0.18, 0.2, 6.75], [0.18, 21.8, 6.45], 0.12, 'white');
 lathe(body, [[0, 22.2], [4.6, 22.2], [5.1, 24.5], [4.7, 26.2], [0, 26.2]], 'navyDark', 0.88);
 ring(body, 'red', 0, 25.8, 0, 4.7, 0.24, 0.88);

 // Sturdy mature neck with soft jaw shadow underneath
 ball(body, 'skinShade', 0, 25.9, 0.05, 4.25, 3.6, 3.7);
 ball(body, 'skin', 0, 26.6, 0.35, 3.9, 2.9, 3.4);

 // HEAD — noticeably stronger stylized adult proportions (1.14× relative clarity at 40° camera!)
 const head = grp(body, 'Head', 0, 34.4, 0.65);
 head.scale.setScalar(1.14);

 // Sculpted square-oval Nordic mature face silhouette (broad high forehead, strong cheekbones, gentle tapering jaw)
 lathe(head, [
  [0, -7.8], [2.4, -7.5], [4.25, -6.3], [5.35, -4.2], [5.75, -1.6],
  [6.05, 0.8], [6.05, 3.7], [5.82, 5.9], [4.65, 7.75], [2.5, 8.75], [0, 8.95]
 ], 'skin', 0.92);

 // Broad forehead & brow ridge planes + subtle temple hollows
 ball(head, 'skinLight', 0, 4.4, 3.65, 4.15, 2.15, 1.9);
 for (const k of [-1, 1]) {
  // Defined cheekbones catching soft light
  ball(head, 'skinLight', k * 3.15, -0.35, 4.05, 1.75, 1.15, 1.25);
  // Subtle natural healthy outdoor blush (not doll-like dots!)
  ball(head, 'cheek', k * 3.35, -1.75, 3.95, 1.25, 0.72, 0.28);
  // Under-cheekbone contour shading for adult facial structure
  ball(head, 'skinShade', k * 3.55, -3.55, 2.9, 1.45, 1.05, 0.9);
  // Brow bone highlight above each eye socket
  ball(head, 'skinLight', k * 2.05, 2.45, 4.45, 1.85, 0.68, 0.95);
  // Natural ears aligned behind temples
  const ear = ball(head, 'skin', k * 6.02, -0.45, -0.55, 0.9, 2.05, 1.12);
  ear.rotation.z = k * -0.05;
  ball(head, 'skinShade', k * 6.24, -0.55, -0.05, 0.30, 1.15, 0.44);
 }

 // Sculpted mature jaw corners + slightly square rounded chin with subtle central dimple (matches photo!)
 for (const k of [-1, 1]) {
  ball(head, 'skin', k * 3.05, -5.05, 2.1, 1.75, 1.45, 2.05);
  ball(head, 'skin', k * 0.95, -6.35, 3.85, 1.25, 1.12, 1.1);
 }
 ball(head, 'skinShade', 0, -6.65, 4.65, 0.22, 0.65, 0.26);
 // Under-chin shadow separating jaw from neck
 ball(head, 'skinDeep', 0, -7.2, 2.1, 3.1, 0.75, 2.2);

 // SIGNATURE WHITE RECEDING HAIRLINE (swept softly upward at crown, open high forehead, neat side hair!)
 ball(head, 'hair', 0, 5.4, -2.05, 6.05, 4.15, 4.85);
 ball(head, 'hairMid', 0, 2.25, -3.65, 5.9, 4.45, 3.25);
 ball(head, 'hairShade', 0, -1.15, -4.35, 5.3, 2.75, 2.4);
 // Swept-up sunlit tousled crown locks matching Dan's photo silhouette
 const crownLocks = [
  [-0.85, 8.45, -0.65, 3.1, 1.7, 2.8, 'hair'],
  [1.35, 8.05, -1.1, 2.6, 1.5, 2.45, 'hair'],
  [-2.5, 7.55, -1.5, 2.15, 1.25, 2.15, 'hairMid'],
  [2.65, 7.25, -1.5, 1.95, 1.15, 1.95, 'hairMid'],
  [0.15, 8.75, -0.35, 1.9, 1.25, 1.8, 'hair']
 ];
 for (const [x, y, z, sx, sy, sz, c] of crownLocks) {
  const lk = ball(head, c, x, y, z, sx, sy, sz);
  lk.rotation.z = -0.18 + x * 0.05;
 }
 // Clean neat white side hair above ears leaving wide open receding temples
 for (const k of [-1, 1]) {
  ball(head, 'hair', k * 5.42, 3.25, -0.85, 1.25, 2.75, 2.85);
  ball(head, 'hairMid', k * 5.62, 1.1, -1.35, 1.05, 2.1, 2.05);
  ball(head, 'hairShade', k * 4.65, 5.75, 0.35, 1.25, 1.2, 1.8);
 }

 // Clear yet subtle horizontal forehead creases (distinctive photo feature)
 for (const [y, w] of [[3.65, 3.15], [4.55, 2.75], [5.4, 2.1]]) {
  rod(head, [-w, y, 5.18], [w, y, 5.18], 0.09, 'crease');
 }

 // CLEAR, EXPRESSIVE, MATURE BLUE-GREY EYES + BRIGHT PALE WHITE EYEBROWS
 const eyes = [];
 for (const k of [-1, 1]) {
  const eye = grp(head, 'Eye', k * 2.15, 0.92, 4.95);
  // Subtle recessed orbital shadow for depth at both close-up and 40° camera distance
  ball(eye, 'skinDeep', 0, 0.14, -0.22, 1.42, 0.92, 0.36);
  // Natural almond sclera (readable without looking cartoony!)
  ball(eye, '#f5f1e9', 0, -0.02, 0.06, 1.12, 0.56, 0.30);
  // Crisp blue-grey iris + outer limbal ring + dark pupil + tiny catchlight
  ball(eye, 'eyeRing', k * -0.04, -0.02, 0.27, 0.58, 0.56, 0.16);
  ball(eye, 'eye', k * -0.04, -0.02, 0.33, 0.48, 0.46, 0.16);
  ball(eye, 'pupil', k * -0.04, -0.02, 0.44, 0.26, 0.26, 0.10);
  ball(eye, '#ffffff', k * -0.04 + 0.13, 0.12, 0.50, 0.11, 0.11, 0.04);
  // Hooded mature upper eyelid & crease
  const lid = ball(eye, 'lid', 0, 0.35, 0.19, 1.24, 0.32, 0.30);
  lid.rotation.z = k * -0.06;
  rod(eye, [-0.95, 0.58, 0.22], [0.95, 0.58, 0.22], 0.065, 'crease');
  eyes.push(eye);

  // Signature pale-white feathered slightly-arched eyebrows (clearly visible against tan forehead!)
  const browA = ball(head, 'brow', k * 1.92, 2.42, 5.12, 1.32, 0.34, 0.30);
  browA.rotation.z = k * 0.14;
  const browB = ball(head, 'browShade', k * 3.05, 2.26, 4.92, 0.98, 0.28, 0.26);
  browB.rotation.z = k * -0.22;
  // Gentle outer laugh lines (crow's feet)
  rod(head, [k * 3.45, 0.95, 4.55], [k * 4.1, 0.72, 4.1], 0.068, 'crease');
  rod(head, [k * 3.45, 0.58, 4.55], [k * 3.98, 0.28, 4.1], 0.056, 'crease');
 }

 // Sculpted Nordic nose (clear bridge, warm tip highlight, soft underside shadow & nostrils)
 rod(head, [0, 1.45, 5.32], [0, -0.82, 5.98], 0.66, 'skin');
 ball(head, 'skinLight', 0, -1.02, 6.08, 0.92, 0.72, 0.88);
 ball(head, 'skinShade', 0, -1.52, 5.72, 0.68, 0.26, 0.42);
 for (const k of [-1, 1]) {
  ball(head, 'skin', k * 0.78, -1.16, 5.56, 0.42, 0.42, 0.36);
  ball(head, 'skinDeep', k * 0.55, -1.48, 5.52, 0.24, 0.16, 0.22);
 }

 // Warm, friendly, relaxed closed-mouth smile (clearly legible from gameplay distance!)
 rod(head, [-2.0, -3.28, 4.72], [-0.85, -3.58, 5.18], 0.19, 'lip');
 rod(head, [-0.85, -3.58, 5.18], [0.85, -3.58, 5.18], 0.20, 'lip');
 rod(head, [0.85, -3.58, 5.18], [2.0, -3.28, 4.72], 0.19, 'lip');
 rod(head, [-0.75, -3.86, 5.08], [0.75, -3.86, 5.08], 0.14, 'lipLight');
 rod(head, [-0.72, -4.25, 4.92], [0.72, -4.25, 4.92], 0.095, 'skinShade');
 for (const k of [-1, 1]) {
  rod(head, [k * 1.55, -1.55, 4.92], [k * 2.48, -3.35, 4.44], 0.088, 'crease');
 }

 // Articulated arms (approved)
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
    a.sh.rotation.z = 2.15 + Math.sin(t * 6.5) * 0.22; a.sh.rotation.x = -0.25; a.el.rotation.z = 0.2 + Math.sin(t * 6.5) * 0.25;
   } else {
    a.sh.rotation.z = a.k * 0.14; a.sh.rotation.x = -0.06 + Math.sin(t * 1.4 + a.k) * 0.04; a.el.rotation.z = 0; a.el.rotation.x = -0.18;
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
    o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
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
  const u = i / nx, v = j / nz, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * v, ridge = Math.sin(v * Math.PI);
  const mound = Math.pow(ridge, 0.85) * (108 + 26 * Math.sin(u * 9.5) + 14 * Math.cos(u * 17 + v * 5) + 42 * Math.pow(Math.abs(u * 2 - 1), 2.2));
  const bump = ridge * (6 * Math.sin(x * 0.045) * Math.cos(z * 0.055)), h = Math.max(-2, mound + bump - 2);
  verts.push(x, h, z); col.copy(cool).lerp(bright, 0.35 + 0.65 * Math.min(1, h / 100)); colors.push(col.r, col.g, col.b);
  if (i < nx && j < nz) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
 }
 const wGeo = new T.BufferGeometry(); wGeo.setAttribute('position', new T.Float32BufferAttribute(verts, 3)); wGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3)); wGeo.setIndex(idx); wGeo.computeVertexNormals(); wall.add(new T.Mesh(wGeo, wMat));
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
