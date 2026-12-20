/* Juljakten i Alfta — v3.69: Polished Julskinkekanon 3000 & reusable detailed Frozen Ham prop.
   - Exports `createFrozenHamProp(T)` so cannon muzzle, launch, aerial tracking & Nabban impact
     ALL share the exact same netted, frosted Swedish julskinka geometry, textures & tag.
   - Cleans up EVERY attachment: trunnion cradle supporting barrel, flush roof-seated oak legs,
     pallet-mounted props (zero floating/clipping), continuous coiled wire supporting all 20 lights.
   - Preserves south-facing (+Z) orientation and true hollow open-walled terracotta flowerpot. */

const ROOF_RX = Math.atan2(10, 116);
export function familyHouseRoofY(wx, wz) {
 const v = -70 - wz;
 return 56 + 3.1 + 0.55 - (v - 55) * Math.sin(ROOF_RX);
}

export const FAMILY_HOUSE_LOC = {
 roofPos: { x: -200, y: familyHouseRoofY(-200, -124) - 0.6, z: -124 },
 danRoofPos: { x: -256, y: familyHouseRoofY(-256, -138), z: -138 },
 playerRoofPos: { x: -222, y: familyHouseRoofY(-222, -158), z: -158 },
 danWaitPos: { x: -333, z: -255 },
 playerSpot: { x: -295, z: -268 },
 interactDist: 105,
 roofY: familyHouseRoofY
};

let sharedHamTex = null;
export function getHamTexture(T) {
 if (sharedHamTex) return sharedHamTex;
 const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
 const q = cv.getContext('2d');
 const grad = q.createLinearGradient(0, 0, 0, 128);
 grad.addColorStop(0, '#d88e7f'); grad.addColorStop(0.28, '#be6a5d');
 grad.addColorStop(0.68, '#9e4c41'); grad.addColorStop(1, '#753128');
 q.fillStyle = grad; q.fillRect(0, 0, 256, 128);
 // Organic fat/roast mottling
 for (let i = 0; i < 45; i++) {
  const x = (i * 47) % 256, y = (i * 29) % 128, r = 6 + (i % 8);
  q.fillStyle = i % 2 ? 'rgba(246, 214, 198, 0.16)' : 'rgba(110, 42, 34, 0.14)';
  q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); q.fill();
 }
 // Sparkling frost patches
 for (let i = 0; i < 75; i++) {
  const x = (i * 53 + 11) % 256, y = (i * 37 + 7) % 128, r = 4 + (i % 9);
  q.fillStyle = 'rgba(232, 246, 255, 0.34)'; q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); q.fill();
 }
 // Crisp diamond butcher netting (unmistakable Swedish julskinka!)
 q.strokeStyle = 'rgba(252, 246, 232, 0.88)'; q.lineWidth = 3.0;
 for (let x = -128; x < 384; x += 18) {
  q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 128, 128); q.stroke();
  q.beginPath(); q.moveTo(x + 128, 0); q.lineTo(x, 128); q.stroke();
 }
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.wrapT = T.ClampToEdgeWrapping;
 sharedHamTex = tx; return tx;
}

