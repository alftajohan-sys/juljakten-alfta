/* Juljakten i Alfta — v3.78 Environmental Visual Polish.
   Adds 4 distinct natural snow-covered Swedish spruce models (shared instanced
   geometry/materials), subtle low-cost contact AO grounding decals beneath
   buildings & groves, and restrained edge-feathered foundation/grove snow
   drifts in curated Alfta compositions. Zero dynamic lights, zero post-processing,
   zero collision or gameplay modifications. */

function mergeGeometries(T, geos) {
 let totalVerts = 0, totalIdx = 0;
 for (const g of geos) {
  totalVerts += g.attributes.position.count;
  totalIdx += g.index ? g.index.count : g.attributes.position.count;
 }
 const pos = new Float32Array(totalVerts * 3);
 const nrm = new Float32Array(totalVerts * 3);
 const col = new Float32Array(totalVerts * 3);
 const idx = new Uint32Array(totalIdx);
 let vOff = 0, iOff = 0;
 for (const g of geos) {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const c = g.attributes.color;
  pos.set(p.array, vOff * 3);
  if (n) nrm.set(n.array, vOff * 3);
  if (c) col.set(c.array, vOff * 3);
  else col.fill(1, vOff * 3, (vOff + p.count) * 3);
  if (g.index) {
   const gi = g.index.array;
   for (let i = 0; i < gi.length; i++) idx[iOff + i] = gi[i] + vOff;
   iOff += gi.length;
  } else {
   for (let i = 0; i < p.count; i++) idx[iOff + i] = i + vOff;
   iOff += p.count;
  }
  vOff += p.count;
  g.dispose();
 }
 const out = new T.BufferGeometry();
 out.setAttribute('position', new T.BufferAttribute(pos, 3));
 out.setAttribute('normal', new T.BufferAttribute(nrm, 3));
 out.setAttribute('color', new T.BufferAttribute(col, 3));
 out.setIndex(new T.BufferAttribute(idx, 1));
 return out;
}

function colorizeGeo(T, geo, hexTop, hexBot) {
 const p = geo.attributes.position;
 geo.computeBoundingBox();
 const minY = geo.boundingBox.min.y, span = Math.max(0.01, geo.boundingBox.max.y - minY);
 const cTop = new T.Color(hexTop), cBot = new T.Color(hexBot), tmp = new T.Color();
 const arr = new Float32Array(p.count * 3);
 for (let i = 0; i < p.count; i++) {
  const t = Math.min(1, Math.max(0, (p.getY(i) - minY) / span));
  tmp.copy(cBot).lerp(cTop, t);
  arr[i * 3] = tmp.r; arr[i * 3 + 1] = tmp.g; arr[i * 3 + 2] = tmp.b;
 }
 geo.setAttribute('color', new T.BufferAttribute(arr, 3));
 return geo;
}

/* Build one natural Swedish spruce bough tier with scalloped star silhouette
   so it never looks like a plain smooth cone. */
