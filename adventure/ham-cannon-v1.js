/* Juljakten i Alfta — v3.65: Julskinkekanon 3000 original 3D cartoon invention
   and illustrated blueprint texture. Sits naturally on the existing white house
   (familyhouse) roof across from Interflora without altering house geometry. */

export const FAMILY_HOUSE_LOC = {
 roofPos: { x: -221, y: 58.5, z: -125 },
 danWaitPos: { x: -333, z: -255 },
 playerSpot: { x: -295, z: -268 },
 interactDist: 105
};

/* Procedural frosted Swedish Christmas ham texture (butcher netting + frost + tiny tag). */
function makeHamTexture(T) {
 const cv = document.createElement('canvas');
 cv.width = 256; cv.height = 128;
 const q = cv.getContext('2d');
 const grad = q.createLinearGradient(0, 0, 0, 128);
 grad.addColorStop(0, '#c97b6d');
 grad.addColorStop(0.5, '#a85449');
 grad.addColorStop(1, '#7a352c');
 q.fillStyle = grad;
 q.fillRect(0, 0, 256, 128);
 // Subtle frost patches
 for (let i = 0; i < 65; i++) {
  const x = (i * 53) % 256, y = (i * 37) % 128, r = 5 + (i % 9);
  q.fillStyle = 'rgba(235, 245, 255, 0.28)';
  q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); q.fill();
 }
 // Classic butcher netting diamond grid
 q.strokeStyle = 'rgba(248, 240, 224, 0.78)';
 q.lineWidth = 2.6;
 for (let x = -128; x < 384; x += 18) {
  q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 128, 128); q.stroke();
  q.beginPath(); q.moveTo(x + 128, 0); q.lineTo(x, 128); q.stroke();
 }
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

/* Procedural wood slat texture for pallet/peel/rolling pin. */
function makeWoodTexture(T, base = '#c89b66', dark = '#966b3c') {
 const cv = document.createElement('canvas');
 cv.width = 128; cv.height = 128;
 const q = cv.getContext('2d');
 q.fillStyle = base; q.fillRect(0, 0, 128, 128);
 for (let y = 0; y < 128; y += 6) {
  q.fillStyle = y % 12 === 0 ? dark : 'rgba(255,240,210,0.22)';
  q.fillRect(0, y, 128, 1.8);
 }
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

/* Ridiculous illustrated blueprint texture for Dan's reveal. */
export function makeBlueprintTexture(T) {
 const cv = document.createElement('canvas');
 cv.width = 512; cv.height = 320;
 const q = cv.getContext('2d');
 q.fillStyle = '#184b82'; q.fillRect(0, 0, 512, 320);
 q.strokeStyle = 'rgba(195,225,255,0.22)'; q.lineWidth = 1;
 for (let x = 0; x <= 512; x += 24) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 320); q.stroke(); }
 for (let y = 0; y <= 320; y += 24) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
 q.strokeStyle = '#f2f7ff'; q.lineWidth = 4; q.strokeRect(10, 10, 492, 300);
 q.fillStyle = '#fff3b8'; q.font = 'bold 25px system-ui'; q.textAlign = 'center';
 q.fillText('JULSKINKEKANON 3000', 256, 44);
 q.fillStyle = '#d4e8ff'; q.font = 'italic 13px system-ui';
 q.fillText('Helt vetenskaplig ritning · Godkänd av Dan', 256, 66);
 // Cartoon cannon sketch
 q.strokeStyle = '#ffffff'; q.lineWidth = 3;
 q.strokeRect(105, 222, 130, 14); // pallet
 q.beginPath(); q.arc(135, 240, 20, 0, Math.PI * 2); q.stroke(); // tire
 q.beginPath(); q.arc(205, 240, 20, 0, Math.PI * 2); q.stroke(); // tire
 q.beginPath(); q.moveTo(125, 195); q.lineTo(255, 130); q.lineTo(275, 165); q.lineTo(145, 222); q.closePath(); q.stroke(); // barrel
 // Dotted ham arc toward "NABBAN!"
 q.setLineDash([7, 6]); q.strokeStyle = '#ffd978';
 q.beginPath(); q.moveTo(275, 142); q.quadraticCurveTo(360, 65, 442, 148); q.stroke();
 q.setLineDash([]);
 q.fillStyle = '#e58e7f'; q.beginPath(); q.ellipse(358, 102, 22, 13, -0.25, 0, Math.PI * 2); q.fill();
 q.strokeStyle = '#fff'; q.lineWidth = 2; q.stroke();
 q.fillStyle = '#ffd978'; q.font = 'bold 16px system-ui';
 q.fillText('NABBAN!', 445, 174);
 q.fillStyle = '#cfe5ff'; q.font = '12px system-ui'; q.textAlign = 'left';
 q.fillText('• 1 st Fryst julskinka', 295, 215);
 q.fillText('• 1 st Blomsterkruka + tejp/binda', 295, 236);
 q.fillText('• 1 st Snöskyffel-fjäder!', 295, 257);
 q.fillText('• Extra mycket julbelysning ✨', 295, 278);
 const tx = new T.CanvasTexture(cv);
 tx.colorSpace = T.SRGBColorSpace;
 return tx;
}