/* Shared detailed Frozen Christmas Ham (reused verbatim in cannon muzzle, launch, flight & impact!) */
export function createFrozenHamProp(T) {
 const g = new T.Group(); g.name = 'fryst-julskinka';
 const mHam = new T.MeshStandardMaterial({ map: getHamTexture(T), roughness: 0.38, metalness: 0.04 });
 const mString = new T.MeshStandardMaterial({ color: '#f6f1e4', roughness: 0.85 });
 const mTagRed = new T.MeshStandardMaterial({ color: '#c43238', roughness: 0.48 });
 const mTagGold = new T.MeshStandardMaterial({ color: '#f0c44a', roughness: 0.38, metalness: 0.28 });

 // Sculpted netted Swedish julskinka silhouette (wider flat-ish bottom, rounded domed top — NOT an egg!)
 const profile = [
  new T.Vector2(0.01, -15.5), new T.Vector2(7.5, -15.0), new T.Vector2(12.2, -12.0),
  new T.Vector2(14.0, -5.5), new T.Vector2(14.2, 2.5), new T.Vector2(12.8, 9.2),
  new T.Vector2(9.2, 13.8), new T.Vector2(3.6, 16.0), new T.Vector2(0.01, 16.4)
 ];
 const body = new T.Mesh(new T.LatheGeometry(profile, 28), mHam);
 body.name = 'julskinka-body';
 body.scale.set(1.0, 1.0, 0.90);
 g.add(body);

 // Twisted butcher-netting knots on BOTH ends + thin frost sheen collar
 const topKnot = new T.Mesh(new T.SphereGeometry(2.6, 10, 8), mString); topKnot.position.set(0, 17.0, 0); g.add(topKnot);
 const topLoop = new T.Mesh(new T.TorusGeometry(2.4, 0.45, 6, 14), mString); topLoop.position.set(0, 18.8, 0); topLoop.rotation.y = 0.4; g.add(topLoop);
 const botKnot = new T.Mesh(new T.SphereGeometry(2.2, 8, 6), mString); botKnot.position.set(0, -15.8, 0); g.add(botKnot);

 // Classic festive red & gold butcher label tag attached neatly to the front netting
 const tag = new T.Group(); tag.name = 'julskinka-tag';
 tag.position.set(8.8, 4.5, 9.6); tag.rotation.set(-0.18, 0.72, -0.15); g.add(tag);
 const card = new T.Mesh(new T.BoxGeometry(6.8, 4.6, 0.8), mTagRed); tag.add(card);
 const foil = new T.Mesh(new T.BoxGeometry(5.2, 2.8, 0.95), mTagGold); tag.add(foil);
 return g;
}

function makeWoodTexture(T, base = '#c89b66', dark = '#966b3c') {
 const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
 const q = cv.getContext('2d'); q.fillStyle = base; q.fillRect(0, 0, 128, 128);
 for (let y = 0; y < 128; y += 6) { q.fillStyle = y % 12 === 0 ? dark : 'rgba(255,240,210,0.22)'; q.fillRect(0, y, 128, 1.8); }
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx;
}

export function makeBlueprintTexture(T) {
 const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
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
 q.strokeStyle = '#ffffff'; q.lineWidth = 3;
 q.strokeRect(105, 222, 130, 14);
 q.beginPath(); q.arc(135, 240, 20, 0, Math.PI * 2); q.stroke();
 q.beginPath(); q.arc(205, 240, 20, 0, Math.PI * 2); q.stroke();
 q.beginPath(); q.moveTo(125, 195); q.lineTo(255, 130); q.lineTo(275, 165); q.lineTo(145, 222); q.closePath(); q.stroke();
 q.setLineDash([7, 6]); q.strokeStyle = '#ffd978';
 q.beginPath(); q.moveTo(275, 142); q.quadraticCurveTo(360, 65, 442, 148); q.stroke(); q.setLineDash([]);
 q.fillStyle = '#e58e7f'; q.beginPath(); q.ellipse(358, 102, 22, 13, -0.25, 0, Math.PI * 2); q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 2; q.stroke();
 q.fillStyle = '#ffd978'; q.font = 'bold 16px system-ui'; q.fillText('NABBAN (S)!', 435, 174);
 q.fillStyle = '#cfe5ff'; q.font = '12px system-ui'; q.textAlign = 'left';
 q.fillText('• 1 st Fryst julskinka', 295, 215); q.fillText('• 1 st Blomsterkruka (ihålig!)', 295, 236);
 q.fillText('• 1 st Snöskyffel-fjäder!', 295, 257); q.fillText('• Extra mycket julbelysning ✨', 295, 278);
 const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; return tx;
}

