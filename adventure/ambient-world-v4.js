/* Juljakten i Alfta — v4.08: Living Alfta Ambient World
   Lightweight, performance-conscious overworld atmosphere:
   - 8 wandering pedestrians (including recovered Ingemar Andersson from Småstadsliv)
   - Subtle optional contextual navigation assistance (never auto-replaces active waypoint)
   - 3 stylized right-hand-traffic vehicles yielding smoothly to the player
   - Occasional small low-poly bird flocks gliding across the snowy town
   Zero dynamic lights, zero shadow maps, zero pathfinding, clean suspension during
   mini-games, cinematics, credits, and Projektbanken interior. */

export const AMBIENT_PEDESTRIAN_DEFS = Object.freeze([
 {
  id: 'ingemar',
  name: 'Ingemar Andersson',
  kind: 'ingemar',
  role: 'adult',
  coat: '#28364c',
  shirt: '#c84e85',
  pants: '#293449',
  hair: '#b49a70',
  glasses: true,
  moustache: true,
  scale: 1.0,
  speed: 44,
  pauseSec: 2.8,
  route: [
   { x: 535, z: 565 },
   { x: 645, z: 565 },
   { x: 755, z: 565 },
   { x: 645, z: 565 }
  ],
  nearbyMissions: ['ica', 'ekmans', 'grill', 'rek'],
  introLine: 'Tjenare! Själv tar jag en liten tur förbi ICA i julruschen.',
  doneLine: 'Dra mig baklänges! Alla sexton uppdrag är klara – riktigt bra jobbat, och god jul på dig!'
 },
 {
  id: 'marta',
  name: 'Märta',
  kind: 'resident',
  role: 'elder',
  coat: '#7a3340',
  hat: '#efe5d3',
  scarf: '#d9b56c',
  pants: '#343942',
  hair: '#d8d9db',
  scale: 0.96,
  speed: 36,
  pauseSec: 3.4,
  route: [
   { x: 25, z: 558 },
   { x: 195, z: 558 },
   { x: 355, z: 558 },
   { x: 195, z: 558 }
  ],
  nearbyMissions: ['ekmans', 'rek', 'ica', 'school'],
  introLine: 'Vilken fin vinterdag det är i Alfta!',
  doneLine: 'Tänk att julen blev räddad i år också! God jul, lilla vän.'
 },
 {
  id: 'henrik',
  name: 'Henrik',
  kind: 'resident',
  role: 'adult',
  coat: '#3d5846',
  hat: '#273138',
  scarf: '#c76445',
  pants: '#2e3640',
  hair: '#5f4b39',
  scale: 1.0,
  speed: 46,
  pauseSec: 2.6,
  route: [
   { x: -420, z: -340 },
   { x: -255, z: -340 },
   { x: -135, z: -340 },
   { x: -255, z: -340 }
  ],
  nearbyMissions: ['flora', 'hem', 'rek'],
  introLine: 'Vi är ute på en liten promenad vid Interflora.',
  doneLine: 'Hela Alfta tackar dig för hjälpen! Riktigt god jul!'
 },
 {
  id: 'siri',
  name: 'Siri',
  kind: 'resident',
  role: 'child',
  companionId: 'henrik',
  coat: '#c98e2b',
  hat: '#b83f3d',
  scarf: '#f2e8d4',
  pants: '#34475e',
  hair: '#d1b06e',
  scale: 0.78,
  speed: 46,
  pauseSec: 2.6,
  route: [
   { x: -442, z: -340 },
   { x: -277, z: -340 },
   { x: -157, z: -340 },
   { x: -277, z: -340 }
  ],
  nearbyMissions: ['flora', 'hem', 'ekmans'],
  introLine: 'Titta vad mycket snö det ligger på taken!',
  doneLine: 'Hurra! Du räddade julen! God jul!'
 },
 {
  id: 'bjorn',
  name: 'Björn',
  kind: 'resident',
  role: 'adult',
  coat: '#324e6e',
  hat: '#232a33',
  scarf: '#e2d2b5',
  pants: '#28303b',
  hair: '#69533f',
  scale: 1.02,
  speed: 45,
  pauseSec: 2.9,
  route: [
   { x: 2260, z: 584 },
   { x: 2475, z: 584 },
   { x: 2685, z: 584 },
   { x: 2475, z: 584 }
  ],
  nearbyMissions: ['apotek', 'pizza', 'napoli'],
  introLine: 'Det doftar nybakad pizza längs gatan i dag!',
  doneLine: 'Vilket julfirande det blir i Alfta nu! God jul!'
 },
 {
  id: 'nora',
  name: 'Nora',
  kind: 'resident',
  role: 'child',
  companionId: 'bjorn',
  coat: '#8b4367',
  hat: '#f2d06b',
  scarf: '#f5efe2',
  pants: '#2f3d52',
  hair: '#876342',
  scale: 0.78,
  speed: 45,
  pauseSec: 2.9,
  route: [
   { x: 2238, z: 584 },
   { x: 2453, z: 584 },
   { x: 2663, z: 584 },
   { x: 2453, z: 584 }
  ],
  nearbyMissions: ['pizza', 'napoli', 'apotek'],
  introLine: 'Jag och pappa tittar på alla fina julstjärnor i fönstren!',
  doneLine: 'Tack för att du hjälpte alla i byn! God jul!'
 },
 {
  id: 'elsa',
  name: 'Elsa',
  kind: 'resident',
  role: 'adult',
  coat: '#2a5c53',
  hat: '#d9c8ab',
  scarf: '#b84a42',
  pants: '#2f3640',
  hair: '#b9935d',
  scale: 0.98,
  speed: 48,
  pauseSec: 2.5,
  route: [
   { x: 1585, z: 586 },
   { x: 1755, z: 586 },
   { x: 1925, z: 586 },
   { x: 1755, z: 586 }
  ],
  nearbyMissions: ['grill', 'pizza', 'apotek'],
  introLine: 'Det är så mysigt i centrum när snön faller!',
  doneLine: 'Fantastiskt jobbat! God jul och hoppas du har det fint i Alfta.'
 },
 {
  id: 'kalle',
  name: 'Kalle',
  kind: 'resident',
  role: 'elder',
  coat: '#9c7852',
  hat: '#3b4a42',
  scarf: '#d9d2c5',
  pants: '#404448',
  hair: '#c8cacd',
  scale: 0.98,
  speed: 37,
  pauseSec: 3.5,
  route: [
   { x: 2540, z: 2325 },
   { x: 2785, z: 2325 },
   { x: 3030, z: 2325 },
   { x: 2785, z: 2325 }
  ],
  nearbyMissions: ['lin', 'ok', 'permia', 'gnutt'],
  introLine: 'Här borta vid bageriet är det alltid full fart inför jul.',
  doneLine: 'Du gjorde hela Alfta glad! Riktigt god jul på dig.'
 }
]);