/* Builds the comical, oversized, richly detailed Julskinkekanon 3000 incorporating
   all 16 collectible household items from the adventure. */
export function createHamCannonModel(T) {
 const root = new T.Group();
 root.name = 'Julskinkekanon3000';

 const woodTex = makeWoodTexture(T, '#c89b66', '#946738');
 const palletTex = makeWoodTexture(T, '#b58d58', '#7d5b31');
 const hamTex = makeHamTexture(T);

 const mWood = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.82 });
 const mPallet = new T.MeshStandardMaterial({ map: palletTex, roughness: 0.90 });
 const mOak = new T.MeshStandardMaterial({ color: '#d4aa72', roughness: 0.72 });
 const mTire = new T.MeshStandardMaterial({ color: '#24292e', roughness: 0.94 });
 const mRim = new T.MeshStandardMaterial({ color: '#9aa4ab', metalness: 0.5, roughness: 0.4 });
 const mPot = new T.MeshStandardMaterial({ color: '#c4653f', roughness: 0.78 });
 const mPotDark = new T.MeshStandardMaterial({ color: '#9c4828', roughness: 0.85 });
 const mTeal = new T.MeshStandardMaterial({ color: '#2d7a78', roughness: 0.48, metalness: 0.12 });
 const mBandage = new T.MeshStandardMaterial({ color: '#ebe2cf', roughness: 0.94 });
 const mRed = new T.MeshStandardMaterial({ color: '#c43238', roughness: 0.44 });
 const mBlue = new T.MeshStandardMaterial({ color: '#2666a8', roughness: 0.46 });
 const mYellow = new T.MeshStandardMaterial({ color: '#ecc138', roughness: 0.44 });
 const mSteel = new T.MeshStandardMaterial({ color: '#c3ccd1', metalness: 0.65, roughness: 0.30 });
 const mBrass = new T.MeshStandardMaterial({ color: '#d9ae4c', metalness: 0.62, roughness: 0.32 });
 const mBox = new T.MeshStandardMaterial({ color: '#cfa97a', roughness: 0.90 });
 const mPaper = new T.MeshStandardMaterial({ color: '#faf6ee', roughness: 0.88 });
 const mWhite = new T.MeshStandardMaterial({ color: '#f3f6f8', roughness: 0.5 });
 const mDark = new T.MeshStandardMaterial({ color: '#222b33', roughness: 0.75 });
 const mWire = new T.MeshStandardMaterial({ color: '#234a31', roughness: 0.8 });
 const mHam = new T.MeshStandardMaterial({ map: hamTex, roughness: 0.48 });

 const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
 };

 // Stage 1 group: Lastpall + Möbelben + Gammalt bildäck (chassis)
 const gBase = new T.Group(); gBase.name = 'stage-base'; root.add(gBase);
 // Euro-pallet slats (Hemköp: Lastpall)
 for (let i = -3; i <= 3; i++) {
  add(gBase, new T.BoxGeometry(58, 2.8, 5.4), mPallet, 0, 12.5, i * 6.8);
 }
 for (const bx of [-22, 0, 22]) {
  for (const bz of [-18, 0, 18]) add(gBase, new T.BoxGeometry(7, 5.5, 7), mPallet, bx, 8.5, bz);
  add(gBase, new T.BoxGeometry(56, 2.2, 6), mPallet, 0, 5.0, bx === -22 ? -18 : bx === 22 ? 18 : 0);
 }
 // 4 turned oak furniture legs (Permia: Möbelben) bracing the corners
 for (const sx of [-24, 24]) for (const sz of [-18, 18]) {
  const leg = add(gBase, new T.LatheGeometry([
   new T.Vector2(0, 0), new T.Vector2(3.1, 0), new T.Vector2(2.1, 4),
   new T.Vector2(3.2, 8), new T.Vector2(2.5, 11), new T.Vector2(3.4, 13)
  ], 14), mOak, sx, -3.5, sz);
  add(gBase, new T.CylinderGeometry(2.6, 2.6, 1.5, 10), mBrass, sx, 9.8, sz);
  leg.name = 'möbelben';
 }
 // 2 oversized treaded rubber tires (Woxnadalens Bilservice: Gammalt bildäck)
 const axle = add(gBase, new T.CylinderGeometry(2.2, 2.2, 66, 12), mSteel, 0, 13, 0, 0, 0, Math.PI / 2);
 axle.name = 'axle';
 for (const side of [-1, 1]) {
  const wheel = new T.Group(); wheel.name = 'gammalt-bildäck';
  wheel.position.set(side * 31, 13, 0);
  gBase.add(wheel);
  add(wheel, new T.TorusGeometry(13.5, 4.8, 12, 24), mTire, 0, 0, 0, 0, Math.PI / 2, 0);
  add(wheel, new T.CylinderGeometry(9.5, 9.5, 4.2, 16), mRim, 0, 0, 0, 0, 0, Math.PI / 2);
  add(wheel, new T.CylinderGeometry(3.2, 3.2, 6.2, 10), mBrass, 0, 0, 0, 0, 0, Math.PI / 2);
  // Tire tread lugs
  for (let i = 0; i < 16; i++) {
   const a = i * Math.PI * 2 / 16;
   add(wheel, new T.BoxGeometry(5.6, 1.4, 2.2), mDark, 0, Math.sin(a) * 18.2, Math.cos(a) * 18.2, a, 0, 0);
  }
 }

 // Stage 2 group: Tilted cartoon cannon assembly (Blomsterkruka + Innebandyklubbor + Elastisk binda)
 const gBarrel = new T.Group(); gBarrel.name = 'stage-barrel';
 gBarrel.position.set(0, 22, 0);
 gBarrel.rotation.x = -0.58; // Aimed heroically skyward!
 root.add(gBarrel);

 // Main teal cartoon boiler chamber + brass bands
 add(gBarrel, new T.CylinderGeometry(16, 18.5, 44, 22), mTeal, 0, 14, 0);
 add(gBarrel, new T.SphereGeometry(18.5, 18, 12), mRed, 0, -7, 0);
 add(gBarrel, new T.TorusGeometry(17.5, 1.6, 8, 24), mBrass, 0, 2, 0, Math.PI / 2, 0, 0);
 add(gBarrel, new T.TorusGeometry(16.6, 1.5, 8, 24), mBrass, 0, 24, 0, Math.PI / 2, 0, 0);

 // Giant flared terracotta flowerpot muzzle (Interflora: Blomsterkruka)
 const pot = add(gBarrel, new T.CylinderGeometry(24, 15.5, 28, 22), mPot, 0, 44, 0);
 pot.name = 'blomsterkruka';
 add(gBarrel, new T.TorusGeometry(24.2, 3.2, 10, 24), mPotDark, 0, 56, 0, Math.PI / 2, 0, 0);
 add(gBarrel, new T.CylinderGeometry(21.5, 14.5, 6, 18), mDark, 0, 54, 0);

 // Criss-crossing floorball sticks bracing the barrel (Alfta Sporthall: Innebandyklubba)
 for (const side of [-1, 1]) {
  const st = new T.Group(); st.name = 'innebandyklubba';
  st.position.set(side * 19, 18, 4);
  st.rotation.set(0.15, 0, side * -0.18);
  gBarrel.add(st);
  add(st, new T.CylinderGeometry(1.15, 1.25, 58, 10), mBlue, 0, 0, 0);
  add(st, new T.CylinderGeometry(1.22, 1.22, 18, 10), mWhite, 0, -16, 0);
  // Curved blade at bottom
  add(st, new T.BoxGeometry(2.0, 9.5, 13.5), mBlue, side * 1.5, -31, -5, 0.25, 0, side * 0.25);
 }

 // Elastic bandage wraps around the joint (Apoteket: Elastisk binda)
 for (let i = 0; i < 4; i++) {
  const wrap = add(gBarrel, new T.TorusGeometry(17.2 + (i % 2) * 0.35, 1.85, 8, 24), mBandage, 0, 29 + i * 2.8, 0, Math.PI / 2 + (i % 2 ? 0.09 : -0.07), 0, 0);
  wrap.name = 'elastisk-binda';
 }
 add(gBarrel, new T.BoxGeometry(5.5, 2.2, 1.2), mSteel, 0, 33, 18.8); // bandage metal clip

 // Giant red snow shovel rear catapult spring lever (Ekmans: Snöskyffel)
 const shovel = new T.Group(); shovel.name = 'snöskyffel';
 shovel.position.set(0, -2, -21);
 shovel.rotation.set(-0.55, Math.PI, 0);
 gBarrel.add(shovel);
 add(shovel, new T.BoxGeometry(18, 18, 2.6), mRed, 0, 28, 0, 0.25, 0, 0);
 add(shovel, new T.BoxGeometry(18.5, 2.0, 3.0), mSteel, 0, 36.8, 2.2);
 add(shovel, new T.CylinderGeometry(1.4, 1.4, 34, 8), mWood, 0, 8, 0);
 add(shovel, new T.TorusGeometry(3.8, 1.1, 8, 16), mDark, 0, -10, 0);

 // Stage 3 group: Household tool & prop attachments
 const gProps = new T.Group(); gProps.name = 'stage-props'; root.add(gProps);

 // Wooden pizza peel aiming rudder fin (Alfta Pizzeria: Pizzaspade)
 const peel = new T.Group(); peel.name = 'pizzaspade';
 peel.position.set(-22, 34, -12);
 peel.rotation.set(0, -0.35, 0.22);
 gProps.add(peel);
 add(peel, new T.BoxGeometry(2.6, 26, 22), mWood, 0, 0, 0);
 add(peel, new T.CylinderGeometry(1.5, 1.5, 20, 8), mWood, 0, -20, 0);

 // Stacked kraft pizza boxes counterweight (Napoli: Pizzakartonger)
 const boxes = new T.Group(); boxes.name = 'pizzakartonger';
 boxes.position.set(16, 15.5, -13);
 gProps.add(boxes);
 for (let i = 0; i < 4; i++) {
  add(boxes, new T.BoxGeometry(18, 2.8, 18), mBox, (i % 2) * 0.8, i * 3.0, (i % 2 ? -0.6 : 0.6), 0, i * 0.14, 0);
 }

 // Red steel toolbox (OKQ8: Verktygslåda)
 const tbox = new T.Group(); tbox.name = 'verktygslåda';
 tbox.position.set(-18, 18, 12);
 tbox.rotation.y = 0.28;
 gProps.add(tbox);
 add(tbox, new T.BoxGeometry(17, 10, 10), mRed, 0, 0, 0);
 add(tbox, new T.BoxGeometry(17.4, 2.6, 10.4), mRed, 0, 5.2, 0);
 add(tbox, new T.BoxGeometry(3.0, 3.2, 1.0), mSteel, 0, 1.6, 5.2);
 add(tbox, new T.TorusGeometry(2.6, 0.7, 6, 12, Math.PI), mSteel, 0, 6.4, 0);

 // Rolling pin crank axle (Linbageriet: Kavel)
 const pin = new T.Group(); pin.name = 'kavel';
 pin.position.set(25, 28, 6);
 pin.rotation.z = Math.PI / 2;
 gProps.add(pin);
 add(pin, new T.CylinderGeometry(3.2, 3.2, 15, 14), mWood, 0, 0, 0);
 add(pin, new T.CylinderGeometry(1.4, 1.4, 27, 10), mOak, 0, 0, 0);

 // Grill tongs launcher clamp on barrel side (Grillhuset: Grilltång)
 const tongs = new T.Group(); tongs.name = 'grilltång';
 tongs.position.set(17, 41, 14);
 tongs.rotation.set(-0.6, 0.2, 0.3);
 gProps.add(tongs);
 add(tongs, new T.BoxGeometry(1.8, 22, 1.2), mSteel, -1.8, 0, 0, 0, 0, 0.14);
 add(tongs, new T.BoxGeometry(1.8, 22, 1.2), mSteel, 1.8, 0, 0, 0, 0, -0.14);
 add(tongs, new T.SphereGeometry(2.4, 8, 6), mSteel, -3.2, 11, 0);
 add(tongs, new T.SphereGeometry(2.4, 8, 6), mSteel, 3.2, 11, 0);

 // Yellow measuring tape elevation gauge (Alftaskolan: Måttband)
 const tape = new T.Group(); tape.name = 'måttband';
 tape.position.set(-22, 31, 4);
 gProps.add(tape);
 add(tape, new T.CylinderGeometry(5.5, 5.5, 3.6, 16), mYellow, 0, 0, 0, 0, 0, Math.PI / 2);
 add(tape, new T.BoxGeometry(1.8, 12, 0.5), mYellow, 0, -10, 2);

 // Sketchpad blueprint clip-board mounted on front corner (Rekonomerna: Ritblock)
 const pad = new T.Group(); pad.name = 'ritblock';
 pad.position.set(20, 21, 17);
 pad.rotation.set(-0.35, -0.45, 0);
 gProps.add(pad);
 add(pad, new T.BoxGeometry(12, 15, 1.2), mBlue, 0, 0, 0);
 add(pad, new T.BoxGeometry(10.8, 13.8, 0.7), mPaper, 0, 0, 0.65);

 // Stage 4 group: HERO PROP — Fryst julskinka! (ICA Alftahallen)
 const gHam = new T.Group(); gHam.name = 'fryst-julskinka';
 gHam.position.set(0, 56, 0);
 gBarrel.add(gHam);
 const hamBody = add(gHam, new T.SphereGeometry(1, 22, 16), mHam, 0, 0, 0);
 hamBody.scale.set(14.5, 18.5, 14.0);
 // Twisted netting knots + festive red/gold paper tag
 add(gHam, new T.SphereGeometry(2.6, 10, 8), mWhite, 0, 18.8, 0);
 add(gHam, new T.BoxGeometry(6.5, 4.2, 0.8), mRed, 10, 8, 9, 0, 0.6, -0.2);
 add(gHam, new T.BoxGeometry(5.2, 2.8, 0.9), mYellow, 10, 8, 9.1, 0, 0.6, -0.2);

 // Stage 5 group: Festive fairy lights (Bobo & Gnuttarna: Julbelysning)
 const gLights = new T.Group(); gLights.name = 'julbelysning';
 root.add(gLights);
 const bulbs = [];
 const bulbColors = ['#ffd875', '#ff6454', '#72f0a0', '#fff4c9'];
 for (let i = 0; i < 20; i++) {
  const a = i * Math.PI * 2 / 20;
  const r = 24 + (i % 2) * 3;
  const y = 34 + Math.sin(a * 2.5) * 14 + (i / 20) * 18;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r * 0.85;
  const bMat = new T.MeshStandardMaterial({
   color: bulbColors[i % bulbColors.length],
   emissive: bulbColors[i % bulbColors.length],
   emissiveIntensity: 0,
   roughness: 0.25
  });
  const bm = add(gLights, new T.SphereGeometry(2.3, 10, 8), bMat, x, y, z);
  bulbs.push(bMat);
  if (i % 2 === 0) add(gLights, new T.SphereGeometry(0.9, 6, 4), mWire, x, y + 2.2, z);
 }
 // Warm glow point light (starts off, illuminates on completion!)
 const glowLight = new T.PointLight(0xffd47a, 0, 180, 2);
 glowLight.position.set(0, 62, 18);
 gLights.add(glowLight);

 let lightsAlpha = 0;
 function setLightsOn(a) {
  lightsAlpha = Math.max(0, Math.min(1, a));
  glowLight.intensity = lightsAlpha * 2.2;
  for (let i = 0; i < bulbs.length; i++) {
   const lit = Math.max(0, Math.min(1, lightsAlpha * 1.4 - (i / bulbs.length) * 0.4));
   bulbs[i].emissiveIntensity = lit * 1.9;
  }
 }

 function setBuildProgress(p) {
  const v = Math.max(0, Math.min(1, p));
  const pop = (grp, a, b) => {
   const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
   grp.visible = t > 0.001;
   // Elastic pop-in
   const ease = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.14 : 1;
   grp.scale.setScalar(Math.max(0.01, t * ease));
  };
  pop(gBase, 0.00, 0.24);
  pop(gBarrel, 0.20, 0.48);
  pop(gProps, 0.44, 0.72);
  pop(gHam, 0.70, 0.86);
  gLights.visible = v >= 0.82;
  setLightsOn(v >= 0.82 ? (v - 0.82) / 0.18 : 0);
 }

 function update(now) {
  const t = now * 0.001;
  if (gHam.visible) {
   gHam.position.y = 56 + Math.sin(t * 2.6) * 1.1;
   gHam.rotation.y = Math.sin(t * 0.9) * 0.18;
  }
  if (lightsAlpha > 0.05) {
   for (let i = 0; i < bulbs.length; i++) {
    bulbs[i].emissiveIntensity = lightsAlpha * (1.4 + 0.55 * Math.sin(t * 4.5 + i * 1.3));
   }
  }
 }

 setBuildProgress(1);
 return {
  root,
  parts: { gBase, gBarrel, gProps, gHam, gLights },
  setBuildProgress,
  setLightsOn,
  update
 };
}