export function createHamCannonModel(T) {
 const root = new T.Group(); root.name = 'Julskinkekanon3000';
 const woodTex = makeWoodTexture(T, '#c89b66', '#946738');
 const palletTex = makeWoodTexture(T, '#b58d58', '#7d5b31');

 const mWood = new T.MeshStandardMaterial({ map: woodTex, roughness: 0.82 });
 const mPallet = new T.MeshStandardMaterial({ map: palletTex, roughness: 0.90 });
 const mOak = new T.MeshStandardMaterial({ color: '#d4aa72', roughness: 0.72 });
 const mTire = new T.MeshStandardMaterial({ color: '#24292e', roughness: 0.94 });
 const mRim = new T.MeshStandardMaterial({ color: '#9aa4ab', metalness: 0.5, roughness: 0.4 });
 const mPot = new T.MeshStandardMaterial({ color: '#c4653f', roughness: 0.78, side: T.DoubleSide });
 const mPotInner = new T.MeshStandardMaterial({ color: '#3b1d14', roughness: 0.96, side: T.BackSide });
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
 const mWire = new T.MeshStandardMaterial({ color: '#1e462d', roughness: 0.82 });

 const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
 };

 // ── Stage 1: Euro-pallet + flush oak legs (base y=0) + tires mounted cleanly outside slats + trunnion cradle ──
 const gBase = new T.Group(); gBase.name = 'stage-base'; root.add(gBase);
 // Bottom skids (y=11..13) + spacer blocks (y=13..18.5) + top slats (y=18.5..21.3)
 for (const bz of [-18, 0, 18]) add(gBase, new T.BoxGeometry(58, 2.2, 6.2), mPallet, 0, 11.2, bz);
 for (const bx of [-24, 0, 24]) for (const bz of [-18, 0, 18]) add(gBase, new T.BoxGeometry(7, 5.2, 7), mPallet, bx, 14.9, bz);
 for (let i = -3; i <= 3; i++) add(gBase, new T.BoxGeometry(58, 2.6, 5.4), mPallet, 0, 18.8, i * 6.8);

 // 4 turned oak furniture legs firmly seated into the roof (y=0..11.2) + brass collars bolted to bottom skids
 for (const sx of [-24, 24]) for (const sz of [-18, 18]) {
  const leg = add(gBase, new T.LatheGeometry([
   new T.Vector2(0, 0), new T.Vector2(3.1, 0), new T.Vector2(2.2, 3.6),
   new T.Vector2(3.3, 6.8), new T.Vector2(2.5, 9.2), new T.Vector2(3.4, 11.2)
  ], 14), mOak, sx, 0, sz);
  add(gBase, new T.CylinderGeometry(3.5, 3.5, 1.4, 12), mBrass, sx, 10.6, sz);
  leg.name = 'möbelben';
 }

 // Steel axle cleanly clearing slats & tires outside the pallet at x = ±33.5
 const axle = add(gBase, new T.CylinderGeometry(2.2, 2.2, 73, 12), mSteel, 0, 15.0, 0, 0, 0, Math.PI / 2);
 axle.name = 'axle';
 for (const side of [-1, 1]) {
  const wheel = new T.Group(); wheel.name = 'gammalt-bildäck'; wheel.position.set(side * 33.5, 15.0, 0); gBase.add(wheel);
  add(wheel, new T.TorusGeometry(12.2, 4.2, 12, 24), mTire, 0, 0, 0, 0, Math.PI / 2, 0);
  add(wheel, new T.CylinderGeometry(8.6, 8.6, 3.8, 16), mRim, 0, 0, 0, 0, 0, Math.PI / 2);
  add(wheel, new T.CylinderGeometry(3.0, 3.0, 5.6, 10), mBrass, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 14; i++) {
   const a = i * Math.PI * 2 / 14;
   add(wheel, new T.BoxGeometry(5.0, 1.3, 2.0), mDark, 0, Math.sin(a) * 16.4, Math.cos(a) * 16.4, a, 0, 0);
  }
  // Sturdy wooden/steel trunnion yoke rising directly from pallet top (y=20) to barrel pivot (y=30)
  add(gBase, new T.BoxGeometry(4.2, 13.5, 16), mOak, side * 19.5, 26.2, 0);
  add(gBase, new T.CylinderGeometry(3.2, 3.2, 5.2, 12), mBrass, side * 19.5, 31.0, 0, 0, 0, Math.PI / 2);
 }

 // ── Stage 2: Barrel pivoted cleanly inside the trunnion yokes, aimed SOUTH (+Z) toward Nabban ──
 const gBarrel = new T.Group(); gBarrel.name = 'stage-barrel';
 gBarrel.position.set(0, 31.0, 0);
 gBarrel.rotation.x = 0.62;
 root.add(gBarrel);

 // Main teal boiler chamber seated tightly between yokes + brass bands
 add(gBarrel, new T.CylinderGeometry(16, 18.0, 40, 24), mTeal, 0, 11, 0);
 add(gBarrel, new T.SphereGeometry(18.0, 18, 12), mRed, 0, -9, 0);
 add(gBarrel, new T.TorusGeometry(17.6, 1.5, 8, 24), mBrass, 0, 0, 0, Math.PI / 2, 0, 0);
 add(gBarrel, new T.TorusGeometry(16.6, 1.4, 8, 24), mBrass, 0, 21, 0, Math.PI / 2, 0, 0);

 // TRUE HOLLOW open-walled terracotta flowerpot muzzle (Interflora: Blomsterkruka)
 const potOuter = add(gBarrel, new T.CylinderGeometry(24, 16.2, 28, 26, 1, true), mPot, 0, 41, 0);
 potOuter.name = 'blomsterkruka';
 add(gBarrel, new T.CylinderGeometry(21.4, 14.2, 26, 26, 1, true), mPotInner, 0, 41.5, 0);
 add(gBarrel, new T.CircleGeometry(14.2, 22), mDark, 0, 29, 0, -Math.PI / 2, 0, 0);
 add(gBarrel, new T.TorusGeometry(23.6, 3.0, 12, 28), mPotDark, 0, 54, 0, Math.PI / 2, 0, 0);
 add(gBarrel, new T.TorusGeometry(21.6, 1.35, 8, 28), mPot, 0, 52.8, 0, Math.PI / 2, 0, 0);

 // Elastic bandage wraps tightly sealing the boiler-to-flowerpot collar (y = 26..34)
 for (let i = 0; i < 4; i++) {
  const wrap = add(gBarrel, new T.TorusGeometry(17.0 + (i % 2) * 0.25, 1.65, 8, 24), mBandage, 0, 26.5 + i * 2.5, 0, Math.PI / 2 + (i % 2 ? 0.06 : -0.05), 0, 0);
  wrap.name = 'elastisk-binda';
 }
 add(gBarrel, new T.BoxGeometry(5.2, 2.0, 1.2), mSteel, 0, 30.2, 18.2);

 // Floorball sticks strapped flush along the outer barrel sides under the bandage wrap!
 for (const side of [-1, 1]) {
  const st = new T.Group(); st.name = 'innebandyklubba';
  st.position.set(side * 19.0, 14, 0); st.rotation.set(0.06, 0, side * -0.08); gBarrel.add(st);
  add(st, new T.CylinderGeometry(1.1, 1.2, 50, 10), mBlue, 0, 0, 0);
  add(st, new T.CylinderGeometry(1.18, 1.18, 16, 10), mWhite, 0, -14, 0);
  add(st, new T.BoxGeometry(2.0, 8.8, 12.5), mBlue, side * 0.8, -26, -4.5, 0.22, 0, side * 0.16);
 }

 // Snow shovel bolted cleanly via a brass hinge bracket on the back of the boiler!
 add(gBarrel, new T.BoxGeometry(6.5, 6.5, 6.5), mBrass, 0, -4, -18.5);
 const shovel = new T.Group(); shovel.name = 'snöskyffel'; shovel.position.set(0, -4, -20.5); shovel.rotation.set(-0.52, Math.PI, 0); gBarrel.add(shovel);
 add(shovel, new T.BoxGeometry(17, 16, 2.4), mRed, 0, 26, 0, 0.22, 0, 0);
 add(shovel, new T.BoxGeometry(17.5, 1.8, 2.8), mSteel, 0, 33.8, 1.8);
 add(shovel, new T.CylinderGeometry(1.3, 1.3, 30, 8), mWood, 0, 9, 0);
 add(shovel, new T.TorusGeometry(3.4, 0.95, 8, 16), mDark, 0, -6.5, 0);

 // ── Stage 3: Props firmly mounted directly onto pallet slats or barrel brackets (ZERO floating!) ──
 const gProps = new T.Group(); gProps.name = 'stage-props'; root.add(gProps);

 // Pizzaspade rudder fin bolted cleanly to left trunnion yoke
 const peel = new T.Group(); peel.name = 'pizzaspade'; peel.position.set(-22.5, 36, -6); peel.rotation.set(0, -0.18, 0.12); gProps.add(peel);
 add(peel, new T.BoxGeometry(2.4, 22, 18), mWood, 0, 6, 0);
 add(peel, new T.CylinderGeometry(1.4, 1.4, 16, 8), mWood, 0, -10, 0);

 // Stacked kraft pizza boxes resting flat on rear-right pallet slats (y top = 20.1)
 const boxes = new T.Group(); boxes.name = 'pizzakartonger'; boxes.position.set(14.5, 21.4, -15.5); gProps.add(boxes);
 for (let i = 0; i < 4; i++) add(boxes, new T.BoxGeometry(16, 2.6, 15), mBox, (i % 2) * 0.6, i * 2.65, (i % 2 ? -0.5 : 0.5), 0, i * 0.12, 0);

 // Red steel toolbox resting flat on front-left pallet slats (y top = 20.1, clear of tire!)
 const tbox = new T.Group(); tbox.name = 'verktygslåda'; tbox.position.set(-14.5, 24.8, 15.0); tbox.rotation.y = 0.16; gProps.add(tbox);
 add(tbox, new T.BoxGeometry(15.5, 9.2, 9.6), mRed, 0, 0, 0);
 add(tbox, new T.BoxGeometry(15.9, 2.2, 10.0), mRed, 0, 4.9, 0);
 add(tbox, new T.BoxGeometry(2.8, 2.8, 1.0), mSteel, 0, 1.5, 5.0);
 add(tbox, new T.TorusGeometry(2.4, 0.65, 6, 12, Math.PI), mSteel, 0, 6.0, 0);

 // Rolling pin crank axle emerging squarely from the right trunnion hub!
 const pin = new T.Group(); pin.name = 'kavel'; pin.position.set(24.5, 31.0, 0); pin.rotation.z = Math.PI / 2; gProps.add(pin);
 add(pin, new T.CylinderGeometry(3.0, 3.0, 12, 14), mWood, 0, 0, 0);
 add(pin, new T.CylinderGeometry(1.3, 1.3, 21, 10), mOak, 0, 0, 0);

 // Grill tongs clamped tightly onto the right side of the barrel collar (mounted inside gBarrel!)
 const tongs = new T.Group(); tongs.name = 'grilltång'; tongs.position.set(17.8, 29, 7.5); tongs.rotation.set(0.08, 0.45, -0.14); gBarrel.add(tongs);
 add(tongs, new T.BoxGeometry(1.6, 18, 1.1), mSteel, -1.6, 0, 0, 0, 0, 0.13);
 add(tongs, new T.BoxGeometry(1.6, 18, 1.1), mSteel, 1.6, 0, 0, 0, 0, -0.13);
 add(tongs, new T.SphereGeometry(2.0, 8, 6), mSteel, -2.7, 9, 0);
 add(tongs, new T.SphereGeometry(2.0, 8, 6), mSteel, 2.7, 9, 0);

 // Yellow measuring tape bolted flush against the left side of the barrel!
 const tape = new T.Group(); tape.name = 'måttband'; tape.position.set(-18.2, 20, 4); gBarrel.add(tape);
 add(tape, new T.CylinderGeometry(5.0, 5.0, 3.4, 16), mYellow, 0, 0, 0, 0, 0, Math.PI / 2);
 add(tape, new T.BoxGeometry(1.6, 10, 0.5), mYellow, 0, -8.5, 1.8);

 // Sketchpad blueprint clipboard resting squarely on the front-right pallet edge!
 const pad = new T.Group(); pad.name = 'ritblock'; pad.position.set(16.0, 21.3, 18.2); pad.rotation.set(-Math.PI / 2 + 0.12, 0, -0.18); gProps.add(pad);
 add(pad, new T.BoxGeometry(12, 14, 1.2), mBlue, 0, 0, 0);
 add(pad, new T.BoxGeometry(10.6, 12.6, 0.7), mPaper, 0, 0, 0.65);

 // ── Stage 4: HERO PROP — Exact textured netted Frozen Christmas Ham inside hollow pot! ──
 const gHam = createFrozenHamProp(T);
 gHam.position.set(0, 49.0, 0);
 gBarrel.add(gHam);

 // ── Stage 5: Continuous dark-green wire wrapped directly around barrel, bulbs attached ON the wire! ──
 const gLights = new T.Group(); gLights.name = 'julbelysning'; gBarrel.add(gLights);
 const wirePts = [];
 for (let i = 0; i <= 24; i++) {
  const t = i / 24, a = t * Math.PI * 3.2;
  const y = 4 + t * 44;
  // Hug exact barrel + flowerpot outer contour radius
  const r = y < 26 ? 18.2 - (y / 26) * 1.4 : 17.6 + ((y - 26) / 26) * 6.8;
  wirePts.push(new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
 }
 const wireCurve = new T.CatmullRomCurve3(wirePts);
 add(gLights, new T.TubeGeometry(wireCurve, 64, 0.55, 6, false), mWire, 0, 0, 0);
 const bulbs = [], bulbColors = ['#ffd875', '#ff6454', '#72f0a0', '#fff4c9'];
 for (let i = 0; i < 20; i++) {
  const pt = wireCurve.getPoint(i / 19);
  const bMat = new T.MeshStandardMaterial({ color: bulbColors[i % 4], emissive: bulbColors[i % 4], emissiveIntensity: 0, roughness: 0.22 });
  add(gLights, new T.SphereGeometry(2.15, 10, 8), bMat, pt.x, pt.y, pt.z);
  bulbs.push(bMat);
 }
 const glowLight = new T.PointLight(0xffd47a, 0, 180, 2); glowLight.position.set(0, 56, 18); gLights.add(glowLight);

 let lightsAlpha = 0;
 function setLightsOn(a) {
  lightsAlpha = Math.max(0, Math.min(1, a)); glowLight.intensity = lightsAlpha * 2.2;
  for (let i = 0; i < bulbs.length; i++) {
   const lit = Math.max(0, Math.min(1, lightsAlpha * 1.4 - (i / bulbs.length) * 0.4));
   bulbs[i].emissiveIntensity = lit * 1.9;
  }
 }
 function setBuildProgress(p) {
  const v = Math.max(0, Math.min(1, p));
  const pop = (grp, a, b) => {
   const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
   grp.visible = t > 0.001; const ease = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.14 : 1;
   grp.scale.setScalar(Math.max(0.01, t * ease));
  };
  pop(gBase, 0.00, 0.24); pop(gBarrel, 0.20, 0.48); pop(gProps, 0.44, 0.72); pop(gHam, 0.70, 0.86);
  gLights.visible = v >= 0.82; setLightsOn(v >= 0.82 ? (v - 0.82) / 0.18 : 0);
 }
 function update(now) {
  const t = now * 0.001;
  if (gHam.visible) { gHam.position.y = 49.0 + Math.sin(t * 2.6) * 0.85; gHam.rotation.y = Math.sin(t * 0.9) * 0.14; }
  if (lightsAlpha > 0.05) {
   for (let i = 0; i < bulbs.length; i++) bulbs[i].emissiveIntensity = lightsAlpha * (1.4 + 0.55 * Math.sin(t * 4.5 + i * 1.3));
  }
 }
 function getMuzzleWorldPos() {
  root.updateMatrixWorld?.(true); const v = new T.Vector3(0, 56, 0); gBarrel.localToWorld?.(v); return v;
 }
 function getMuzzleWorldDir() {
  root.updateMatrixWorld?.(true); const a = new T.Vector3(0, 0, 0), b = new T.Vector3(0, 1, 0);
  gBarrel.localToWorld?.(a); gBarrel.localToWorld?.(b); return b.sub(a).normalize();
 }

 setBuildProgress(1);
 return { root, parts: { gBase, gBarrel, gProps, gHam, gLights }, setBuildProgress, setLightsOn, update, getMuzzleWorldPos, getMuzzleWorldDir };
}
