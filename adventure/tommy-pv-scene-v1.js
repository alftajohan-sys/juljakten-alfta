/* Juljakten i Alfta — v4.10: Stånk-Tommy & Broken-Down Volvo PV
   Environmental storytelling vignette on the northbound bend toward Hemköp:
   - Weathered vintage Volvo PV444/PV544 slightly crooked in deep snow (humorous, no fire/smoke)
   - Continuous curved skid marks & blue-grey snow tracks terminating exactly beneath the PV tires
   - Recovered approved Stånk-Tommy model from Woxnadalens Bilservice (zero redesign)
   - Exact Swedish dialogue before & after Dan's rescue; pointing gesture aimed dynamically at DAN_LOC */

export const TOMMY_PV_LOC = Object.freeze({
 pv: Object.freeze({ x: 392, z: -875, yaw: Math.PI - 0.30, halfW: 26, halfL: 49 }),
 tommy: Object.freeze({ x: 318, z: -855, r: 14, interactRadius: 72 })
});

/* Natural, winding cross-country ski trail from the Stånk-Tommy PV incident toward DAN_LOC.
   First segment swerves irregularly past the PV; middle winds cleanly between Hemköp road,
   winter-polish spruces, driftBanks[0], and snowBoundary; final point binds to DAN_LOC. */
export const SKI_TRACK_CURVE_PTS = Object.freeze([
 Object.freeze([314, -895]),
 Object.freeze([288, -932]),
 Object.freeze([358, -966]),
 Object.freeze([432, -996]),
 Object.freeze([464, -1042]),
 Object.freeze([460, -1128]),
 Object.freeze([408, -1255]),
 Object.freeze([374, -1410]),
 Object.freeze([355, -1555]),
 Object.freeze([408, -1692]),
 Object.freeze([508, -1815]),
 Object.freeze([680, -1885]),
 Object.freeze([940, -1935]),
 Object.freeze([1240, -1910]),
 Object.freeze([1560, -1940]),
 Object.freeze([1860, -1915]),
 Object.freeze([2095, -1980]),
 Object.freeze([2275, -2100]),
 Object.freeze([2395, -2245]),
 Object.freeze([2462, -2355])
]);

export function getSkiTrackControlPoints(danLoc = { skisX: 2495, skisZ: -2415 }) {
 const endX = (danLoc?.skisX ?? 2495) - 4;
 const endZ = (danLoc?.skisZ ?? -2415) + 8;
 return [...SKI_TRACK_CURVE_PTS.map(([x, z]) => [x, z]), [endX, endZ]];
}

export const TOMMY_DIALOGUE_BEFORE = Object.freeze([
 'Va ute o testa PV:n ja, men fick ju sladd!',
 'Nån stolle på skidor som for ditåt över, som va helt ute i vägen!',
 'Eller så kanske de va jag som va fel ute i vägen å, men aja...',
 'Kan väl gå o kolla du, så int ja blir stämd för de här? Tack du!'
]);

export const TOMMY_DIALOGUE_AFTER = Object.freeze([
 'Jaså, du hitta han? Va bra dä! Då slipper man väl undan den här gången å. Tack ska du ha!'
]);

/* Compute exact world yaw angle from Stånk-Tommy toward DAN_LOC (never hardcoded). */
export function getTommyPointYaw(danLoc) {
 const tx = TOMMY_PV_LOC.tommy.x;
 const tz = TOMMY_PV_LOC.tommy.z;
 const dx = (danLoc?.skisX ?? 2495) - tx;
 const dz = (danLoc?.skisZ ?? -2415) - tz;
 return Math.atan2(dx, dz);
}

/* Fitted ground-level collision matching the crooked PV footprint and Stånk-Tommy. */
export function isTommyPvBlocked(x, z, rx = 9, rz = 6) {
 // Tommy circle collider
 const t = TOMMY_PV_LOC.tommy;
 if (Math.abs(x - t.x) < t.r + rx && Math.abs(z - t.z) < t.r + rz && Math.hypot(x - t.x, z - t.z) < t.r + 8) {
  return true;
 }
 // PV oriented bounding box (exact yaw inverse transform)
 const pv = TOMMY_PV_LOC.pv;
 const dx = x - pv.x;
 const dz = z - pv.z;
 const c = Math.cos(-pv.yaw);
 const s = Math.sin(-pv.yaw);
 const lx = dx * c + dz * s;
 const lz = -dx * s + dz * c;
 return Math.abs(lx) < pv.halfW + rx && Math.abs(lz) < pv.halfL + rz;
}

/* ---------- Procedural Weathered Blue-Grey Paint + Subtle Organic Rust Texture ---------- */
function makeWeatheredPvTexture(T) {
 const cv = document.createElement('canvas');
 cv.width = 256;
 cv.height = 256;
 const q = cv.getContext('2d');
 q.fillStyle = '#687f8b';
 q.fillRect(0, 0, 256, 256);
 let seed = 41044;
 const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
 // Subtle sun-faded vintage paint mottling
 for (let i = 0; i < 70; i++) {
  const x = rand() * 256, y = rand() * 256, r = 12 + rand() * 34;
  const g = q.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, i % 2 ? 'rgba(138,158,166,0.18)' : 'rgba(72,89,99,0.18)');
  g.addColorStop(1, 'rgba(104,127,139,0)');
  q.fillStyle = g;
  q.beginPath();
  q.arc(x, y, r, 0, Math.PI * 2);
  q.fill();
 }
 // Soft, subtle organic weathering/rust streaks (no polka-dot ovals!)
 for (let i = 0; i < 24; i++) {
  const x = rand() * 256;
  const y = rand() * 256;
  const rx = 8 + rand() * 24;
  const ry = 2 + rand() * 6;
  const g = q.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
  g.addColorStop(0, 'rgba(136,78,46,0.34)');
  g.addColorStop(0.55, 'rgba(122,72,44,0.18)');
  g.addColorStop(1, 'rgba(122,72,44,0)');
  q.fillStyle = g;
  q.beginPath();
  q.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.6, 0, Math.PI * 2);
  q.fill();
 }
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

/* Compute world position of a local PV point (used so both tire tracks end directly beneath real PV tires). */
export function pvLocalToWorld(lx, lz) {
 const pv = TOMMY_PV_LOC.pv;
 const c = Math.cos(pv.yaw);
 const s = Math.sin(pv.yaw);
 return {
  x: pv.x + lx * c + lz * s,
  z: pv.z - lx * s + lz * c
 };
}