/* Right-hand-traffic road loops strictly matching Alfta's paved asphalt network:
   - Storgatan centerline z = 650 (width 92 => eastbound z=673, westbound z=627)
   - Järnvägsgatan block x = 1555..2095, z = 650..1270 (clockwise keeps all lanes inside)
   - Södra vägen centerline z = 2190 (eastbound z=2211, westbound z=2169) */
export const AMBIENT_VEHICLE_DEFS = Object.freeze([
 {
  id: 'sedan',
  label: 'Personbil',
  type: 'sedan',
  color: '#b6443e',
  accent: '#e8e2d5',
  speed: 112,
  startProgress: 0.14,
  loop: [
   { x: -390, z: 673 },
   { x: 1450, z: 673 },
   { x: 3700, z: 673 },
   { x: 3740, z: 650 },
   { x: 3700, z: 627 },
   { x: 1450, z: 627 },
   { x: -390, z: 627 },
   { x: -435, z: 650 }
  ]
 },
 {
  id: 'estate',
  label: 'Kombibil',
  type: 'estate',
  color: '#2d5747',
  accent: '#cfd6d2',
  speed: 98,
  startProgress: 0.42,
  loop: [
   { x: 1580, z: 673 },
   { x: 2068, z: 673 },
   { x: 2083, z: 690 },
   { x: 2083, z: 1244 },
   { x: 2066, z: 1258 },
   { x: 1584, z: 1258 },
   { x: 1567, z: 1242 },
   { x: 1567, z: 690 }
  ]
 },
 {
  id: 'van',
  label: 'Skåpbil',
  type: 'van',
  color: '#e6eaec',
  accent: '#284766',
  speed: 94,
  startProgress: 0.65,
  loop: [
   { x: -450, z: 2211 },
   { x: 1550, z: 2211 },
   { x: 3560, z: 2211 },
   { x: 3592, z: 2190 },
   { x: 3560, z: 2169 },
   { x: 1550, z: 2169 },
   { x: -450, z: 2169 },
   { x: -482, z: 2190 }
  ]
 }
]);

/* Helper for pure-Node QA: pick an unfinished suggested mission (never a completed one). */
export function pickSuggestedMission(def, questState, missions, activeWaypointId = null) {
 if (!questState || questState.ready || !Array.isArray(missions)) return null;
 const byId = Object.fromEntries(missions.map(m => [m.id, m]));
 for (const id of def.nearbyMissions || []) {
  const m = byId[id];
  if (m && !questState.has(id)) {
   return { mission: m, replacesActive: !!(activeWaypointId && activeWaypointId !== id) };
  }
 }
 // Fallback to any unfinished mission if all nearby businesses are already completed
 const fallback = missions.find(m => !questState.has(m.id));
 if (!fallback) return null;
 return { mission: fallback, replacesActive: !!(activeWaypointId && activeWaypointId !== fallback.id) };
}

/* Precompute cumulative loop lengths for O(1) parametric sampling (zero pathfinding). */
function buildRouteSampler(points, closed = true) {
 const segs = [];
 let total = 0;
 const n = closed ? points.length : points.length - 1;
 for (let i = 0; i < n; i++) {
  const a = points[i];
  const b = points[(i + 1) % points.length];
  const len = Math.hypot(b.x - a.x, b.z - a.z);
  if (len > 0.01) {
   segs.push({ a, b, start: total, len, yaw: Math.atan2(b.x - a.x, b.z - a.z) });
   total += len;
  }
 }
 return {
  total: Math.max(1, total),
  sample(dist) {
   let d = ((dist % total) + total) % total;
   for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (d <= s.start + s.len || i === segs.length - 1) {
     const t = Math.max(0, Math.min(1, (d - s.start) / s.len));
     return {
      x: s.a.x + (s.b.x - s.a.x) * t,
      z: s.a.z + (s.b.z - s.a.z) * t,
      yaw: s.yaw,
      segIndex: i,
      t
     };
    }
   }
   return { x: points[0].x, z: points[0].z, yaw: 0, segIndex: 0, t: 0 };
  }
 };
}

/* ---------- 3D Character Builders (Shared Geometries & Cached Materials) ---------- */