function makeBoughTier(T, radius, height, lobes = 7, droop = 0.22, seed = 1, leanX = 0) {
 const segR = lobes * 2, segH = 2;
 const verts = [], idx = [];
 const jitter = (i) => Math.sin(i * 12.9898 + seed * 78.233) * 0.5 + 0.5;
 for (let j = 0; j <= segH; j++) {
  const v = j / segH; // 0 = tip, 1 = skirt rim
  for (let i = 0; i <= segR; i++) {
   const a = (i / segR) * Math.PI * 2;
   const isTip = (i % 2) === 0;
   const lobe = isTip ? (1.0 + 0.14 * jitter(i)) : (0.72 + 0.08 * jitter(i + 5));
   const r = radius * v * lobe;
   const sag = droop * height * v * v * (isTip ? 1.15 : 0.65);
   const y = height * (1 - v) - sag;
   const x = Math.cos(a) * r + leanX * (1 - v) * 0.12;
   const z = Math.sin(a) * r;
   verts.push(x, y, z);
   if (j < segH && i < segR) {
    const k = j * (segR + 1) + i;
    // Upward/outward-facing CCW winding so pine boughs & snow caps render solidly from above.
    idx.push(k, k + 1, k + segR + 1, k + 1, k + segR + 2, k + segR + 1);
   }
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
 g.setIndex(idx);
 g.computeVertexNormals();
 return g;
}

/* Create 4 distinct natural snow-covered Swedish spruce variants (merged trunk/boughs/snow). */
function buildSpruceVariant(T, spec) {
 const trunkGeos = [], boughGeos = [], snowGeos = [];
 const trunkH = spec.h * spec.trunkRatio;
 const tg = new T.CylinderGeometry(spec.trunkR * 0.55, spec.trunkR, trunkH, 6);
 tg.translate(spec.lean * 0.2, trunkH / 2, 0);
 if (spec.lean) tg.rotateZ(-spec.leanRad * 0.35);
 trunkGeos.push(tg);

 for (let i = 0; i < spec.tiers; i++) {
  const t = i / (spec.tiers - 1); // 0 = bottom, 1 = top
  const y = spec.baseY + t * (spec.h * 0.72);
  const r = spec.rMax * Math.pow(1 - t, spec.taper) + 3.2 * (1 - t * 0.6);
  const th = spec.tierH * (1 - t * 0.35);
  const leanOff = spec.lean * t;
  const bg = makeBoughTier(T, r, th, spec.lobes, spec.droop, spec.seed + i * 7, leanOff);
  bg.rotateY(i * 0.78 + spec.seed * 0.4);
  bg.translate(leanOff, y, (i % 2 ? 0.6 : -0.6) * spec.asym);
  colorizeGeo(T, bg, spec.pineTop, spec.pineBot);
  boughGeos.push(bg);

  // Restrained layered snow cap hugging upper edge of each drooping tier
  const sg = makeBoughTier(T, r * (0.76 + spec.snowExtra * 0.05), th * 0.56, spec.lobes, spec.droop * 0.75, spec.seed + i * 7, leanOff);
  sg.rotateY(i * 0.78 + spec.seed * 0.4 + 0.03);
  sg.translate(leanOff + spec.snowBiasX, y + th * 0.48, (i % 2 ? 0.6 : -0.6) * spec.asym);
  colorizeGeo(T, sg, '#f5f9fc', '#e2edf4');
  snowGeos.push(sg);
 }

 return {
  trunk: mergeGeometries(T, trunkGeos),
  boughs: mergeGeometries(T, boughGeos),
  snow: mergeGeometries(T, snowGeos),
 };
}

function makeSoftContactTexture(T, isRect = false) {
 const cv = document.createElement('canvas');
 cv.width = cv.height = 128;
 const ctx = cv.getContext('2d');
 ctx.clearRect(0, 0, 128, 128);
 if (isRect) {
  // Soft rounded ambient occlusion halo (no dark harsh borders).
  for (let i = 0; i < 6; i++) {
   const pad = i * 6;
   ctx.fillStyle = `rgba(98,124,146,${0.032 + (i === 5 ? 0.035 : 0)})`;
   ctx.beginPath();
   ctx.roundRect(pad, pad, 128 - pad * 2, 128 - pad * 2, 24 - i * 2);
   ctx.fill();
  }
 } else {
  const rg = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  rg.addColorStop(0.0, 'rgba(92,118,140,0.34)');
  rg.addColorStop(0.5, 'rgba(104,130,152,0.16)');
  rg.addColorStop(1.0, 'rgba(116,142,164,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 128, 128);
 }
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

function makeSmallDriftGeometry(T) {
 const N = 22, R = 6, verts = [], colors = [], idx = [];
 const edge = new T.Color('#e6eff5'), peak = new T.Color('#f6f9fb'), tmp = new T.Color();
 for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) {
  const a = (i / N) * Math.PI * 2, r = j / R;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  const t = Math.max(0, 1 - r);
  const h = t * t * t * (t * (t * 6 - 15) + 10);
  verts.push(x, h * 0.96 - (r > 0.98 ? 0.06 : 0), z);
  tmp.copy(edge).lerp(peak, Math.pow(h, 0.55));
  colors.push(tmp.r, tmp.g, tmp.b);
  if (j < R && i < N) {
   const k = j * (N + 1) + i;
   idx.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
 g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
 g.setIndex(idx);
 g.computeVertexNormals();
 const nrm = g.attributes.normal;
 for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) {
  const r = j / R, w = r < 0.3 ? (1 - r / 0.3) ** 2 : r > 0.72 ? ((r - 0.72) / 0.28) ** 2 : 0;
  if (w > 0) {
   const k = j * (N + 1) + i;
   const nx = nrm.getX(k) * (1 - w), ny = nrm.getY(k) * (1 - w) + w, nz = nrm.getZ(k) * (1 - w);
   const ln = Math.hypot(nx, ny, nz) || 1;
   nrm.setXYZ(k, nx / ln, ny / ln, nz / ln);
  }
 }
 return g;
}

export function applyWinterEnvironmentalPolish(T, scene, env) {
 const {
  buildings, driftBanks, festiveSites, decorationColliders, WEST, NORTH,
  surfaceWidth, surfaceHeight, surfaceFlag,
  snowInside, snowDistance, blocked, waterBlocked,
 } = env;

 const group = new T.Group();
 group.name = 'WinterEnvironmentalPolish';
 scene.add(group);

 // Deterministic seeded PRNG for reproducible composition
 let seed = 3781;
 const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

 // Strict FULL-CANOPY placement guard: entire branch radius + safety margin must lie on pure snow,
 // clear of roads, sidewalks, parking, entrances, railway, water, buildings, fences & NE rescue route.
 const isSafeSnow = (x, z, canopyR = 34, extraBldgPad = 68) => {
  if (Math.abs(z - 1900) < 92 + canopyR) return false; // Railway corridor
  if (x > 1980 - canopyR && x < 2900 + canopyR && z < -2080 + canopyR && z > -2980 - canopyR) return false; // NE rescue passage
  if (x > 2660 - canopyR && x < 3180 + canopyR && z > 1470 - canopyR && z < 1860 + canopyR) return false; // Bobo & Gnuttarna lot
  if (x > 3010 - canopyR && x < 3680 + canopyR && z > 590 - canopyR && z < 1460 + canopyR) return false; // Vårdcentralen/Napoli/Kyrka open meadow & roads
  if (x > -240 - canopyR && x < 120 + canopyR && z > -150 - canopyR && z < 110 + canopyR) return false; // Dan's white house finale area
  if (!snowInside(x, z) || snowDistance(x, z) < canopyR + 30) return false;
  if (waterBlocked?.(x, z) || blocked(x, z)) return false;
  if (buildings.some(b => {
   const pad = (b.id === 'church' || b.id === 'permia' || b.id === 'interflora' || b.id === 'oldschool' || b.id === 'vardcentral')
    ? Math.max(125, extraBldgPad) : extraBldgPad;
   return x > b.x - pad - canopyR && x < b.x + b.w + pad + canopyR && z > b.y - pad - canopyR && z < b.y + b.h + pad + canopyR;
  })) return false;
  if (festiveSites?.some(v => Math.hypot(x - v.x, z - v.z) < (v.h ? 76 : 56) + canopyR)) return false;
  // Verify the ENTIRE circular canopy footprint (plus 14u curb buffer) sits on pure snow (surfaceFlag & 1).
  const checkR = canopyR + 14;
  for (let dz = -checkR; dz <= checkR; dz += 8) for (let dx = -checkR; dx <= checkR; dx += 8) {
   if (dx * dx + dz * dz > checkR * checkR) continue;
   const px = Math.round(x + dx + WEST), py = Math.round(z + dz + NORTH);
   if (px < 0 || py < 0 || px >= surfaceWidth || py >= surfaceHeight) return false;
   if (!(surfaceFlag(px, py) & 1)) return false;
  }
  return true;
 };

 // 1. Four distinct natural Swedish winter spruce variants (shared materials + InstancedMesh)
 const specs = [
  // 0: Tall slender Nordic spruce ("gran")
  { h: 98, baseY: 10, rMax: 27, taper: 0.90, tiers: 6, tierH: 30, lobes: 7, droop: 0.19, trunkRatio: 0.36, trunkR: 3.3, lean: 0, leanRad: 0, asym: 0.8, snowExtra: 0.9, snowBiasX: 0, pineTop: '#2f6356', pineBot: '#1c4138', seed: 11 },
  // 1: Broad classic full winter spruce
  { h: 78, baseY: 9, rMax: 32, taper: 0.80, tiers: 5, tierH: 27, lobes: 8, droop: 0.17, trunkRatio: 0.34, trunkR: 3.5, lean: 0, leanRad: 0, asym: 1.1, snowExtra: 1.0, snowBiasX: 0, pineTop: '#33685a', pineBot: '#1f463c', seed: 23 },
  // 2: Compact young spruce for grove edges & accents
  { h: 52, baseY: 7, rMax: 22, taper: 0.76, tiers: 4, tierH: 21, lobes: 6, droop: 0.14, trunkRatio: 0.32, trunkR: 2.5, lean: 0, leanRad: 0, asym: 0.9, snowExtra: 0.7, snowBiasX: 0, pineTop: '#3a7060', pineBot: '#244e43', seed: 37 },
  // 3: Gently windswept mature spruce
  { h: 88, baseY: 10, rMax: 28, taper: 0.86, tiers: 6, tierH: 26, lobes: 7, droop: 0.21, trunkRatio: 0.36, trunkR: 3.2, lean: 5.5, leanRad: 0.08, asym: 1.5, snowExtra: 1.0, snowBiasX: 1.0, pineTop: '#2b5b4f', pineBot: '#193a32', seed: 53 },
 ];
 const variants = specs.map(sp => buildSpruceVariant(T, sp));

 const barkMat = new T.MeshStandardMaterial({ color: '#5c4637', roughness: 0.96 });
 const pineMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.90, side: T.DoubleSide });
 const snowMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, side: T.FrontSide });

 // Curated Swedish winter landscape grove anchors (strictly in open snow clear of roads/sidewalks/meadows).
 const groveAnchors = [
  // North open field framing the giant NE driftBank (well clear of Hemköp ring road)
  { x: 470, z: -1580, count: 4, spread: 95, scale: [0.85, 1.12] },
  { x: 680, z: -1460, count: 5, spread: 112, scale: [0.88, 1.16] },
  { x: 560, z: -960, count: 4, spread: 92, scale: [0.82, 1.08] },
  { x: 1850, z: -680, count: 4, spread: 105, scale: [0.86, 1.14] },
  // Framing isolated Julbock north of Hemköp (keep north/east of parking lot)
  { x: 310, z: -1760, count: 3, spread: 58, scale: [0.72, 0.94] },
  // West riverbank winter fringe (well west of road & river)
  { x: -840, z: -920, count: 4, spread: 85, scale: [0.82, 1.10] },
  { x: -840, z: -380, count: 3, spread: 72, scale: [0.78, 1.02] },
  { x: -840, z: 460, count: 3, spread: 68, scale: [0.78, 1.00] },
  { x: -810, z: 1220, count: 4, spread: 88, scale: [0.84, 1.10] },
  // South snowfield & southern driftBank perimeter
  { x: -160, z: 2470, count: 4, spread: 95, scale: [0.84, 1.12] },
  { x: 780, z: 2440, count: 4, spread: 92, scale: [0.82, 1.10] },
  { x: 960, z: 2760, count: 3, spread: 76, scale: [0.78, 1.02] },
  // Far-east snow edge outside Kyrka/Vårdcentralen roads (strictly off inner meadow!)
  { x: 3920, z: 860, count: 4, spread: 92, scale: [0.80, 1.06] },
  { x: 3960, z: 1220, count: 3, spread: 78, scale: [0.78, 1.02] },
  // Open snow pockets away from roads/entrances
  { x: 1620, z: 1320, count: 3, spread: 68, scale: [0.74, 0.96] },
  { x: 2240, z: 1580, count: 3, spread: 70, scale: [0.75, 0.98] },
 ];

 const placedTrees = [];
 const byVariant = [[], [], [], []];
 for (const g of groveAnchors) {
  for (let i = 0; i < g.count; i++) {
   let placed = false;
   for (let tries = 0; tries < 14 && !placed; tries++) {
    const ang = (i / g.count) * Math.PI * 2 + rand() * 1.1;
    const dist = i === 0 ? rand() * 18 : (0.44 + rand() * 0.56) * g.spread;
    const x = g.x + Math.cos(ang) * dist;
    const z = g.z + Math.sin(ang) * dist;
    const rawS = g.scale[0] + rand() * (g.scale[1] - g.scale[0]);
    const s = i === 0 ? rawS * 1.06 : rawS * (0.86 + rand() * 0.14);
    const v = i === 0 ? (rand() < 0.5 ? 0 : 3) : Math.floor(rand() * 4);
    const canopyR = Math.round(specs[v].rMax * 1.14 * s);
    const trunkR = Math.max(3, Math.round(specs[v].trunkR * s));
    if (placedTrees.some(t => Math.hypot(t.x - x, t.z - z) < 42 * Math.min(t.s, s))) continue;
    if (!isSafeSnow(x, z, canopyR, 68)) continue;
    const rec = { x, z, s, rot: rand() * Math.PI * 2, v, canopyR, trunkR };
    placedTrees.push(rec);
    byVariant[v].push(rec);
    // Register exact trunk collider matching instanced mesh position (players can walk beneath branches!)
    if (decorationColliders) decorationColliders.push({ x, z, r: trunkR });
    placed = true;
   }
  }
 }

 const dummy = new T.Object3D();
 for (let v = 0; v < 4; v++) {
  const list = byVariant[v];
  if (!list.length) continue;
  const { trunk, boughs, snow } = variants[v];
  const mT = new T.InstancedMesh(trunk, barkMat, list.length);
  const mB = new T.InstancedMesh(boughs, pineMat, list.length);
  const mS = new T.InstancedMesh(snow, snowMat, list.length);
  list.forEach((it, idx) => {
   dummy.position.set(it.x, 0, it.z);
   dummy.rotation.set(0, it.rot, 0);
   dummy.scale.setScalar(it.s);
   dummy.updateMatrix();
   mT.setMatrixAt(idx, dummy.matrix);
   mB.setMatrixAt(idx, dummy.matrix);
   mS.setMatrixAt(idx, dummy.matrix);
  });
  mT.instanceMatrix.needsUpdate = mB.instanceMatrix.needsUpdate = mS.instanceMatrix.needsUpdate = true;
  group.add(mT, mB, mS);
 }

 // 2. Subtle Contact AO grounding decals (1 draw call for buildings, 1 draw call for spruces)
 const aoRectMat = new T.MeshBasicMaterial({
  map: makeSoftContactTexture(T, true),
  transparent: true, opacity: 0.42, depthWrite: false,
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
 });
 const aoRectGeo = new T.PlaneGeometry(1, 1);
 aoRectGeo.rotateX(-Math.PI / 2);
 const simpleBldgs = buildings.filter(b => !b.outline && b.id !== 'familyhouse');
 if (simpleBldgs.length) {
  const aoB = new T.InstancedMesh(aoRectGeo, aoRectMat, simpleBldgs.length);
  simpleBldgs.forEach((b, i) => {
   dummy.position.set(b.x + b.w / 2, 0.24, b.y + b.h / 2);
   dummy.rotation.set(0, 0, 0);
   dummy.scale.set(b.w + 34, 1, b.h + 34);
   dummy.updateMatrix();
   aoB.setMatrixAt(i, dummy.matrix);
  });
  aoB.instanceMatrix.needsUpdate = true;
  group.add(aoB);
 }

 if (placedTrees.length) {
  const aoTreeMat = new T.MeshBasicMaterial({
   map: makeSoftContactTexture(T, false),
   transparent: true, opacity: 0.45, depthWrite: false,
   polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const aoTreeGeo = new T.PlaneGeometry(1, 1);
  aoTreeGeo.rotateX(-Math.PI / 2);
  const aoT = new T.InstancedMesh(aoTreeGeo, aoTreeMat, placedTrees.length);
  placedTrees.forEach((t, i) => {
   const r = 56 * t.s;
   dummy.position.set(t.x, 0.22, t.z);
   dummy.rotation.set(0, 0, 0);
   dummy.scale.set(r, 1, r);
   dummy.updateMatrix();
   aoT.setMatrixAt(i, dummy.matrix);
  });
  aoT.instanceMatrix.needsUpdate = true;
  group.add(aoT);
 }

 // 3. Restrained foundation-only snow accumulation (ground-matched cool unlit color, NO cream circular tree patches or bank bumps).
 const drifts = [
  [510 + 170, 355 - 10, 82, 10, 22],   // ICA north wall
  [100 + 155, 360 - 10, 74, 9, 20],    // Ekmans north wall
  [-440 - 10, 1210 + 150, 22, 10, 72], // Sporthall west wall
  [-110 + 125, -1580 - 9, 68, 9, 20],  // Hemköp north wall
  [1210 + 155, 245 - 10, 74, 9, 20],   // Old school north wall
  [2070 + 180, 350 - 12, 92, 10, 22],  // Commercial strip north W
  [2070 + 620, 350 - 12, 92, 10, 22],  // Commercial strip north E
  [1330 + 90, 2370 + 312, 72, 10, 22], // Permia south-west outer fence
  [3650 + 520, 110 + 80, 20, 10, 66],  // Alfta Kyrka east outer fence
 ].map(([x, z, sx, sy, sz]) => ({ x, z, sx, sy, sz, rot: 0 }));

 const driftGeo = makeSmallDriftGeometry(T);
 // Match unlit cool-white ground snow so zero warm/cream patches appear.
 const driftMat = new T.MeshBasicMaterial({ vertexColors: true });
 const driftMesh = new T.InstancedMesh(driftGeo, driftMat, drifts.length);
 drifts.forEach((d, i) => {
  dummy.position.set(d.x, 0, d.z);
  dummy.rotation.set(0, d.rot, 0);
  dummy.scale.set(d.sx, d.sy, d.sz);
  dummy.updateMatrix();
  driftMesh.setMatrixAt(i, dummy.matrix);
 });
 driftMesh.instanceMatrix.needsUpdate = true;
 group.add(driftMesh);

 return {
  group,
  spruceCount: placedTrees.length,
  driftCount: drifts.length,
  aoBuildingCount: simpleBldgs.length,
  trees: placedTrees,
 };
}