/* ---------- Main Scene Builder ---------- */
export function createTommyPvScene(T, scene, {
 danLoc = { skisX: 2495, skisZ: -2415 },
 quest,
 camera,
 isSuspended = () => false,
 getPlayer = () => ({ x: 0, z: 0 }),
 onDialogueChange = () => {}
} = {}) {
 const group = new T.Group();
 group.name = 'tommy-pv-scene-v1';
 scene.add(group);

 const disposables = { geos: [], mats: [], texs: [] };
 const tGeo = g => { disposables.geos.push(g); return g; };
 const tMat = m => { disposables.mats.push(m); return m; };
 const mats = {};
 const mat = (c, opts = {}) => {
  const k = c + '|' + (opts.r ?? 0.86) + '|' + (opts.m ?? 0) + '|' + (opts.ds ? 'd' : 'f');
  if (mats[k]) return mats[k];
  const m = tMat(new T.MeshStandardMaterial({
   color: c,
   roughness: opts.r ?? 0.86,
   metalness: opts.m ?? 0,
   side: opts.ds ? T.DoubleSide : T.FrontSide
  }));
  mats[k] = m;
  return m;
 };

 const pvTex = makeWeatheredPvTexture(T);
 pvTex.wrapS = T.RepeatWrapping;
 pvTex.wrapT = T.RepeatWrapping;
 pvTex.repeat.set(0.014, 0.014);
 disposables.texs.push(pvTex);
 const pvBodyMat = tMat(new T.MeshStandardMaterial({ map: pvTex, roughness: 0.72, metalness: 0.16 }));
 const pvHoodMat = tMat(new T.MeshStandardMaterial({ color: '#6b828e', roughness: 0.72, metalness: 0.18 }));
 const chromeMat = mat('#d0d8de', { r: 0.25, m: 0.78 });
 const glassMat = mat('#2a3f4d', { r: 0.16, m: 0.4 });
 const tailRedMat = mat('#a62a2a', { r: 0.32, m: 0.1 });
 const plateMat = mat('#dde0d8', { r: 0.7, m: 0.05 });
 const snowMat = mat('#e7f0f4', { r: 0.96, m: 0 });
 const rubberMat = mat('#20242a', { r: 0.94, m: 0.02 });
 const hubcapMat = mat('#bcc5cc', { r: 0.38, m: 0.5 });
 const rustMat = mat('#82472b', { r: 0.95, m: 0.05 });

 /* ========== 1. BROKEN-DOWN VINTAGE VOLVO PV444/PV544 ========== */
 const pvRoot = new T.Group();
 pvRoot.name = 'volvo-pv-444';
 pvRoot.position.set(TOMMY_PV_LOC.pv.x, -1.2, TOMMY_PV_LOC.pv.z);
 pvRoot.rotation.set(-0.025, TOMMY_PV_LOC.pv.yaw, 0.052);
 group.add(pvRoot);

 // Soft contact shadow beneath PV
 const pvShadow = new T.Mesh(
  tGeo(new T.CircleGeometry(1, 24)),
  tMat(new T.MeshBasicMaterial({ color: '#42525c', transparent: true, opacity: 0.20, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
 );
 pvShadow.rotation.x = -Math.PI / 2;
 pvShadow.position.set(0, 1.5, 0);
 pvShadow.scale.set(30, 54, 1);
 pvRoot.add(pvShadow);

 // Iconic PV444/PV544 rounded fastback body extruded along X (local +Z = front nose!)
 const profile = new T.Shape();
 profile.moveTo(-45, 10);
 profile.lineTo(45, 10);
 profile.quadraticCurveTo(47, 17, 44, 24); // rounded front nose
 profile.lineTo(24, 27); // long sloped hood
 profile.quadraticCurveTo(18, 28, 12, 41); // classic raked windshield
 profile.bezierCurveTo(4, 47, -14, 47, -28, 39); // iconic rounded PV roof hump!
 profile.bezierCurveTo(-36, 33, -42, 26, -45, 21); // fastback slope to trunk
 profile.quadraticCurveTo(-47, 15, -45, 10);
 const bodyGeo = tGeo(new T.ExtrudeGeometry(profile, { depth: 36, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.8, bevelSegments: 3 }));
 // Map Extrude X -> +Z (front) and Extrude Z -> centered X
 bodyGeo.rotateY(-Math.PI / 2);
 bodyGeo.translate(18, 0, 0);
 const bodyMesh = new T.Mesh(bodyGeo, pvBodyMat);
 pvRoot.add(bodyMesh);

 // Classic bulbous rounded front & rear fenders wrapping over tires
 const fenderGeo = tGeo(new T.CylinderGeometry(11.5, 11.5, 8.5, 16, 1, false, 0, Math.PI));
 fenderGeo.rotateZ(Math.PI / 2);
 fenderGeo.rotateX(-Math.PI / 2);
 for (const sx of [-18.5, 18.5]) {
  for (const sz of [27, -27]) {
   const f = new T.Mesh(fenderGeo, pvBodyMat);
   f.position.set(sx, 11.5, sz);
   pvRoot.add(f);
  }
  // Rust touch on rocker panels (outside bevel thickness ±20.2)
  const rustStrip = new T.Mesh(tGeo(new T.BoxGeometry(1.4, 4.2, 34)), rustMat);
  rustStrip.position.set(sx + (sx > 0 ? 2.1 : -2.1), 11.4, 0);
  pvRoot.add(rustStrip);
 }

 // Split vintage windshield, side windows & rear window (positioned outside ExtrudeGeometry bevel!)
 const ws = new T.Mesh(tGeo(new T.BoxGeometry(31, 10.5, 1.5)), glassMat);
 ws.position.set(0, 35.4, 17.6);
 ws.rotation.x = -0.56;
 pvRoot.add(ws);
 // Center windshield divider strip (classic PV444 detail!)
 const wsDiv = new T.Mesh(tGeo(new T.BoxGeometry(1.4, 11.2, 2.0)), chromeMat);
 wsDiv.position.set(0, 35.5, 17.8);
 wsDiv.rotation.x = -0.56;
 pvRoot.add(wsDiv);
 for (const sx of [-20.7, 20.7]) {
  const sw1 = new T.Mesh(tGeo(new T.BoxGeometry(1.2, 9.2, 16)), glassMat);
  sw1.position.set(sx, 34.4, 2);
  pvRoot.add(sw1);
  const sw2 = new T.Mesh(tGeo(new T.BoxGeometry(1.2, 8.6, 12)), glassMat);
  sw2.position.set(sx, 33.6, -15);
  pvRoot.add(sw2);
  // Classic Volvo PV chrome beltline trim strip + door handle
  const belt = new T.Mesh(tGeo(new T.BoxGeometry(0.9, 1.15, 74)), chromeMat);
  belt.position.set(sx + (sx > 0 ? 0.3 : -0.3), 25.5, 0);
  pvRoot.add(belt);
  const handle = new T.Mesh(tGeo(new T.BoxGeometry(1.3, 1.15, 3.8)), chromeMat);
  handle.position.set(sx + (sx > 0 ? 0.6 : -0.6), 27.0, -4.5);
  pvRoot.add(handle);
 }

 // Classic PV444/544 rear details cleanly outside the beveled fastback shell (z=-46.8 rear, sloping up to roof)
 const rearFrame = new T.Mesh(tGeo(new T.BoxGeometry(27, 11.0, 1.0)), chromeMat);
 rearFrame.position.set(0, 34.0, -37.2);
 rearFrame.rotation.x = 0.78;
 pvRoot.add(rearFrame);
 const rearGlass = new T.Mesh(tGeo(new T.BoxGeometry(24.6, 9.0, 1.3)), glassMat);
 rearGlass.position.set(0, 34.2, -37.5);
 rearGlass.rotation.x = 0.78;
 pvRoot.add(rearGlass);
 // Iconic split rear divider on PV444
 const rearDiv = new T.Mesh(tGeo(new T.BoxGeometry(1.3, 9.8, 1.7)), chromeMat);
 rearDiv.position.set(0, 34.3, -37.7);
 rearDiv.rotation.x = 0.78;
 pvRoot.add(rearDiv);
 // Rear trunk handle & subtle weathered rust spots on rear deck
 const trunkHandle = new T.Mesh(tGeo(new T.BoxGeometry(7.2, 1.5, 1.8)), chromeMat);
 trunkHandle.position.set(0, 22.8, -46.8);
 pvRoot.add(trunkHandle);
 const rearRust = new T.Mesh(tGeo(new T.BoxGeometry(8.5, 2.8, 0.9)), rustMat);
 rearRust.position.set(-10.8, 14.5, -47.0);
 pvRoot.add(rearRust);
 const rearRust2 = new T.Mesh(tGeo(new T.BoxGeometry(6.0, 2.4, 0.9)), rustMat);
 rearRust2.position.set(12.2, 13.8, -47.0);
 pvRoot.add(rearRust2);
 // Classic vintage Swedish license plate (subtle off-white plate with dark border)
 const rearPlateFrame = new T.Mesh(tGeo(new T.BoxGeometry(13.2, 4.8, 0.8)), mat('#353a40'));
 rearPlateFrame.position.set(0, 17.6, -47.1);
 pvRoot.add(rearPlateFrame);
 const rearPlate = new T.Mesh(tGeo(new T.BoxGeometry(11.8, 3.8, 1.0)), plateMat);
 rearPlate.position.set(0, 17.6, -47.3);
 pvRoot.add(rearPlate);
 // Vintage oval chrome-rimmed red taillights on both rear fenders
 const tlRimGeo = tGeo(new T.CylinderGeometry(3.2, 3.2, 1.6, 14));
 tlRimGeo.rotateX(Math.PI / 2);
 const tlLensGeo = tGeo(new T.CylinderGeometry(2.4, 2.4, 1.9, 14));
 tlLensGeo.rotateX(Math.PI / 2);
 for (const sx of [-15.8, 15.8]) {
  const rim = new T.Mesh(tlRimGeo, chromeMat);
  rim.position.set(sx, 19.2, -46.5);
  rim.scale.set(0.86, 1.32, 1);
  pvRoot.add(rim);
  const lens = new T.Mesh(tlLensGeo, tailRedMat);
  lens.position.set(sx, 19.2, -46.9);
  lens.scale.set(0.86, 1.32, 1);
  pvRoot.add(lens);
 }
 // Subtle faded hood centerline chrome rib (classic Volvo PV!)
 const hoodRib = new T.Mesh(tGeo(new T.BoxGeometry(1.1, 1.0, 22)), chromeMat);
 hoodRib.position.set(0, 28.0, 34);
 hoodRib.rotation.x = 0.14;
 pvRoot.add(hoodRib);

 // Iconic rounded vertical PV chrome grille + diagonal Volvo slash
 const grille = new T.Mesh(tGeo(new T.CylinderGeometry(8.2, 8.2, 2.6, 16)), chromeMat);
 grille.rotation.x = Math.PI / 2;
 grille.scale.set(1.05, 1, 1.25);
 grille.position.set(0, 17.5, 46.2);
 pvRoot.add(grille);
 for (let gx = -5.5; gx <= 5.5; gx += 2.75) {
  const slat = new T.Mesh(tGeo(new T.BoxGeometry(0.9, 14.5, 1.4)), mat('#353a40'));
  slat.position.set(gx, 17.5, 47.4);
  pvRoot.add(slat);
 }
 const slash = new T.Mesh(tGeo(new T.BoxGeometry(0.85, 15.5, 1.5)), chromeMat);
 slash.position.set(0, 17.5, 47.6);
 slash.rotation.z = -0.45;
 pvRoot.add(slash);

 // Classic round chrome-bezeled headlights (subtle off-white glass, no blinding glow)
 const bezelGeo = tGeo(new T.CylinderGeometry(4.4, 4.4, 2.4, 16));
 bezelGeo.rotateX(Math.PI / 2);
 const lensGeo = tGeo(new T.CylinderGeometry(3.5, 3.5, 1.2, 16));
 lensGeo.rotateX(Math.PI / 2);
 for (const sx of [-16.2, 16.2]) {
  const bz = new T.Mesh(bezelGeo, chromeMat);
  bz.position.set(sx, 18.8, 42.2);
  pvRoot.add(bz);
  const ln = new T.Mesh(lensGeo, mat('#ebe3c8', { r: 0.25 }));
  ln.position.set(sx, 18.8, 43.2);
  pvRoot.add(ln);
 }

 // Old-fashioned chrome wrap-around bumpers + upright bumper guards
 for (const sz of [48.2, -47.2]) {
  const bmp = new T.Mesh(tGeo(new T.BoxGeometry(43, 3.6, 3.2)), chromeMat);
  bmp.position.set(0, 10.6, sz);
  pvRoot.add(bmp);
  for (const gx of [-11, 11]) {
   const bg = new T.Mesh(tGeo(new T.BoxGeometry(2.4, 6.2, 2.6)), chromeMat);
   bg.position.set(gx, 11.4, sz + (sz > 0 ? 0.9 : -0.9));
   pvRoot.add(bg);
  }
 }

 // 4 circular tires with classic vintage silver hubcaps (bottom rests in snowdrift)
 const pTireGeo = tGeo(new T.CylinderGeometry(7.8, 7.8, 5.2, 18));
 pTireGeo.rotateZ(Math.PI / 2);
 const pCapGeo = tGeo(new T.CylinderGeometry(4.4, 4.4, 0.8, 16));
 pCapGeo.rotateZ(Math.PI / 2);
 const wheelLocalXZ = [[-20.5, 27], [20.5, 27], [-20.5, -27], [20.5, -27]];
 for (const [wx, wz] of wheelLocalXZ) {
  const tire = new T.Mesh(pTireGeo, rubberMat);
  tire.position.set(wx, 7.8, wz);
  pvRoot.add(tire);
  const cap = new T.Mesh(pCapGeo, hubcapMat);
  cap.position.set(wx + (wx > 0 ? 2.6 : -2.6), 7.8, wz);
  pvRoot.add(cap);
  // Subtle plowed snow drift tucked close to lower tire
  const drift = new T.Mesh(tGeo(new T.SphereGeometry(1, 10, 8)), snowMat);
  drift.position.set(wx + (wx > 0 ? 1.8 : -1.8), 2.1, wz + 1.5);
  drift.scale.set(7.8, 3.2, 10.2);
  pvRoot.add(drift);
 }

 // Soft snow accumulation across rounded roof & front snowdrift bank (clears beveled roof peak cleanly!)
 const roofSnow = new T.Mesh(tGeo(new T.SphereGeometry(1, 14, 10)), snowMat);
 roofSnow.position.set(0, 45.8, -7.5);
 roofSnow.scale.set(15.2, 2.4, 17.8);
 pvRoot.add(roofSnow);
 const frontSnow = new T.Mesh(tGeo(new T.SphereGeometry(1, 12, 8)), snowMat);
 frontSnow.position.set(2, 4.2, 47.4);
 frontSnow.scale.set(20, 4.6, 9.5);
 pvRoot.add(frontSnow);
 const rearSnow = new T.Mesh(tGeo(new T.SphereGeometry(1, 10, 8)), snowMat);
 rearSnow.position.set(0, 2.4, -45.8);
 rearSnow.scale.set(20, 2.6, 7.6);
 pvRoot.add(rearSnow);

 /* ========== 2. CONTINUOUS SKID MARKS & SNOW TRACKS ========== */
 // Compute exact world positions of the PV's two rear tires so both tracks end directly underneath them!
 const rearLeft = pvLocalToWorld(-20.5, -27);
 const rearRight = pvLocalToWorld(20.5, -27);
 // Ensure left track goes to the western tire & right track goes to the eastern tire
 const westTire = rearLeft.x < rearRight.x ? rearLeft : rearRight;
 const eastTire = rearLeft.x < rearRight.x ? rearRight : rearLeft;

 // Faithful curve from Johan's brown markings: start smoothly along the northbound asphalt lane, fishtail wide east across the curb, end under PV rear tires
 const trackCurves = [
  new T.CatmullRomCurve3([
   new T.Vector3(244, 0.32, -622),
   new T.Vector3(247, 0.32, -658),
   new T.Vector3(268, 0.32, -690),
   new T.Vector3(334, 0.32, -714),
   new T.Vector3(368, 0.32, -764),
   new T.Vector3(359, 0.32, -808),
   new T.Vector3(westTire.x, 0.32, westTire.z)
  ]),
  new T.CatmullRomCurve3([
   new T.Vector3(264, 0.32, -610),
   new T.Vector3(268, 0.32, -642),
   new T.Vector3(294, 0.32, -666),
   new T.Vector3(382, 0.32, -692),
   new T.Vector3(418, 0.32, -748),
   new T.Vector3(406, 0.32, -798),
   new T.Vector3(eastTire.x, 0.32, eastTire.z)
  ])
 ];

 function addTrackRibbon(curve, width, segments = 56) {
  const pos = [];
  const col = [];
  const idx = [];
  const ridgePos = [];
  const ridgeCol = [];
  const ridgeIdx = [];
  const asphaltCol = new T.Color('#2d3338');
  const snowRutCol = new T.Color('#8ea3b2');
  const snowGroundCol = new T.Color('#e6eef2');
  const snowEdgeCol = new T.Color('#d2dee6');
  const cTmp = new T.Color();

  for (let i = 0; i <= segments; i++) {
   const u = i / segments;
   const pt = curve.getPoint(u);
   const tan = curve.getTangent(u);
   const nx = -tan.z;
   const nz = tan.x;
   const nl = Math.hypot(nx, nz) || 1;
   const ux = nx / nl;
   const uz = nz / nl;
   const ox = ux * (width * 0.5);
   const oz = uz * (width * 0.5);

   pos.push(pt.x - ox, 0.34, pt.z - oz);
   pos.push(pt.x + ox, 0.34, pt.z + oz);

   // Fade in softly on the asphalt bend (u: 0 -> 0.14), transition from dark rubber skid mark
   // to compressed blue-grey snow rut past the curb (u: 0.20 -> 0.38)
   const fadeIn = Math.min(1, u / 0.14);
   const snowBlend = Math.max(0, Math.min(1, (u - 0.18) / 0.18));
   const baseAsphalt = cTmp.copy(new T.Color('#475259')).lerp(asphaltCol, fadeIn);
   baseAsphalt.lerp(snowRutCol, snowBlend);
   col.push(baseAsphalt.r, baseAsphalt.g, baseAsphalt.b, baseAsphalt.r, baseAsphalt.g, baseAsphalt.b);

   if (i < segments) {
    const k = i * 2;
    idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
   }

   // Continuous subtle feathered snow ridges flanking the snow rut (starts cleanly off the asphalt & curb!)
   const ridgeOffInner = width * 0.5;
   const ridgeOffOuter = width * 1.15;
   const env = u < 0.44 ? 0 : Math.min(1, (u - 0.44) / 0.12) * Math.min(1, (1 - u) / 0.08 + 0.35);
   const h = 0.28 + env * 1.05;
   for (const side of [-1, 1]) {
    ridgePos.push(
     pt.x + side * ux * ridgeOffInner, 0.28, pt.z + side * uz * ridgeOffInner,
     pt.x + side * ux * (ridgeOffInner + 2.1), h, pt.z + side * uz * (ridgeOffInner + 2.1),
     pt.x + side * ux * ridgeOffOuter, 0.22, pt.z + side * uz * ridgeOffOuter
    );
    const rc = env > 0.01 ? snowEdgeCol : snowGroundCol;
    ridgeCol.push(
     rc.r, rc.g, rc.b,
     snowGroundCol.r, snowGroundCol.g, snowGroundCol.b,
     snowGroundCol.r, snowGroundCol.g, snowGroundCol.b
    );
   }
   if (i > 0 && u >= 0.44) {
    const stride = 6;
    const base = i * stride;
    const prev = (i - 1) * stride;
    for (const sOff of [0, 3]) {
     const p0 = prev + sOff, c0 = base + sOff;
     ridgeIdx.push(p0, c0, p0 + 1, p0 + 1, c0, c0 + 1);
     ridgeIdx.push(p0 + 1, c0 + 1, p0 + 2, p0 + 2, c0 + 1, c0 + 2);
    }
   }
  }

  const g = tGeo(new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const m = tMat(new T.MeshBasicMaterial({
   vertexColors: true,
   transparent: true,
   opacity: 0.64,
   depthWrite: false,
   side: T.DoubleSide,
   polygonOffset: true,
   polygonOffsetFactor: -2,
   polygonOffsetUnits: -2
  }));
  group.add(new T.Mesh(g, m));

  const rg = tGeo(new T.BufferGeometry());
  rg.setAttribute('position', new T.Float32BufferAttribute(ridgePos, 3));
  rg.setAttribute('color', new T.Float32BufferAttribute(ridgeCol, 3));
  rg.setIndex(ridgeIdx);
  rg.computeVertexNormals();
  const rm = tMat(new T.MeshStandardMaterial({
   vertexColors: true,
   roughness: 0.96,
   metalness: 0,
   transparent: true,
   opacity: 0.72,
   depthWrite: false,
   side: T.DoubleSide,
   polygonOffset: true,
   polygonOffsetFactor: -1,
   polygonOffsetUnits: -1
  }));
  group.add(new T.Mesh(rg, rm));
 }
 addTrackRibbon(trackCurves[0], 7.4);
 addTrackRibbon(trackCurves[1], 7.4);

 /* ========== 2B. SUBTLE CROSS-COUNTRY SKI TRACKS -> DAN'S SNOWDRIFT ========== */
 {
  const skiPts = getSkiTrackControlPoints(danLoc).map(([x, z]) => new T.Vector3(x, 0.28, z));
  const skiCurve = new T.CatmullRomCurve3(skiPts, false, 'catmullrom', 0.5);
  const skiSegs = 260;
  const grooveWidth = 2.6;
  const baseHalfSep = 4.0; // ~8 units center-to-center parallel classic ski grooves
  const trackCol = new T.Color('#8da2b2');
  const swerveCol = new T.Color('#8297a8');

  // Fresh-snow drift fade windows (returns 0..1 visibility multiplier — natural, never a hard gap)
  const driftPatches = [
   { u: 0.25, w: 0.055, min: 0.10 },
   { u: 0.51, w: 0.065, min: 0.14 },
   { u: 0.74, w: 0.060, min: 0.12 }
  ];
  const snowFadeAt = u => {
   let a = 1;
   // Soft start right beside the incident
   if (u < 0.008) a *= u / 0.008;
   // Soft natural burial fade right into Dan's snowdrift
   if (u > 0.96) a *= 0.45 + 0.55 * (1 - (u - 0.96) / 0.04);
   for (const p of driftPatches) {
    const d = Math.abs(u - p.u) / p.w;
    if (d < 1) {
     const smooth = 0.5 - 0.5 * Math.cos(d * Math.PI);
     a *= p.min + (1 - p.min) * smooth;
    }
   }
   return a;
  };

  // Build one continuous static RGBA-vertex-colored ribbon per ski (2 draw calls total)
  for (const skiSide of [-1, 1]) {
   const pos = [];
   const col = [];
   const idx = [];
   const cTmp = new T.Color();

   for (let i = 0; i <= skiSegs; i++) {
    const u = i / skiSegs;
    const pt = skiCurve.getPoint(u);
    const tan = skiCurve.getTangent(u);
    const nl = Math.hypot(tan.x, tan.z) || 1;
    const ux = -tan.z / nl;
    const uz = tan.x / nl;

    // Noticeably more irregular/swerving near the Volvo PV incident (u < 0.14)
    const panic = Math.max(0, 1 - u / 0.15);
    const panic2 = panic * panic;
    const jitterLat = panic2 * (Math.sin(u * 175 + skiSide * 1.4) * 3.4 + Math.cos(u * 102) * 2.1);
    const wedgeSep = panic2 * (u < 0.06 ? 2.8 : 1.3) + Math.sin(u * 42) * 0.45 * panic;
    const gentleWobble = Math.sin(u * 85 + skiSide * 0.5) * 0.45;
    const lat = skiSide * (baseHalfSep + wedgeSep) + jitterLat + gentleWobble;
    const wHalf = (grooveWidth * (1 + panic2 * 0.40)) * 0.5;

    const cx = pt.x + ux * lat;
    const cz = pt.z + uz * lat;
    pos.push(cx - ux * wHalf, 0.28, cz - uz * wHalf);
    pos.push(cx + ux * wHalf, 0.28, cz + uz * wHalf);

    const vis = snowFadeAt(u);
    cTmp.copy(trackCol).lerp(swerveCol, panic2 * 0.75);
    const alpha = (0.58 + panic2 * 0.12) * vis;
    col.push(cTmp.r, cTmp.g, cTmp.b, alpha, cTmp.r, cTmp.g, cTmp.b, alpha);

    if (i < skiSegs) {
     const k = i * 2;
     idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
   }

   const sg = tGeo(new T.BufferGeometry());
   sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
   sg.setAttribute('color', new T.Float32BufferAttribute(col, 4));
   sg.setIndex(idx);
   const sm = tMat(new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
   }));
   const mesh = new T.Mesh(sg, sm);
   mesh.name = skiSide < 0 ? 'dan-ski-track-left' : 'dan-ski-track-right';
   group.add(mesh);
  }

  // Occasional subtle ski-pole impressions (1 shared InstancedMesh draw call)
  const poleMatrices = [];
  const poleDummy = new T.Object3D();
  let seed = 41099;
  const prand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 3; i < skiSegs - 4; i += 4) {
   const u = i / skiSegs;
   const vis = snowFadeAt(u);
   if (vis < 0.35 || prand() < 0.22) continue; // skip drifted patches & occasional glides
   const pt = skiCurve.getPoint(u);
   const tan = skiCurve.getTangent(u);
   const nl = Math.hypot(tan.x, tan.z) || 1;
   const ux = -tan.z / nl;
   const uz = tan.x / nl;
   const panic = Math.max(0, 1 - u / 0.14);
   // Double-poling / erratic pushes near the PV swerve; alternating diagonal stride in the open snow
   const sides = panic > 0.45 && prand() < 0.6 ? [-1, 1] : [i % 8 < 4 ? -1 : 1];
   for (const side of sides) {
    const out = baseHalfSep + 5.8 + prand() * 2.8 + panic * 2.6;
    const jitterAlong = (prand() - 0.5) * 4.5;
    poleDummy.position.set(
     pt.x + ux * side * out + (tan.x / nl) * jitterAlong,
     0.29,
     pt.z + uz * side * out + (tan.z / nl) * jitterAlong
    );
    poleDummy.rotation.set(-Math.PI / 2, 0, Math.atan2(tan.x, tan.z) + (prand() - 0.5) * 0.4);
    const sc = (0.85 + prand() * 0.45) * (0.65 + vis * 0.35);
    poleDummy.scale.set(sc * 1.15, sc * 1.45, 1);
    poleDummy.updateMatrix();
    poleMatrices.push(poleDummy.matrix.clone());
   }
  }
  if (poleMatrices.length) {
   const poleGeo = tGeo(new T.CircleGeometry(1.45, 8));
   const poleMat = tMat(new T.MeshBasicMaterial({
    color: '#8ea3b3',
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
   }));
   const poleInst = new T.InstancedMesh(poleGeo, poleMat, poleMatrices.length);
   poleInst.name = 'dan-ski-pole-impressions';
   for (let i = 0; i < poleMatrices.length; i++) poleInst.setMatrixAt(i, poleMatrices[i]);
   poleInst.instanceMatrix.needsUpdate = true;
   group.add(poleInst);
  }
 }

 /* ========== 3. RECOVERED APPROVED STÅNK-TOMMY (FROM WOXNADALENS BILSERVICE) ========== */
 const tommyRoot = new T.Group();
 tommyRoot.name = 'Stånk-Tommy';
 tommyRoot.position.set(TOMMY_PV_LOC.tommy.x, 0, TOMMY_PV_LOC.tommy.z);
 group.add(tommyRoot);
 const figure = new T.Group();
 tommyRoot.add(figure);

 // Soft contact shadow
 const tShadow = new T.Mesh(
  tGeo(new T.CircleGeometry(1, 24)),
  tMat(new T.MeshBasicMaterial({ color: '#303b42', transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
 );
 tShadow.rotation.x = -Math.PI / 2;
 tShadow.position.y = 0.25;
 tShadow.scale.set(13, 9, 1);
 tommyRoot.add(tShadow);

 const skin = '#e6b58f';
 const hairCol = '#49382e';
 const coatCol = '#e77b25';
 const width = 12.5;
 const shape = (parent, g, col, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(tGeo(g), mat(col));
  o.position.set(x, y, z);
  parent.add(o);
  return o;
 };
 const ball = (parent, x, y, z, a, b, d, col) => {
  const o = shape(parent, new T.SphereGeometry(1, 14, 10), col, x, y, z);
  o.scale.set(a, b, d);
  return o;
 };
 const cube = (parent, x, y, z, a, b, d, col) => shape(parent, new T.BoxGeometry(a, b, d), col, x, y, z);
 const limb = (parent, a, b, r, col) => {
  const va = new T.Vector3(...a), vb = new T.Vector3(...b), v = vb.clone().sub(va);
  const o = shape(parent, new T.CapsuleGeometry(r, Math.max(0.1, v.length() - 2 * r), 4, 10), col, ...va.clone().add(vb).multiplyScalar(0.5).toArray());
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return o;
 };
 const tailored = (parent, rings, col) => {
  const v = [], idx = [], N = 22;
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
  return shape(parent, g, col, 0, 0, 0);
 };

 // Torso & reflective Bilservice coverall bands (exact wash-v12-quest.js geometry)
 tailored(figure, [[19, 7, 4.7], [22, width * 0.94, 7.1], [29, width, 7.5], [35, width * 0.94, 5.4], [39, 5, 3.8], [40, 0.1, 0.1]], coatCol);
 tailored(figure, [[19.8, 11.3, 7.0], [22, 12, 7.25]], '#203349');
 tailored(figure, [[22, 12, 7.25], [24.3, 12.5, 7.55]], '#c5c9c4');
 tailored(figure, [[24.3, 12.5, 7.55], [26.5, 12.6, 7.65]], '#203349');
 tailored(figure, [[26.5, 12.6, 7.65], [28.5, 12.6, 7.65]], '#c5c9c4');
 cube(figure, 0, 32, 7.5, 0.8, 10, 0.5, '#203349');

 // Legs & boots
 for (const k of [-1, 1]) {
  tailored(figure, [[3, 2.5, 3, k * 4], [6, 3, 3, k * 4], [13, 3.1, 3.2, k * 4], [21, 4, 4, k * 4]], coatCol);
  ball(figure, k * 4, 2.5, 1.8, 3.4, 2.5, 4.6, '#303034');
  const shoulder = ball(figure, k * 9.3, 34.8, 0, 4.2, 2.5, 4.4, '#203349');
  shoulder.rotation.z = -k * 0.3;
  cube(figure, k * 5.7, 31, 7.1, 4.8, 3.5, 0.45, '#cf681e');
  cube(figure, k * 4, 11, 3.25, 5.6, 4, 0.65, '#203349');
 }

 // Right arm (pivoted? No, exact raised pose holding his signature steel wrench!)
 {
  const elbow = [13, 27, 2], hand = [12, 33, 8];
  limb(figure, [width - 1, 35, 0], elbow, 3.1, coatCol);
  limb(figure, elbow, hand, 2.7, coatCol);
  ball(figure, ...hand, 2.7, 3.1, 2.6, skin);
  const mid = elbow.map((v, i) => v + (hand[i] - v) * 0.46);
  const mid2 = elbow.map((v, i) => v + (hand[i] - v) * 0.76);
  limb(figure, mid, mid2, 2.85, '#c7cdce');
  const wrench = new T.Group();
  wrench.position.set(12, 33, 8);
  wrench.rotation.z = -0.22;
  figure.add(wrench);
  const outline = new T.Shape();
  outline.moveTo(-1.3, -5); outline.lineTo(-1.15, 7); outline.lineTo(-3.1, 9.5); outline.lineTo(-3.5, 13);
  outline.lineTo(-2.2, 14.4); outline.lineTo(-1.65, 11.1); outline.lineTo(1.65, 11.1); outline.lineTo(2.2, 14.4);
  outline.lineTo(3.5, 13); outline.lineTo(3.1, 9.5); outline.lineTo(1.15, 7); outline.lineTo(1.3, -5); outline.closePath();
  const steel = mat('#bac5cc', { r: 0.36, m: 0.65 });
  wrench.add(new T.Mesh(tGeo(new T.ExtrudeGeometry(outline, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.22, bevelSegments: 2, steps: 1 })), steel));
  const ring = new T.Mesh(tGeo(new T.TorusGeometry(2, 0.8, 8, 18)), steel);
  ring.position.set(0, -6, 0.4);
  wrench.add(ring);
 }

 // Left arm articulated at shoulder so Tommy can point directly toward DAN_LOC ("ditåt över"!)
 const pointArm = new T.Group();
 pointArm.position.set(-(width - 1), 35, 0);
 figure.add(pointArm);
 limb(pointArm, [0, 0, 0], [-2.5, -7, 1.5], 3.0, coatCol);
 limb(pointArm, [-2.5, -7, 1.5], [-3.2, -14, 3.2], 2.6, coatCol);
 limb(pointArm, [-2.8, -10.2, 2.3], [-3.0, -12.4, 2.8], 2.85, '#c7cdce');
 ball(pointArm, -3.2, -15.5, 3.5, 2.6, 2.8, 2.5, skin);

 // Exact head, glasses, moustache, cap with gold emblem, and wavy brown locks
 ball(figure, 0, 40, 0, 3.6, 4, 3.5, skin);
 tailored(figure, [[40, 0.2, 0.2, 0, 1], [42, 4.3, 4.1, 0, 1], [45, 6.6, 6, 0, 0.7], [49, 7.7, 6.6], [53, 7.6, 6.4], [57, 5.7, 4.9], [59, 0.1, 0.1]], skin);
 for (const k of [-1, 1]) {
  ball(figure, k * 7.4, 48, 0, 1.6, 2.6, 1.7, skin);
  ball(figure, k * 3.1, 50, 5.9, 2.16, 1.15, 0.85, '#f3e7d5');
  ball(figure, k * 3.1, 50, 6.65, 0.95, 0.78, 0.45, '#4a433a');
  const brow = ball(figure, k * 3.1, 52.3, 6, 2.3, 0.65, 0.65, hairCol);
  brow.rotation.z = k * -0.12;
  const gRim = shape(figure, new T.TorusGeometry(3.05, 0.17, 8, 20), '#a6a4a0', k * 3.15, 50, 7);
  gRim.scale.y = 0.83;
  const mPts = [new T.Vector3(k * 0.25, 46.2, 7.65), new T.Vector3(k * 1.7, 46.15, 7.5), new T.Vector3(k * 3.4, 45.65, 7.05), new T.Vector3(k * 4.8, 44.65, 6.35)];
  shape(figure, new T.TubeGeometry(new T.CatmullRomCurve3(mPts), 14, 0.53, 8, false), '#382923');
 }
 ball(figure, 0, 47.5, 6.3, 1.7, 2.3, 2.2, skin);
 ball(figure, 0, 43.8, 6.0, 2.1, 0.23, 0.35, '#82564b');
 cube(figure, 0, 50.6, 7, 1.2, 0.22, 0.25, '#a6a4a0');
 // Cap & gold emblem
 ball(figure, 0, 55, -1, 7.9, 4.8, 6.8, '#202124');
 ball(figure, 0, 54, 6.5, 7.3, 0.85, 4.8, '#202124');
 cube(figure, 0, 55, 6.8, 6, 1.4, 0.6, '#e3c04b');
 // Signature wavy brown hair beneath cap (lightweight continuous locks matching Bilservice)
 for (let i = 0; i < 16; i++) {
  const theta = 1.16 + (i / 15) * (Math.PI * 2 - 2.32);
  const phase = i * 2.39996;
  const len = 17 + 2 * Math.sin(i * 2.13);
  const pts = [];
  for (let j = 0; j <= 14; j++) {
   const t = j / 14;
   const blend = Math.min(1, t * 4);
   const wave = Math.sin(t * 14 + phase) * blend;
   const rx = 6.1 + 2.55 * Math.sin(Math.PI * t * 0.83) + 0.44 * wave;
   const rz = 5.1 + 2.0 * Math.sin(Math.PI * t * 0.85) + 0.44 * wave;
   const ang = theta + 0.09 * wave;
   pts.push(new T.Vector3(Math.sin(ang) * rx, 56.4 - t * len, -1 + Math.cos(ang) * rz));
  }
  shape(figure, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, 0.78, 6, false), ['#49382e', '#514034', '#584537', '#45352c'][i % 4]);
 }

 /* ========== 4. INTERACTION & EXACT SWEDISH DIALOGUE UI ========== */
 const ui = document.createElement('div');
 ui.id = 'julTommyUI';
 ui.innerHTML = `
  <style>
   #julTommyUI{position:fixed;inset:0;z-index:23;pointer-events:none;font:600 14px/1.35 system-ui,-apple-system,sans-serif;color:#fff8ea;user-select:none}
   #julTommyUI.tm-talking{z-index:10059}
   #julTommyUI .tm-prompt{position:fixed;left:50%;top:50%;transform:translate(-50%,-100%);pointer-events:auto;appearance:none;cursor:pointer;display:none;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:5px 10px;background:transparent;border:0;color:#fff;font:700 15px/1 system-ui,sans-serif;touch-action:manipulation;white-space:nowrap}
   #julTommyUI .tm-prompt .tm-k{display:grid;place-items:center;width:34px;height:34px;border:1.5px solid #f5f0df;border-radius:8px;background:linear-gradient(180deg,#32464f,#182931);color:#fffdf1;font:800 20px/1 system-ui,sans-serif;box-shadow:0 3px 0 #0b1820,0 4px 11px rgba(0,0,0,.35)}
   #julTommyUI .tm-prompt .tm-t{color:#fff;font-weight:750;text-shadow:0 1px 2px #14242d,1px 0 #14242d,-1px 0 #14242d,0 -1px #14242d,0 2px 6px rgba(0,0,0,.7)}
   #julTommyUI .tm-overlay{position:fixed;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(22px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:rgba(7,25,34,.38);pointer-events:auto}
   #julTommyUI .tm-overlay[hidden]{display:none!important}
   #julTommyUI .tm-card{width:min(560px,100%);padding:18px 20px 16px;border-radius:18px;background:linear-gradient(145deg,#203b43,#13262d);border:1px solid rgba(197,170,110,.65);box-shadow:0 18px 50px rgba(5,19,29,.7);color:#f9edda;user-select:text}
   #julTommyUI .tm-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
   #julTommyUI .tm-badge{color:#ffe2a0;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
   #julTommyUI .tm-right{display:flex;align-items:center;gap:8px}
   #julTommyUI .tm-step{font-size:12px;color:#cbdcd4;font-weight:700}
   #julTommyUI .tm-x{appearance:none;cursor:pointer;background:rgba(255,255,255,.08);border:1px solid rgba(255,241,209,.28);border-radius:9px;width:36px;height:36px;font-size:21px;line-height:1;color:#f9e9cf;display:grid;place-items:center;touch-action:manipulation}
   #julTommyUI .tm-quote{margin:0 0 14px;font-size:clamp(15.5px,2.1vw,19px);line-height:1.5;color:#fff7e8;font-weight:600}
   #julTommyUI .tm-actions{display:flex;gap:10px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
   #julTommyUI .tm-btn{appearance:none;cursor:pointer;min-height:42px;padding:9px 17px;border-radius:10px;font:800 13.5px/1.2 system-ui,sans-serif;touch-action:manipulation}
   #julTommyUI .tm-primary{border:1px solid #e7c889;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#26352d;box-shadow:0 3px 0 #916e3c}
   #julTommyUI .tm-secondary{border:1px solid rgba(170,191,158,.5);background:rgba(255,255,255,.08);color:#f5edda}
  </style>
  <button type="button" class="tm-prompt" aria-label="Prata med Stånk-Tommy">
   <span class="tm-k" aria-hidden="true">E</span>
   <span class="tm-t">Prata med Stånk-Tommy</span>
  </button>
  <div class="tm-overlay" role="dialog" aria-modal="true" hidden>
   <div class="tm-card">
    <div class="tm-head">
     <span class="tm-badge">Stånk-Tommy</span>
     <div class="tm-right">
      <span class="tm-step"></span>
      <button type="button" class="tm-x" aria-label="Stäng">×</button>
     </div>
    </div>
    <p class="tm-quote"></p>
    <div class="tm-actions">
     <button type="button" class="tm-btn tm-secondary tm-back" hidden>Tillbaka</button>
     <button type="button" class="tm-btn tm-primary tm-next">Nästa</button>
    </div>
   </div>
  </div>
 `;
 document.body.appendChild(ui);

 const promptBtn = ui.querySelector('.tm-prompt');
 const overlay = ui.querySelector('.tm-overlay');
 const quoteEl = ui.querySelector('.tm-quote');
 const stepEl = ui.querySelector('.tm-step');
 const backBtn = ui.querySelector('.tm-back');
 const nextBtn = ui.querySelector('.tm-next');
 const xBtn = ui.querySelector('.tm-x');

 const danYaw = getTommyPointYaw(danLoc);
 let facing = -0.5;
 let talking = false;
 let dlgIdx = 0;
 let dlgLines = TOMMY_DIALOGUE_BEFORE;
 let isNear = false;
 let idlePointBlend = 0;

 function renderDlg() {
  quoteEl.textContent = dlgLines[dlgIdx] || '';
  stepEl.textContent = dlgLines.length > 1 ? `${dlgIdx + 1} / ${dlgLines.length}` : '';
  backBtn.hidden = dlgIdx === 0;
  nextBtn.textContent = dlgIdx >= dlgLines.length - 1 ? 'Stäng' : 'Nästa';
 }

 function openDialogue() {
  if (talking || isSuspended()) return;
  dlgLines = quest?.state?.danRescued ? TOMMY_DIALOGUE_AFTER : TOMMY_DIALOGUE_BEFORE;
  dlgIdx = 0;
  talking = true;
  renderDlg();
  promptBtn.style.display = 'none';
  overlay.hidden = false;
  ui.classList.add('tm-talking');
  onDialogueChange(true);
  window.__julSfx?.play?.('ui-open');
 }

 function closeDialogue() {
  if (!talking) return;
  talking = false;
  overlay.hidden = true;
  ui.classList.remove('tm-talking');
  onDialogueChange(false);
 }

 function advance() {
  if (!talking) return;
  if (dlgIdx < dlgLines.length - 1) {
   dlgIdx++;
   renderDlg();
   window.__julSfx?.play?.('ui-tap');
  } else {
   closeDialogue();
  }
 }

 promptBtn.addEventListener('click', openDialogue);
 xBtn.addEventListener('click', closeDialogue);
 backBtn.addEventListener('click', () => {
  if (dlgIdx > 0) { dlgIdx--; renderDlg(); window.__julSfx?.play?.('ui-tap'); }
 });
 nextBtn.addEventListener('click', advance);
 overlay.addEventListener('click', e => { if (e.target === overlay) closeDialogue(); });

 const onKeyDown = e => {
  if (isSuspended()) { if (talking) closeDialogue(); return; }
  if (document.body.dataset.diplomaOpen === '1' || window.__julInCredits) return;
  const k = e.key.toLowerCase();
  if (talking) {
   if (k === 'escape') { e.preventDefault(); e.stopImmediatePropagation(); closeDialogue(); return; }
   if (k === 'enter' || k === ' ' || k === 'e') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) advance(); return; }
   return;
  }
  if (k === 'e' && !e.repeat && isNear) {
   e.preventDefault();
   e.stopImmediatePropagation();
   openDialogue();
  }
 };
 window.addEventListener('keydown', onKeyDown, true);

 const screenPt = new T.Vector3();

 function update(dt, now, ww, hh, overview = false) {
  if (isSuspended()) {
   promptBtn.style.display = 'none';
   if (talking) closeDialogue();
   return;
  }
  const pl = getPlayer();
  const dPlayer = Math.hypot(pl.x - TOMMY_PV_LOC.tommy.x, pl.z - TOMMY_PV_LOC.tommy.z);
  isNear = !overview && dPlayer < TOMMY_PV_LOC.tommy.interactRadius;

  // Synchronize pointing gesture strictly with "ditåt över" (segment 2 before rescue) or occasional subtle idle gesture
  const danRescued = !!quest?.state?.danRescued;
  const pointingLine = talking && !danRescued && dlgIdx === 1;
  const idleWaveCycle = (now * 0.001) % 8.0;
  const idleGesture = !talking && !danRescued && dPlayer < 320 && idleWaveCycle < 2.1;
  const targetPoint = pointingLine ? 1 : idleGesture ? Math.sin((idleWaveCycle / 2.1) * Math.PI) * 0.85 : 0;
  idlePointBlend += (targetPoint - idlePointBlend) * (1 - Math.exp(-dt * 7.5));

  // Turn toward Dan's REAL coordinates when pointing "ditåt över", otherwise face player when nearby/talking
  const targetYaw = pointingLine || idleGesture
   ? danYaw
   : (isNear || talking)
    ? Math.atan2(pl.x - TOMMY_PV_LOC.tommy.x, pl.z - TOMMY_PV_LOC.tommy.z)
    : -0.5;
  const diff = Math.atan2(Math.sin(targetYaw - facing), Math.cos(targetYaw - facing));
  facing += diff * (1 - Math.exp(-dt * 6.5));
  tommyRoot.rotation.y = facing;

  // Subtle idle breathing + pointing arm raised forward/out toward DAN_LOC
  figure.position.y = Math.sin(now * 0.002) * 0.35;
  pointArm.rotation.x = -idlePointBlend * 1.48;
  pointArm.rotation.z = -idlePointBlend * 0.14;

  // World-anchored "E · Prata med Stånk-Tommy" prompt
  if (isNear && !talking) {
   screenPt.set(TOMMY_PV_LOC.tommy.x, 76, TOMMY_PV_LOC.tommy.z).project(camera);
   promptBtn.style.display = 'flex';
   promptBtn.style.left = Math.max(88, Math.min(ww - 88, (screenPt.x * 0.5 + 0.5) * ww)).toFixed(1) + 'px';
   promptBtn.style.top = Math.max(62, Math.min(hh - 16, (0.5 - screenPt.y * 0.5) * hh - 6)).toFixed(1) + 'px';
  } else {
   promptBtn.style.display = 'none';
  }
 }

 const api = {
  getState: () => ({
   isNear,
   talking,
   dialogueIndex: dlgIdx,
   facingYaw: facing,
   danTargetYaw: danYaw,
   pointingBlend: idlePointBlend,
   danRescued: !!quest?.state?.danRescued,
   pv: TOMMY_PV_LOC.pv,
   tommy: TOMMY_PV_LOC.tommy
  }),
  openDialogue,
  advance,
  closeDialogue
 };
 window.__julTommyPv = api;

 function dispose() {
  closeDialogue();
  window.removeEventListener('keydown', onKeyDown, true);
  ui.remove();
  scene.remove(group);
  for (const g of disposables.geos) { try { g.dispose(); } catch {} }
  for (const m of disposables.mats) { try { m.dispose(); } catch {} }
  for (const tx of disposables.texs) { try { tx.dispose(); } catch {} }
  if (window.__julTommyPv === api) delete window.__julTommyPv;
 }

 return { update, dispose, api, group };
}