function createAmbientWorld(T, scene, {
 quest,
 missions,
 camera,
 domElement = null,
 getOccluderObjects = () => [],
 lowPower = false,
 isSuspended = () => false,
 hasEntrancePriority = () => false,
 getPlayer = () => ({ x: 0, z: 0 }),
 onDialogueChange = () => {}
} = {}) {
 const group = new T.Group();
 group.name = 'ambient-world-v2';
 scene.add(group);

 const mats = {};
 const mat = (c, opts = {}) => {
  const k = c + '|' + (opts.r ?? 0.86) + '|' + (opts.m ?? 0) + '|' + (opts.t ? 1 : 0) + '|' + (opts.o ?? 1) + '|' + (opts.basic ? 'b' : 's') + '|' + (opts.ds ? 'd' : 'f');
  if (mats[k]) return mats[k];
  const m = opts.basic
   ? new T.MeshBasicMaterial({ color: c, transparent: !!opts.t, opacity: opts.o ?? 1, side: opts.ds ? T.DoubleSide : T.FrontSide, depthWrite: !opts.t })
   : new T.MeshStandardMaterial({ color: c, roughness: opts.r ?? 0.86, metalness: opts.m ?? 0, transparent: !!opts.t, opacity: opts.o ?? 1, side: opts.ds ? T.DoubleSide : T.FrontSide });
  mats[k] = m;
  return m;
 };

 const unitBox = new T.BoxGeometry(1, 1, 1);
 const unitSphere = new T.SphereGeometry(1, 14, 10);
 const unitCyl = new T.CylinderGeometry(1, 1, 1, 12);
 const shadowGeo = new T.CircleGeometry(1, 20);
 // Shared circular wheel geometries (uniform 1,1,1 scaling prevents any oval/egg distortion)
 const TIRE_R = 7.6;
 const TIRE_W = 5.2;
 const tireGeo = new T.CylinderGeometry(TIRE_R, TIRE_R, TIRE_W, 20);
 tireGeo.rotateZ(Math.PI / 2);
 const rimRecessGeo = new T.CylinderGeometry(TIRE_R * 0.68, TIRE_R * 0.68, 0.35, 18);
 rimRecessGeo.rotateZ(Math.PI / 2);
 const hubcapGeo = new T.CylinderGeometry(TIRE_R * 0.56, TIRE_R * 0.56, 0.45, 18);
 hubcapGeo.rotateZ(Math.PI / 2);
 const hubCenterGeo = new T.CylinderGeometry(TIRE_R * 0.21, TIRE_R * 0.21, 0.6, 12);
 hubCenterGeo.rotateZ(Math.PI / 2);
 const spokeGeo = new T.BoxGeometry(0.48, TIRE_R * 0.98, 1.08);
 const tireMat = mat('#20242a', { r: 0.92, m: 0.04 });
 const rimMat = mat('#363d45', { r: 0.62, m: 0.3 });
 const hubcapMat = mat('#c2c9cf', { r: 0.38, m: 0.48 });
 const hubCenterMat = mat('#3c434b', { r: 0.5, m: 0.4 });
 const spokeMat = mat('#6f7882', { r: 0.45, m: 0.42 });

 const addPart = (parent, geo, color, x, y, z, sx = 1, sy = 1, sz = 1, opts = {}) => {
  const m = new T.Mesh(geo, mat(color, opts));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
 };

 /* Faithful recovery of approved Småstadsliv Ingemar Andersson (from v120.html / v407.html line 1631).
    Articulated legs/arms pivot from hip/shoulder so walking & waving animate smoothly without redesign. */
 function buildIngemar(def) {
  const root = new T.Group();
  root.name = def.name;
  const figure = new T.Group();
  root.add(figure);
  const skin = '#e6b58f';

  // Soft contact shadow
  const sh = addPart(root, shadowGeo, '#303b42', 0, 0.25, 0, 12.5, 8.8, 1, { basic: true, t: true, o: 0.16 });
  sh.rotation.x = -Math.PI / 2;

  const tailored = (parent, rings, col) => {
   const v = [], idx = [], N = 20;
   for (const [y, rx, rz, cx = 0, cz = 0] of rings) {
    for (let i = 0; i < N; i++) {
     const a = (i * Math.PI * 2) / N;
     v.push(cx + rx * Math.cos(a), y, cz + rz * Math.sin(a));
    }
   }
   for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < N; i++) {
     const p = j * N + i, q = j * N + ((i + 1) % N);
     idx.push(p, p + N, q, q, p + N, q + N);
    }
   }
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
   g.setIndex(idx);
   g.computeVertexNormals();
   const o = new T.Mesh(g, mat(col));
   parent.add(o);
   return o;
  };

  // Articulated legs for natural strolling gait
  const legs = [];
  for (const k of [-1, 1]) {
   const hip = new T.Group();
   hip.position.set(k * 4, 21, 0);
   figure.add(hip);
   tailored(hip, [[-18, 2.5, 3, 0, 0], [-15, 3, 3, 0, 0], [-8, 3.1, 3.2, 0, 0], [0, 4, 4, 0, 0]], def.pants);
   addPart(hip, unitSphere, '#303034', 0, -18.5, 1.8, 3.4, 2.5, 4.6);
   legs.push(hip);
  }

  // Exact Småstadsliv tailored blazer torso
  const width = 10.3;
  tailored(figure, [[19, 7, 4.7], [22, width * 0.94, 5.6], [29, width, 6.1], [35, width * 0.94, 5.4], [39, 5, 3.8], [40, 0.1, 0.1]], def.coat);
  // Exact patterned pink/magenta shirt + lapels + decorative dots
  tailored(figure, [[21, 3.1, 1, 0, 5], [34, 4.7, 1, 0, 5], [39, 3, 1, 0, 3]], def.shirt);
  for (const k of [-1, 1]) {
   const lap = addPart(figure, unitBox, '#35445e', k * 3.9, 34, 5.8, 2.2, 10, 0.9);
   lap.rotation.z = k * 0.34;
   addPart(figure, unitBox, '#17263b', k * 6, 25, 5.4, 4.8, 0.85, 0.7);
  }
  for (let i = 0; i < 5; i++) {
   for (let j = -1; j <= 1; j++) {
    addPart(figure, unitSphere, (i + j) % 2 ? '#f0a9c5' : '#773b69', j * 1.6, 24 + i * 2.7, 6.4, 0.65, 0.65, 0.4);
   }
  }

  // Articulated arms for walking swing + Ingemar's friendly greeting wave
  const arms = [];
  for (const k of [-1, 1]) {
   const shG = new T.Group();
   shG.position.set(k * (width - 1), 35, 0);
   figure.add(shG);
   addPart(shG, unitCyl, def.coat, k * 2.1, -4.5, 0, 3.0, 9.2, 3.0);
   addPart(shG, unitCyl, def.coat, k * 2.6, -11.5, 0.5, 2.5, 8.2, 2.5);
   addPart(shG, unitSphere, skin, k * 2.6, -15.5, 1.0, 2.6, 3.0, 2.5);
   arms.push(shG);
  }

  // Exact Småstadsliv neck, head, glasses, moustache & swept hair
  addPart(figure, unitSphere, skin, 0, 40, 0, 3.6, 4, 3.5);
  tailored(figure, [[40, 0.2, 0.2, 0, 1], [42, 4.3, 4.1, 0, 1], [45, 6.6, 6, 0, 0.7], [49, 7.7, 6.6], [53, 7.6, 6.4], [57, 5.7, 4.9], [59, 0.1, 0.1]], skin);
  for (const k of [-1, 1]) {
   addPart(figure, unitSphere, skin, k * 7.4, 48, 0, 1.6, 2.6, 1.7);
   addPart(figure, unitSphere, '#f3e7d5', k * 3.1, 50, 5.9, 2.65, 1.56, 0.85);
   addPart(figure, unitSphere, '#4a433a', k * 3.1, 50, 6.65, 0.95, 1.15, 0.45);
   const brow = addPart(figure, unitSphere, def.hair, k * 3.1, 52.3, 6, 2.3, 0.65, 0.65);
   brow.rotation.z = k * -0.12;
   const glassFrame = new T.Mesh(new T.TorusGeometry(3.15, 0.48, 7, 18), mat('#302b28'));
   glassFrame.position.set(k * 3.15, 50, 7);
   glassFrame.scale.y = 0.8;
   figure.add(glassFrame);
   addPart(figure, unitSphere, '#382923', k * 2, 45.7, 7, 2.8, 1.4, 1.05);
  }
  addPart(figure, unitBox, '#302b28', 0, 50, 7, 1.5, 0.7, 0.7);
  addPart(figure, unitSphere, skin, 0, 47.5, 6.3, 1.7, 2.3, 2.2);
  addPart(figure, unitSphere, '#9b6154', 0, 43.8, 5.8, 2.5, 0.65, 0.8);
  addPart(figure, unitSphere, def.hair, 0, 55, -1.2, 7.9, 5.5, 6.4);
  for (let i = 0; i < 6; i++) {
   const o = addPart(figure, unitSphere, i % 2 ? '#b49a70' : '#c3ab80', -4 + i * 1.6, 57.4, 1.4, 2.1, 1.5, 4.7);
   o.rotation.y = -0.45;
  }

  return { root, figure, legs, arms, height: 64 };
 }

 /* Lightweight stylized winter resident matching existing character proportions & palette */
 function buildResident(def) {
  const root = new T.Group();
  root.name = def.name;
  const figure = new T.Group();
  root.add(figure);
  const skin = def.role === 'elder' ? '#e1b492' : '#e8be9e';

  const sh = addPart(root, shadowGeo, '#303b42', 0, 0.25, 0, 11.2, 8.0, 1, { basic: true, t: true, o: 0.15 });
  sh.rotation.x = -Math.PI / 2;

  const legs = [];
  for (const k of [-1, 1]) {
   const hip = new T.Group();
   hip.position.set(k * 3.8, 19, 0);
   figure.add(hip);
   addPart(hip, unitCyl, def.pants, 0, -9, 0, 3.0, 18, 3.0);
   addPart(hip, unitSphere, '#2b2b30', 0, -17.5, 1.4, 3.1, 2.2, 4.2);
   legs.push(hip);
  }

  // Winter coat torso + cozy scarf
  addPart(figure, unitCyl, def.coat, 0, 29, 0, 8.4, 22, 6.4);
  addPart(figure, unitSphere, def.coat, 0, 19.5, 0, 8.8, 3.2, 6.7);
  addPart(figure, unitSphere, def.scarf, 0, 40.5, 0.4, 6.6, 2.4, 5.4);
  addPart(figure, unitBox, def.scarf, -2.5, 34, 5.4, 3.0, 10, 1.2);

  // Arms
  const arms = [];
  for (const k of [-1, 1]) {
   const shG = new T.Group();
   shG.position.set(k * 9.0, 37.5, 0);
   figure.add(shG);
   addPart(shG, unitCyl, def.coat, k * 1.1, -6.5, 0, 2.6, 13.5, 2.6);
   addPart(shG, unitSphere, def.hat || '#2c3035', k * 1.2, -13.5, 0.2, 2.2, 2.4, 2.1);
   arms.push(shG);
  }

  // Head + simple friendly face + winter hat & hair
  addPart(figure, unitSphere, skin, 0, 47.5, 0.2, 6.6, 7.0, 6.0);
  for (const k of [-1, 1]) {
   addPart(figure, unitSphere, '#2a3238', k * 2.4, 48.2, 5.5, 0.75, 0.85, 0.35);
   addPart(figure, unitSphere, def.hair, k * 4.8, 49.0, 1.5, 1.8, 3.0, 2.5);
  }
  addPart(figure, unitSphere, '#b36b5e', 0, 44.8, 5.6, 1.6, 0.45, 0.55);
  // Hat
  addPart(figure, unitSphere, def.hat, 0, 52.0, -0.4, 7.0, 4.6, 6.4);
  addPart(figure, unitCyl, def.scarf, 0, 49.8, -0.2, 7.2, 1.9, 6.6);
  if (def.role === 'child') {
   addPart(figure, unitSphere, '#f4ebd8', 0, 56.8, -0.6, 2.2, 2.0, 2.2);
  }

  figure.scale.setScalar(def.scale || 1);
  return { root, figure, legs, arms, height: 58 * (def.scale || 1) };
 }

 /* ---------- Stylized 3D Ambient Vehicles ---------- */
 function buildVehicle(def) {
  const root = new T.Group();
  root.name = 'vehicle-' + def.id;
  const body = new T.Group();
  root.add(body);

  const isVan = def.type === 'van';
  const isEstate = def.type === 'estate';
  const len = isVan ? 104 : isEstate ? 92 : 76;
  const w = isVan ? 44 : 40;
  const baseH = isVan ? 19 : 16;

  // Soft ground shadow
  const sh = addPart(root, shadowGeo, '#2a3238', 0, 0.35, 0, w * 0.62, len * 0.58, 1, { basic: true, t: true, o: 0.22 });
  sh.rotation.x = -Math.PI / 2;

  // Lower chassis
  addPart(body, unitBox, def.color, 0, 7 + baseH / 2, 0, w, baseH, len, { r: 0.58, m: 0.12 });
  if (isVan) {
   addPart(body, unitBox, def.color, 0, 26 + 15, -6, w - 2, 30, len - 18, { r: 0.56, m: 0.08 });
   addPart(body, unitBox, def.accent, 0, 22, -4, w + 0.6, 5, len - 2, { r: 0.55 });
   // Snow dusting on roof
   addPart(body, unitBox, '#eff5f7', 0, 56.4, -6, w - 5, 1.8, len - 22);
   // Windshield & side windows
   addPart(body, unitBox, '#365060', 0, 35, len * 0.5 - 11, w - 6, 13, 2.2, { r: 0.2, m: 0.35 });
  } else {
   const cabLen = isEstate ? 56 : 40;
   const cabZ = isEstate ? -10 : -4;
   addPart(body, unitBox, def.color, 0, 23 + 8.5, cabZ, w - 4, 17, cabLen, { r: 0.52, m: 0.14 });
   // Snow-dusted roof
   addPart(body, unitBox, '#eef4f7', 0, 40.2, cabZ, w - 7, 1.6, cabLen - 4);
   // Subtle windshield & rear window
   addPart(body, unitBox, '#354d5c', 0, 31, cabZ + cabLen / 2 + 0.4, w - 8, 11, 1.6, { r: 0.2, m: 0.35 });
   addPart(body, unitBox, '#354d5c', 0, 31, cabZ - cabLen / 2 - 0.4, w - 8, 11, 1.6, { r: 0.2, m: 0.35 });
   // Roof rack bars on family estate car
   if (isEstate) {
    for (const sx of [-12, 12]) {
     addPart(body, unitBox, '#2f363c', sx, 41.8, cabZ, 1.8, 1.4, cabLen - 10);
    }
   }
  }

  // Subtle bumpers, warm headlights & red taillights (no dynamic lights!)
  addPart(body, unitBox, '#2c3138', 0, 8, len / 2 + 0.8, w + 1.2, 5, 2.8);
  addPart(body, unitBox, '#2c3138', 0, 8, -len / 2 - 0.8, w + 1.2, 5, 2.8);
  for (const sx of [-w * 0.34, w * 0.34]) {
   addPart(body, unitBox, '#fff2ba', sx, 14, len / 2 + 0.7, 7, 4.2, 1.2, { basic: true });
   addPart(body, unitBox, '#c83530', sx, 14, -len / 2 - 0.7, 7, 4.2, 1.2, { basic: true });
  }

  // 4 properly proportioned circular cylindrical wheels with silver-grey hubcaps,
  // dark center hub & radial spokes (uniform scale 1,1,1; bottom rests cleanly at y = 0).
  const wheels = [];
  for (const sx of [-w / 2 - 0.6, w / 2 + 0.6]) {
   const out = sx > 0 ? 1 : -1;
   for (const sz of [len * 0.30, -len * 0.30]) {
    const wg = new T.Group();
    wg.position.set(sx, TIRE_R, sz);
    body.add(wg);
    const tire = new T.Mesh(tireGeo, tireMat);
    wg.add(tire);
    const faceX = out * (TIRE_W * 0.5);
    const rim = new T.Mesh(rimRecessGeo, rimMat);
    rim.position.x = faceX + out * 0.05;
    wg.add(rim);
    const cap = new T.Mesh(hubcapGeo, hubcapMat);
    cap.position.x = faceX + out * 0.14;
    wg.add(cap);
    for (let s = 0; s < 3; s++) {
     const sp = new T.Mesh(spokeGeo, spokeMat);
     sp.position.x = faceX + out * 0.28;
     sp.rotation.x = (s * Math.PI) / 3;
     wg.add(sp);
    }
    const center = new T.Mesh(hubCenterGeo, hubCenterMat);
    center.position.x = faceX + out * 0.32;
    wg.add(center);
    wheels.push(wg);
   }
  }

  return { root, body, wheels, len, w };
 }

 /* ---------- Instantiate Pedestrians ---------- */
 const meshToPed = new WeakMap();
 const pedestrians = AMBIENT_PEDESTRIAN_DEFS.map((def, i) => {
  const sampler = buildRouteSampler(def.route, true);
  const model = def.kind === 'ingemar' ? buildIngemar(def) : buildResident(def);
  group.add(model.root);
  const start = sampler.sample((i * 19) % sampler.total);
  model.root.position.set(start.x, 0, start.z);
  const pickMeshes = [];
  model.figure.traverse(obj => {
   if (obj.isMesh) {
    pickMeshes.push(obj);
   }
  });
  const ped = {
   def,
   sampler,
   model,
   pickMeshes,
   dist: (i * 19) % sampler.total,
   x: start.x,
   z: start.z,
   yaw: start.yaw,
   walkCycle: i * 1.1,
   pauseTimer: i % 3 === 0 ? 1.2 : 0,
   waveTimer: 0,
   stepAccum: 0,
   lastFarUpdate: 0,
   visible: true
  };
  for (const m of pickMeshes) meshToPed.set(m, ped);
  return ped;
 });

 /* ---------- Instantiate Vehicles ---------- */
 const vehicles = AMBIENT_VEHICLE_DEFS.map(def => {
  const sampler = buildRouteSampler(def.loop, true);
  const model = buildVehicle(def);
  group.add(model.root);
  const dist = def.startProgress * sampler.total;
  const pose = sampler.sample(dist);
  model.root.position.set(pose.x, 0, pose.z);
  model.root.rotation.y = pose.yaw;
  return {
   def,
   sampler,
   model,
   dist,
   curSpeed: def.speed,
   x: pose.x,
   z: pose.z,
   yaw: pose.yaw,
   wheelRot: 0,
   lastFarUpdate: 0
  };
 });

 /* ---------- Occasional Small Bird Flocks ---------- */
 const birdWingGeo = new T.PlaneGeometry(7.5, 3.2);
 const birdMat = mat('#2a3640', { basic: true, ds: true });
 const maxBirds = lowPower ? 3 : 5;
 const birds = [];
 for (let i = 0; i < maxBirds; i++) {
  const bg = new T.Group();
  const lw = new T.Mesh(birdWingGeo, birdMat);
  lw.rotation.x = -Math.PI / 2;
  lw.position.x = -3.6;
  const rw = new T.Mesh(birdWingGeo, birdMat);
  rw.rotation.x = -Math.PI / 2;
  rw.position.x = 3.6;
  bg.add(lw, rw);
  bg.visible = false;
  group.add(bg);
  birds.push({ root: bg, lw, rw, ox: (i - (maxBirds - 1) / 2) * 18, oz: Math.abs(i - (maxBirds - 1) / 2) * 13, phase: i * 0.7 });
 }
 let flockActive = false;
 let flockTimer = 6.0;
 let flockPos = { x: 0, y: 265, z: 0, vx: 135, vz: 25 };

 /* ---------- Lightweight Contextual Interaction & Dialogue UI ---------- */
 const ui = document.createElement('div');
 ui.id = 'julAmbientUI';
 ui.innerHTML = `
  <style>
   #julAmbientUI{position:fixed;inset:0;z-index:22;pointer-events:none;font:600 14px/1.35 system-ui,-apple-system,sans-serif;color:#fff8ea;user-select:none}
   #julAmbientUI.aw-talking{z-index:10058}
   #julAmbientUI .aw-prompt{position:fixed;left:50%;top:50%;transform:translate(-50%,-100%);pointer-events:auto;appearance:none;cursor:pointer;display:none;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:5px 10px;background:transparent;border:0;color:#fff;font:700 15px/1 system-ui,sans-serif;touch-action:manipulation;white-space:nowrap}
   #julAmbientUI .aw-prompt .aw-k{display:grid;place-items:center;width:34px;height:34px;border:1.5px solid #f5f0df;border-radius:8px;background:linear-gradient(180deg,#32464f,#182931);color:#fffdf1;font:800 20px/1 system-ui,sans-serif;box-shadow:0 3px 0 #0b1820,0 4px 11px rgba(0,0,0,.35)}
   #julAmbientUI .aw-prompt .aw-t{color:#fff;font-weight:750;text-shadow:0 1px 2px #14242d,1px 0 #14242d,-1px 0 #14242d,0 -1px #14242d,0 2px 6px rgba(0,0,0,.7)}
   #julAmbientUI.aw-mobile .aw-prompt{min-height:44px;padding:9px 15px;border-radius:999px;background:linear-gradient(180deg,rgba(32,59,67,.92),rgba(19,38,45,.92));border:1px solid rgba(231,200,137,.68);box-shadow:0 4px 14px rgba(0,0,0,.42)}
   #julAmbientUI.aw-mobile .aw-prompt .aw-k{display:none}
   #julAmbientUI.aw-mobile .aw-prompt .aw-t{font-size:14px;text-shadow:0 1px 2px rgba(0,0,0,.45)}
   #julAmbientUI .aw-overlay{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(7,25,34,.36);pointer-events:auto}
   #julAmbientUI .aw-overlay[hidden]{display:none!important}
   #julAmbientUI .aw-card{width:min(540px,100%);padding:18px 20px 16px;border-radius:18px;background:linear-gradient(145deg,#203b43,#13262d);border:1px solid rgba(197,170,110,.65);box-shadow:0 18px 50px rgba(5,19,29,.68);color:#f9edda;user-select:text}
   #julAmbientUI .aw-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
   #julAmbientUI .aw-badge{color:#ffe2a0;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
   #julAmbientUI .aw-x{appearance:none;cursor:pointer;background:rgba(255,255,255,.08);border:1px solid rgba(255,241,209,.28);border-radius:9px;width:36px;height:36px;font-size:21px;line-height:1;color:#f9e9cf;display:grid;place-items:center;touch-action:manipulation}
   #julAmbientUI .aw-quote{margin:0 0 14px;font-size:clamp(15.5px,2.1vw,18.5px);line-height:1.48;color:#fff7e8;font-weight:600}
   #julAmbientUI .aw-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
   #julAmbientUI .aw-btn{appearance:none;cursor:pointer;min-height:42px;padding:9px 16px;border-radius:10px;font:800 13.5px/1.2 system-ui,sans-serif;touch-action:manipulation}
   #julAmbientUI .aw-primary{border:1px solid #e7c889;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#26352d;box-shadow:0 3px 0 #916e3c}
   #julAmbientUI .aw-secondary{border:1px solid rgba(170,191,158,.5);background:rgba(255,255,255,.08);color:#f5edda}
  </style>
  <button type="button" class="aw-prompt" aria-label="Prata med invånare">
   <span class="aw-k" aria-hidden="true">E</span>
   <span class="aw-t">Prata</span>
  </button>
  <div class="aw-overlay" role="dialog" aria-modal="true" hidden>
   <div class="aw-card">
    <div class="aw-head">
     <span class="aw-badge"></span>
     <button type="button" class="aw-x" aria-label="Stäng">×</button>
    </div>
    <p class="aw-quote"></p>
    <div class="aw-actions">
     <button type="button" class="aw-btn aw-primary aw-guide" hidden></button>
     <button type="button" class="aw-btn aw-secondary aw-close">Stäng</button>
    </div>
   </div>
  </div>
 `;
 document.body.appendChild(ui);

 const promptBtn = ui.querySelector('.aw-prompt');
 const promptTextEl = ui.querySelector('.aw-prompt .aw-t');
 const overlay = ui.querySelector('.aw-overlay');
 const badgeEl = ui.querySelector('.aw-badge');
 const quoteEl = ui.querySelector('.aw-quote');
 const guideBtn = ui.querySelector('.aw-guide');
 const closeBtn = ui.querySelector('.aw-close');
 const xBtn = ui.querySelector('.aw-x');

 function detectMobilePrompt() {
  if (window.__julFullscreen?.isLikelyMobile?.()) return true;
  const ua = String(navigator?.userAgent || '');
  if (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(ua)) return true;
  if (navigator?.platform === 'MacIntel' && Number(navigator?.maxTouchPoints || 0) > 1) return true;
  try {
   if (window.matchMedia('(pointer: coarse)').matches) return true;
   const anyCoarse = window.matchMedia('(any-pointer: coarse)').matches;
   const fine = window.matchMedia('(pointer: fine)').matches;
   const shortSide = Math.min(window.innerWidth || 0, window.innerHeight || 0);
   if (anyCoarse && !fine && shortSide > 0 && shortSide <= 920) return true;
  } catch {}
  return false;
 }

 function syncPromptMode() {
  const mobile = detectMobilePrompt();
  ui.classList.toggle('aw-mobile', mobile);
  if (promptTextEl) promptTextEl.textContent = mobile ? 'Tryck för att prata' : 'Prata';
  promptBtn.setAttribute('aria-label', mobile ? 'Tryck för att prata med invånare' : 'Prata med invånare');
 }
 syncPromptMode();
 window.addEventListener('resize', syncPromptMode);
 window.addEventListener('juljakten:orientation-change', syncPromptMode);
 window.addEventListener('juljakten:fullscreen-change', syncPromptMode);

 let nearPed = null;
 let talkingPed = null;
 let pendingMission = null;
 let lastOverview = false;

 function closeDialogue() {
  if (!talkingPed) return;
  talkingPed = null;
  pendingMission = null;
  overlay.hidden = true;
  ui.classList.remove('aw-talking');
  onDialogueChange(false);
 }

 function openDialogue(ped) {
  if (!ped || talkingPed || isSuspended() || hasEntrancePriority()) return;
  talkingPed = ped;
  ped.waveTimer = 2.6;
  const activeWp = quest?.target?.()?.id || null;
  const suggestion = pickSuggestedMission(ped.def, quest?.state, missions, activeWp);
  badgeEl.textContent = ped.def.name;
  if (quest?.state?.ready) {
   quoteEl.textContent = ped.def.doneLine;
   pendingMission = null;
   guideBtn.hidden = true;
  } else if (suggestion) {
   pendingMission = suggestion.mission;
   quoteEl.textContent = `${ped.def.introLine} Har du tittat in hos ${suggestion.mission.company} än?`;
   guideBtn.hidden = false;
   guideBtn.textContent = suggestion.replacesActive
    ? `Byt vägvisning till ${suggestion.mission.company}`
    : `Visa vägen till ${suggestion.mission.company}`;
  } else {
   quoteEl.textContent = ped.def.introLine;
   pendingMission = null;
   guideBtn.hidden = true;
  }
  promptBtn.style.display = 'none';
  overlay.hidden = false;
  ui.classList.add('aw-talking');
  onDialogueChange(true);
  window.__julSfx?.play?.('ui-open');
 }

 promptBtn.addEventListener('click', () => { if (nearPed && !hasEntrancePriority()) openDialogue(nearPed); });
 closeBtn.addEventListener('click', closeDialogue);
 xBtn.addEventListener('click', closeDialogue);
 overlay.addEventListener('click', e => { if (e.target === overlay) closeDialogue(); });
 guideBtn.addEventListener('click', () => {
  if (pendingMission && typeof quest?.setWaypoint === 'function') {
   quest.setWaypoint(pendingMission.id);
   window.__julSfx?.play?.('ui-tap');
  }
  closeDialogue();
 });

 const onKeyDown = e => {
  if (isSuspended()) {
   if (talkingPed) closeDialogue();
   return;
  }
  if (document.body.dataset.diplomaOpen === '1' || window.__julInCredits) return;
  const k = e.key.toLowerCase();
  if (talkingPed) {
   if (k === 'escape' || k === 'enter' || k === ' ' || k === 'e') {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeDialogue();
   }
   return;
  }
  if (k === 'e' && !e.repeat && nearPed && !hasEntrancePriority()) {
   e.preventDefault();
   e.stopImmediatePropagation();
   openDialogue(nearPed);
  }
 };
 window.addEventListener('keydown', onKeyDown, true);

 /* ---------- Event-driven Touch Raycasting (zero per-frame raycasting) ---------- */
 const INTERACT_DIST = 64;
 const TAP_MOVE_PX = 12;
 const TAP_MAX_MS = 450;
 const raycaster = new T.Raycaster();
 const pointerNdc = new T.Vector2();
 const targetEl = domElement || document.querySelector('canvas');
 const joyEl = document.getElementById('joy');
 const activePointers = new Set();
 let tapCandidate = null;
 let gestureCancelled = false;

 function isOpaqueOccluderHit(hit) {
  const obj = hit?.object;
  if (!obj || !obj.visible) return false;
  const matsList = Array.isArray(obj.material) ? obj.material : [obj.material];
  return matsList.some(m => m && (!m.transparent || (m.opacity ?? 1) > 0.5));
 }

 function pickPedAtClientPoint(clientX, clientY) {
  if (!targetEl || isSuspended() || talkingPed || lastOverview || hasEntrancePriority()) return null;
  const pl = getPlayer();
  const candidates = [];
  for (const ped of pedestrians) {
   if (!ped.model.root.visible) continue;
   if (Math.hypot(ped.x - pl.x, ped.z - pl.z) < INTERACT_DIST) {
    candidates.push(ped);
   }
  }
  if (!candidates.length) return null;

  const rect = targetEl.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);

  const candidateMeshes = [];
  for (const ped of candidates) {
   ped.model.root.updateMatrixWorld(true);
   for (const m of ped.pickMeshes) candidateMeshes.push(m);
  }
  const hits = raycaster.intersectObjects(candidateMeshes, false);
  if (!hits.length) return null;

  const npcHit = hits[0];
  const hitPed = meshToPed.get(npcHit.object);
  if (!hitPed) return null;

  // Reject taps when an opaque building occludes the character model
  const occluders = getOccluderObjects();
  if (Array.isArray(occluders) && occluders.length) {
   const occHits = raycaster.intersectObjects(occluders, true);
   for (const occ of occHits) {
    if (occ.distance >= npcHit.distance - 1.5) break;
    if (isOpaqueOccluderHit(occ)) return null;
   }
  }
  return hitPed;
 }

 const onCanvasPointerDown = e => {
  if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
  if (isSuspended() || talkingPed || lastOverview || hasEntrancePriority()) {
   tapCandidate = null;
   gestureCancelled = true;
   return;
  }
  activePointers.add(e.pointerId);
  if (activePointers.size > 1 || joyEl?.classList.contains('jul-stick-active')) {
   tapCandidate = null;
   gestureCancelled = true;
   return;
  }
  gestureCancelled = false;
  tapCandidate = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
 };

 const onCanvasPointerMove = e => {
  if (!tapCandidate || e.pointerId !== tapCandidate.id) return;
  if (joyEl?.classList.contains('jul-stick-active') || Math.hypot(e.clientX - tapCandidate.x, e.clientY - tapCandidate.y) > TAP_MOVE_PX) {
   tapCandidate = null;
   gestureCancelled = true;
  }
 };

 const onCanvasPointerCancel = e => {
  activePointers.delete(e.pointerId);
  if (tapCandidate && e.pointerId === tapCandidate.id) {
   tapCandidate = null;
   gestureCancelled = true;
  }
  if (activePointers.size === 0) gestureCancelled = false;
 };

 const onCanvasPointerUp = e => {
  if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
  activePointers.delete(e.pointerId);
  const cand = tapCandidate;
  const cancelled = gestureCancelled;
  if (activePointers.size === 0) {
   tapCandidate = null;
   gestureCancelled = false;
  }
  if (!cand || cancelled || e.pointerId !== cand.id) return;
  if (activePointers.size > 0) return;
  if (joyEl?.classList.contains('jul-stick-active')) return;
  const moved = Math.hypot(e.clientX - cand.x, e.clientY - cand.y);
  const elapsed = performance.now() - cand.t;
  if (moved > TAP_MOVE_PX || elapsed > TAP_MAX_MS) return;

  const hitPed = pickPedAtClientPoint(e.clientX, e.clientY);
  if (hitPed) {
   e.preventDefault();
   e.stopPropagation();
   openDialogue(hitPed);
  }
 };

 if (targetEl) {
  targetEl.addEventListener('pointerdown', onCanvasPointerDown, { passive: true });
  targetEl.addEventListener('pointermove', onCanvasPointerMove, { passive: true });
  targetEl.addEventListener('pointerup', onCanvasPointerUp);
  targetEl.addEventListener('pointercancel', onCanvasPointerCancel, { passive: true });
 }

 const screenPt = new T.Vector3();
 const activeCullDist = lowPower ? 820 : 1080;
 const nearSimDist = 560;

 function update(dt, now, ww, hh, overview = false) {
  lastOverview = overview;
  if (isSuspended()) {
   group.visible = false;
   promptBtn.style.display = 'none';
   if (talkingPed) closeDialogue();
   return;
  }
  group.visible = true;
  const pl = getPlayer();

  // ---- Pedestrians ----
  let closest = null;
  let closestDist = INTERACT_DIST;
  for (const ped of pedestrians) {
   const dPlayer = Math.hypot(ped.x - pl.x, ped.z - pl.z);
   const isNear = dPlayer < nearSimDist;
   if (!isNear && now - ped.lastFarUpdate < 160) continue;
   const effDt = isNear ? dt : Math.min(0.25, (now - ped.lastFarUpdate) / 1000);
   ped.lastFarUpdate = now;

   const isTalking = talkingPed === ped;
   const greetingClose = dPlayer < 95 && !overview;
   if (greetingClose && !ped.wasClose) ped.waveTimer = 1.8;
   ped.wasClose = greetingClose;
   if (ped.waveTimer > 0) ped.waveTimer -= effDt;

   // Pause during dialogue or occasional natural stop
   const paused = isTalking || ped.pauseTimer > 0;
   if (!isTalking && ped.pauseTimer > 0) ped.pauseTimer -= effDt;

   if (!paused) {
    const prevSample = ped.sampler.sample(ped.dist);
    ped.dist += ped.def.speed * effDt;
    const nextSample = ped.sampler.sample(ped.dist);
    ped.x = nextSample.x;
    ped.z = nextSample.z;
    if (nextSample.segIndex !== prevSample.segIndex && nextSample.segIndex % 2 === 1 && !ped.def.companionId) {
     ped.pauseTimer = ped.def.pauseSec;
    }
    const targetYaw = nextSample.yaw;
    const diff = Math.atan2(Math.sin(targetYaw - ped.yaw), Math.cos(targetYaw - ped.yaw));
    ped.yaw += diff * (1 - Math.exp(-effDt * 8));
    ped.walkCycle = (ped.walkCycle + effDt * 5.8) % (Math.PI * 2);
   } else if (isTalking || greetingClose) {
    const targetYaw = Math.atan2(pl.x - ped.x, pl.z - ped.z);
    const diff = Math.atan2(Math.sin(targetYaw - ped.yaw), Math.cos(targetYaw - ped.yaw));
    ped.yaw += diff * (1 - Math.exp(-effDt * 7.5));
   }

   ped.model.root.position.set(ped.x, 0, ped.z);
   ped.model.root.rotation.y = ped.yaw;
   ped.model.root.visible = overview || dPlayer < activeCullDist;

   if (ped.model.root.visible && isNear) {
    const moving = !paused;
    const s = Math.sin(ped.walkCycle);
    const breath = Math.sin(now * 0.0022 + ped.def.speed) * 0.35;
    ped.model.figure.position.y = moving ? Math.abs(s) * 0.65 : breath;
    ped.model.legs[0].rotation.x = moving ? s * 0.36 : 0;
    ped.model.legs[1].rotation.x = moving ? -s * 0.36 : 0;
    ped.model.arms[0].rotation.x = moving ? -s * 0.28 : 0;
    // Right arm waves briefly on approach or during dialogue
    if (isTalking || ped.waveTimer > 0) {
     ped.model.arms[1].rotation.z = 2.05 + Math.sin(now * 0.009) * 0.28;
     ped.model.arms[1].rotation.x = -0.3;
    } else {
     ped.model.arms[1].rotation.z = 0;
     ped.model.arms[1].rotation.x = moving ? s * 0.28 : 0;
    }
   }

   if (!overview && !talkingPed && dPlayer < closestDist) {
    closestDist = dPlayer;
    closest = ped;
   }
  }
  const entranceHasPriority = !overview && !talkingPed && !!hasEntrancePriority();
  nearPed = entranceHasPriority ? null : closest;

  // World-anchored "E · Prata" prompt (suspended while an eligible entrance has priority)
  if (nearPed && !talkingPed && !overview) {
   screenPt.set(nearPed.x, nearPed.model.height + 10, nearPed.z).project(camera);
   promptBtn.style.display = 'flex';
   promptBtn.style.left = Math.max(66, Math.min(ww - 66, (screenPt.x * 0.5 + 0.5) * ww)).toFixed(1) + 'px';
   promptBtn.style.top = Math.max(60, Math.min(hh - 16, (0.5 - screenPt.y * 0.5) * hh - 6)).toFixed(1) + 'px';
  } else {
   promptBtn.style.display = 'none';
  }

  // ---- Vehicles (right-hand traffic, yield politely to player & each other) ----
  for (const veh of vehicles) {
   const dPlayer = Math.hypot(veh.x - pl.x, veh.z - pl.z);
   const isNear = dPlayer < activeCullDist;
   if (!isNear && now - veh.lastFarUpdate < 160) continue;
   const effDt = isNear ? dt : Math.min(0.25, (now - veh.lastFarUpdate) / 1000);
   veh.lastFarUpdate = now;

   const fx = Math.sin(veh.yaw);
   const fz = Math.cos(veh.yaw);
   const dx = pl.x - veh.x;
   const dz = pl.z - veh.z;
   const fwd = dx * fx + dz * fz;
   const lat = Math.abs(dx * fz - dz * fx);

   let targetSpeed = veh.def.speed;
   // Yield gently if player crosses route or stands very close beside bumper
   if (fwd > -28 && fwd < 145 && lat < 44) targetSpeed = 0;
   else if (fwd > 0 && fwd < 205 && lat < 56) targetSpeed = veh.def.speed * 0.35;

   // Yield gently to other vehicles ahead in the same lane
   for (const other of vehicles) {
    if (other === veh) continue;
    const ox = other.x - veh.x, oz = other.z - veh.z;
    const ofwd = ox * fx + oz * fz;
    const olat = Math.abs(ox * fz - oz * fx);
    if (ofwd > 0 && ofwd < 165 && olat < 36) targetSpeed = 0;
   }

   veh.curSpeed += (targetSpeed - veh.curSpeed) * (1 - Math.exp(-effDt * (targetSpeed === 0 ? 7.5 : 3.2)));
   veh.dist += veh.curSpeed * effDt;
   const pose = veh.sampler.sample(veh.dist);
   veh.x = pose.x;
   veh.z = pose.z;
   const yawDiff = Math.atan2(Math.sin(pose.yaw - veh.yaw), Math.cos(pose.yaw - veh.yaw));
   veh.yaw += yawDiff * (1 - Math.exp(-effDt * 6.5));

   veh.model.root.position.set(veh.x, 0, veh.z);
   veh.model.root.rotation.y = veh.yaw;
   veh.model.root.visible = overview || dPlayer < activeCullDist + 250;

   if (veh.model.root.visible && veh.curSpeed > 0.4) {
    veh.wheelRot = (veh.wheelRot + (veh.curSpeed * effDt) / TIRE_R) % (Math.PI * 2);
    for (const wg of veh.model.wheels) wg.rotation.x = veh.wheelRot;
   }
  }

  // ---- Occasional Small Bird Flocks ----
  if (!overview) {
   if (!flockActive) {
    flockTimer -= dt;
    if (flockTimer <= 0) {
     flockActive = true;
     const dir = Math.random() < 0.5 ? 1 : -1;
     flockPos = { x: pl.x - dir * 680, y: 245 + Math.random() * 55, z: pl.z + (Math.random() - 0.5) * 260, vx: dir * 135, vz: (Math.random() - 0.5) * 32 };
     for (const b of birds) b.root.visible = true;
    }
   } else {
    flockPos.x += flockPos.vx * dt;
    flockPos.z += flockPos.vz * dt;
    const flapT = now * 0.011;
    const facing = Math.atan2(flockPos.vx, flockPos.vz);
    for (const b of birds) {
     b.root.position.set(flockPos.x + b.ox, flockPos.y + Math.sin(flapT * 0.4 + b.phase) * 6, flockPos.z + b.oz);
     b.root.rotation.y = facing;
     const flap = Math.sin(flapT + b.phase) * 0.55;
     b.lw.rotation.z = flap;
     b.rw.rotation.z = -flap;
    }
    if (Math.hypot(flockPos.x - pl.x, flockPos.z - pl.z) > 920) {
     flockActive = false;
     flockTimer = 22 + Math.random() * 14;
     for (const b of birds) b.root.visible = false;
    }
   }
  }
 }

 const api = {
  getStats: () => ({
   pedestrians: pedestrians.length,
   activePedestrians: pedestrians.filter(p => p.model.root.visible).length,
   vehicles: vehicles.length,
   activeVehicles: vehicles.filter(v => v.model.root.visible).length,
   flockActive,
   talking: !!talkingPed,
   nearPed: nearPed?.def?.id || null,
   suspended: !!isSuspended()
  }),
  getPedestrians: () => pedestrians.map(p => ({ id: p.def.id, name: p.def.name, x: p.x, z: p.z, yaw: p.yaw, role: p.def.role })),
  getVehicles: () => vehicles.map(v => ({ id: v.def.id, x: v.x, z: v.z, yaw: v.yaw, speed: v.curSpeed, wheelRot: v.wheelRot })),
  talkTo: id => {
   const ped = pedestrians.find(p => p.def.id === id);
   if (ped) openDialogue(ped);
   return !!ped;
  },
  closeDialogue
 };
 window.__julAmbient = api;

 function dispose() {
  closeDialogue();
  window.removeEventListener('keydown', onKeyDown, true);
  window.removeEventListener('resize', syncPromptMode);
  window.removeEventListener('juljakten:orientation-change', syncPromptMode);
  window.removeEventListener('juljakten:fullscreen-change', syncPromptMode);
  if (targetEl) {
   targetEl.removeEventListener('pointerdown', onCanvasPointerDown);
   targetEl.removeEventListener('pointermove', onCanvasPointerMove);
   targetEl.removeEventListener('pointerup', onCanvasPointerUp);
   targetEl.removeEventListener('pointercancel', onCanvasPointerCancel);
  }
  ui.remove();
  scene.remove(group);
  unitBox.dispose();
  unitSphere.dispose();
  unitCyl.dispose();
  shadowGeo.dispose();
  tireGeo.dispose();
  rimRecessGeo.dispose();
  hubcapGeo.dispose();
  hubCenterGeo.dispose();
  spokeGeo.dispose();
  birdWingGeo.dispose();
  for (const m of Object.values(mats)) { try { m.dispose(); } catch {} }
  if (window.__julAmbient === api) delete window.__julAmbient;
 }

 return { update, dispose, api, group };
}

export { createAmbientWorld };
