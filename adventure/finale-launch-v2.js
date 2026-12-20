/* Juljakten i Alfta — v3.68: Grand finale ("Julen är räddad!").
   Fixes root-cause bug: `#julVictoryCine [hidden]{display:none!important}` + clean z-index stacking
   so the SKJUT! button is ALWAYS visible, clickable, and unobstructed.
   Replaces static photographic Nabban overlay with a localized stylized 3D snowy Nabban scene
   featuring a yellow & blue snow cannon matching the intro cinematic.
   Keeps Dan & player physically standing on the roof during prep, launch & celebration. */

import { FAMILY_HOUSE_LOC } from './ham-cannon-v2.js';

const css = `
#julVictoryCine{position:fixed;inset:0;z-index:10030;pointer-events:none;font:15px/1.45 system-ui,sans-serif;color:#fff4df;display:flex;flex-direction:column;justify-content:space-between}
#julVictoryCine[hidden],#julVictoryCine [hidden]{display:none!important}
#julVictoryCine .vc-bar{position:relative;z-index:7;height:clamp(36px,7.5vh,68px);background:linear-gradient(180deg,#08131ce6,#08131c88);display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,3vw,30px);pointer-events:auto}
#julVictoryCine .vc-bar.vc-bottom{background:linear-gradient(0deg,#08131cf0,#08131c80);justify-content:center;flex-direction:column;gap:8px;min-height:clamp(62px,13vh,108px);padding:10px 20px;text-align:center}
#julVictoryCine .vc-tag{font:750 12px/1 system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#f3d28f}
#julVictoryCine .vc-skip{appearance:none;cursor:pointer;background:#10222dcc;color:#fff4df;border:1px solid #f0d7a066;border-radius:9px;padding:8px 14px;font:700 13px/1 system-ui,sans-serif;touch-action:manipulation}
#julVictoryCine .vc-skip:hover{background:#1c3a4a}
#julVictoryCine .vc-caption{max-width:820px;font-size:clamp(15px,2.2vw,20px);font-weight:650;color:#fff8ea;text-shadow:0 2px 10px #000}
#julVictoryCine .vc-prep{position:relative;z-index:6;pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:12px;margin:auto 16px 4vh;padding:18px 26px;background:linear-gradient(145deg,#183033f0,#0d1e26f2);border:2px solid #e9c983cc;border-radius:18px;box-shadow:0 16px 50px #000a;max-width:520px;align-self:center;text-align:center}
#julVictoryCine .vc-prep-quote{font-size:clamp(18px,2.5vw,23px);font-weight:700;color:#fff8e6;margin:0}
#julVictoryCine .vc-fire{appearance:none;cursor:pointer;min-width:220px;min-height:62px;padding:14px 36px;border-radius:14px;border:2px solid #ffe49c;background:linear-gradient(180deg,#d83c3c,#9e1c24);color:#fff9e6;font:900 clamp(22px,3vw,28px)/1 system-ui,sans-serif;letter-spacing:.08em;box-shadow:0 5px 0 #550e15,0 10px 28px #ff543d66;touch-action:manipulation;animation:vc-pulse 1.3s ease-in-out infinite}
#julVictoryCine .vc-fire:hover{transform:translateY(-2px);background:linear-gradient(180deg,#e94b45,#b0222a)}
#julVictoryCine .vc-fire:active{transform:translateY(3px);box-shadow:0 2px 0 #550e15}
@keyframes vc-pulse{0%,100%{box-shadow:0 5px 0 #550e15,0 10px 28px #ff624255}50%{box-shadow:0 5px 0 #550e15,0 10px 38px #ffbb55aa}}
#julVictoryCine .vc-sleigh-banner{position:fixed;right:24px;top:clamp(54px,11vh,92px);z-index:5;width:min(240px,42vw);aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:1.5px solid #f3d28f99;box-shadow:0 12px 34px #0008;opacity:0;transform:translateY(-8px);transition:opacity .7s ease,transform .7s ease;pointer-events:none}
#julVictoryCine .vc-sleigh-banner.vc-show{opacity:1;transform:none}
#julVictoryCine .vc-sleigh-banner img{width:100%;height:100%;object-fit:cover;display:block}
#julVictoryCine .vc-fade{position:fixed;inset:0;background:#07121b;pointer-events:none;opacity:0;transition:opacity .35s ease;z-index:3}
#julVictoryCine .vc-flash{position:fixed;inset:0;background:radial-gradient(circle at 50% 48%,#fff9d8,#ffcf7866 55%,transparent 75%);pointer-events:none;opacity:0;transition:opacity .2s ease;z-index:4}
#julVictoryCine .vc-next-btn{appearance:none;cursor:pointer;background:linear-gradient(180deg,#f3d396,#d9ab66);color:#20332b;border:1px solid #ffe7b0;border-radius:10px;padding:10px 22px;font:800 15px/1 system-ui,sans-serif;box-shadow:0 3px 0 #8a6736;pointer-events:auto;touch-action:manipulation}
#julVictoryScreen{position:fixed;inset:0;z-index:10040;display:grid;place-items:center;padding:clamp(10px,2.5vw,28px);background:#091722d9;font:15px/1.45 system-ui,sans-serif;color:#fff5e2;overflow:auto}
#julVictoryScreen[hidden]{display:none!important}
#julVictoryScreen .vs-bg{position:fixed;inset:-20px;background:linear-gradient(180deg,#0c1e2e88,#091920e0),var(--vs-dawn) center/cover no-repeat;filter:blur(3px);z-index:-1}
#julVictoryScreen .vs-panel{width:min(760px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:linear-gradient(155deg,#1d3636e8,#0f2329f0);border:2px solid #edc67cbb;border-radius:24px;padding:clamp(22px,4vw,42px);text-align:center;box-shadow:0 24px 70px #000a,inset 0 1px #ffffff24}
#julVictoryScreen .vs-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:#ffffff12;border:1px solid #f0d08a88;color:#ffe29d;font:800 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}
#julVictoryScreen h1{margin:14px 0 8px;font:900 clamp(28px,5.2vw,48px)/1.05 system-ui,sans-serif;letter-spacing:-.03em;color:#fff4d4;text-shadow:0 3px 16px #d4963566}
#julVictoryScreen .vs-lead{margin:0 auto 6px;max-width:540px;font-size:clamp(16px,2.2vw,20px);color:#f3ebd6;font-weight:600}
#julVictoryScreen .vs-wish{margin:4px auto 16px;font-size:clamp(15px,2vw,18px);color:#ffd98a;font-weight:750}
#julVictoryScreen .vs-progress{display:inline-block;margin:4px 0 14px;padding:7px 16px;border-radius:10px;background:#2b4f41;border:1px solid #a8cb9977;color:#e6f6dc;font-weight:800;font-size:14px}
#julVictoryScreen .vs-thanks{margin:10px auto 18px;padding:12px 14px;border-radius:14px;background:#0a1c2188;border:1px solid #e0c78d44;font-size:12.5px;line-height:1.55;color:#dbe4d5}
#julVictoryScreen .vs-thanks b{display:block;color:#f5d590;margin-bottom:5px;font-size:13px}
#julVictoryScreen .vs-btn{appearance:none;cursor:pointer;min-height:52px;padding:13px 30px;border-radius:12px;border:1.5px solid #ffe4a8;background:linear-gradient(180deg,#f5d89b,#d8a85e);color:#1f322a;font:850 17px/1.1 system-ui,sans-serif;box-shadow:0 4px 0 #896432;touch-action:manipulation}
#julVictoryScreen .vs-btn:hover{background:linear-gradient(180deg,#ffe4aa,#e4b469)}
@media(prefers-reduced-motion:reduce){#julVictoryCine *{animation:none!important;transition:none!important}}
`;

export const FINAL_SHOT_DIALOGUES = {
 prep: 'Nu gäller det! Vi har bara en julskinka!',
 saved: [
  'Det där gick ju som smort!',
  'Fast nästa år får vi nog köpa två julskinkor...'
 ]
};

export const VICTORY_TEXT = {
 heading: 'DU RÄDDADE JULEN!',
 line1: 'Tack vare dig kan Alfta äntligen fira jul igen.',
 line2: 'God jul önskar Juljakten i Alfta!',
 cta: 'Fortsätt utforska Alfta'
};

const ASSETS = {
 dawn: new URL('../intro-v1/assets/dawn.webp', import.meta.url).href,
 sleigh: new URL('../intro-v1/assets/sleigh.webp', import.meta.url).href
};

export function applySunriseLighting(scene, sun, hemi, blend = 1) {
 const t = Math.max(0, Math.min(1, blend));
 const lerp = (a, b) => a + (b - a) * t;
 if (scene?.background?.setRGB) scene.background.setRGB(lerp(0.863, 0.99), lerp(0.906, 0.84), lerp(0.929, 0.69));
 if (sun) {
  sun.color?.setRGB?.(1.0, lerp(0.902, 0.80), lerp(0.776, 0.54));
  sun.intensity = lerp(2.4, 2.95);
  sun.position?.set?.(lerp(-500, 920), lerp(900, 410), lerp(400, -280));
 }
 if (hemi) {
  hemi.color?.setRGB?.(1.0, lerp(1.0, 0.90), lerp(1.0, 0.78));
  hemi.groundColor?.setRGB?.(lerp(0.51, 0.66), lerp(0.57, 0.58), lerp(0.61, 0.52));
  hemi.intensity = lerp(1.65, 1.85);
 }
}

function makeFinaleAudio() {
 let ctx = null;
 const ensure = () => {
  try {
   if (typeof window === 'undefined') return null;
   const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
   if (!ctx) ctx = new AC();
   if (ctx.state === 'suspended') ctx.resume().catch(() => {});
   return ctx;
  } catch { return null; }
 };
 const tone = (freq, dur, type = 'triangle', gain = 0.08, delay = 0, slideTo = null) => {
  const c = ensure(); if (!c) return;
  try {
   const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
   o.type = type; o.frequency.setValueAtTime(freq, t);
   if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
   g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch {}
 };
 const noise = (dur = 0.25, freq = 900, gain = 0.12, delay = 0) => {
  const c = ensure(); if (!c) return;
  try {
   const len = Math.max(2, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
   for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
   const src = c.createBufferSource(); src.buffer = buf;
   const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.7;
   const g = c.createGain(); g.gain.setValueAtTime(gain, c.currentTime + delay); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
   src.connect(f).connect(g).connect(c.destination); src.start(c.currentTime + delay);
  } catch {}
 };
 return {
  rattle: () => { tone(110, 0.22, 'sawtooth', 0.035, 0, 160); noise(0.14, 420, 0.06); },
  charge: () => tone(160, 1.8, 'triangle', 0.07, 0, 680),
  launch: () => { tone(170, 0.36, 'sawtooth', 0.11, 0, 48); tone(320, 0.55, 'sine', 0.09, 0.04, 1180); noise(0.45, 580, 0.15); },
  whoosh: () => noise(0.65, 1150, 0.07),
  impact: () => { tone(140, 0.25, 'triangle', 0.12, 0, 42); tone(620, 0.14, 'square', 0.06, 0.02, 240); noise(0.35, 650, 0.14); },
  sputter: () => { [0, 0.24, 0.50, 0.80, 1.18].forEach((d, i) => { tone(140 - i * 16, 0.14, 'sawtooth', 0.055 * (1 - i * 0.14), d, 68); noise(0.12, 460 - i * 50, 0.055, d); }); },
  sunriseHymn: () => {
   [[261.63, 329.63, 392.00, 523.25], [293.66, 349.23, 440.00, 587.33], [329.63, 392.00, 493.88, 659.25], [261.63, 329.63, 392.00, 523.25]]
    .forEach((ch, ci) => ch.forEach((hz, ni) => tone(hz, 1.7, ni === 3 ? 'sine' : 'triangle', ni === 3 ? 0.055 : 0.036, ci * 1.35 + ni * 0.06)));
  },
  dispose: () => { try { ctx?.close?.().catch?.(() => {}); } catch {} ctx = null; }
 };
}

function makeFlyingHamMesh(T) {
 const g = new T.Group(); g.name = 'flying-julskinka';
 const body = new T.Mesh(new T.SphereGeometry(1, 18, 14), new T.MeshStandardMaterial({ color: '#c47263', roughness: 0.45 }));
 body.scale.set(14, 18, 13.5); g.add(body);
 const frost = new T.Mesh(new T.SphereGeometry(1, 12, 10), new T.MeshStandardMaterial({ color: '#eef7ff', transparent: true, opacity: 0.35, roughness: 0.25 }));
 frost.scale.set(14.6, 18.6, 14.1); g.add(frost);
 const tie = new T.Mesh(new T.SphereGeometry(3, 8, 6), new T.MeshStandardMaterial({ color: '#f6f2e8' }));
 tie.position.y = 18.5; g.add(tie);
 return g;
}

/* Localized stylized 3D snowy Nabban hill scene (far outside playable map frustum).
   Features a yellow & blue turbine snow cannon matching the intro cinematic,
   snowy pines, aggressive snow discharge jet, warning beacon, and cartoon smoke puffs. */
const NABBAN_ORIGIN = { x: 12000, y: 0, z: 12000 };
export function createNabban3DScene(T) {
 const root = new T.Group(); root.name = 'Nabban3DVignette';
 root.position.set(NABBAN_ORIGIN.x, NABBAN_ORIGIN.y, NABBAN_ORIGIN.z);

 const mSnow = new T.MeshStandardMaterial({ color: '#eef4f8', roughness: 0.94 });
 const mSnowCool = new T.MeshStandardMaterial({ color: '#c8dbe8', roughness: 0.95 });
 const mPine = new T.MeshStandardMaterial({ color: '#21523f', roughness: 0.88 });
 const mTrunk = new T.MeshStandardMaterial({ color: '#5d4230', roughness: 0.9 });
 const mBlue = new T.MeshStandardMaterial({ color: '#2462a3', roughness: 0.42, metalness: 0.22 });
 const mYellow = new T.MeshStandardMaterial({ color: '#f0be2d', roughness: 0.38, metalness: 0.14 });
 const mSteel = new T.MeshStandardMaterial({ color: '#aeb8be', roughness: 0.35, metalness: 0.65 });
 const mDark = new T.MeshStandardMaterial({ color: '#222b33', roughness: 0.8 });
 const mBeacon = new T.MeshStandardMaterial({ color: '#ff3b30', emissive: '#ff3b30', emissiveIntensity: 2.2, roughness: 0.25 });

 // Snowy Nabban hill slope & crest
 const hill = new T.Mesh(new T.SphereGeometry(260, 28, 16), mSnow);
 hill.scale.set(1.9, 0.36, 1.35); hill.position.set(0, -64, 0); root.add(hill);
 const ridge = new T.Mesh(new T.SphereGeometry(180, 20, 12), mSnowCool);
 ridge.scale.set(1.8, 0.42, 0.9); ridge.position.set(-140, -25, -145); root.add(ridge);

 // Framing snow-laden pine trees
 for (const [tx, tz, sc] of [[-170, -65, 1.15], [-115, -110, 0.95], [145, -80, 1.2], [195, -20, 0.9], [-210, 40, 0.85], [130, 85, 0.8]]) {
  const tree = new T.Group(); tree.position.set(tx, 10, tz); tree.scale.setScalar(sc); root.add(tree);
  const trunk = new T.Mesh(new T.CylinderGeometry(4, 5, 22, 7), mTrunk); trunk.position.y = 11; tree.add(trunk);
  for (let j = 0; j < 3; j++) {
   const r = 28 - j * 6, h = 42 - j * 6, y = 32 + j * 22;
   const c = new T.Mesh(new T.ConeGeometry(r, h, 10), mPine); c.position.y = y; tree.add(c);
   const cap = new T.Mesh(new T.ConeGeometry(r * 0.72, h * 0.56, 10), mSnow); cap.position.y = y + h * 0.22; tree.add(cap);
  }
 }

 // Yellow & blue snow cannon (matching intro-v1/assets/cannon.webp!)
 const cannon = new T.Group(); cannon.name = 'nabban-snow-cannon';
 cannon.position.set(20, 24, 0); root.add(cannon);
 // Sturdy blue wheeled tripod chassis
 for (const sx of [-24, 24]) {
  const leg = new T.Mesh(new T.BoxGeometry(8, 12, 58), mBlue); leg.position.set(sx, 8, 0); cannon.add(leg);
  const wh = new T.Mesh(new T.CylinderGeometry(11, 11, 7, 14), mDark); wh.rotation.z = Math.PI / 2; wh.position.set(sx + (sx > 0 ? 5 : -5), 8, 14); cannon.add(wh);
 }
 const cross = new T.Mesh(new T.BoxGeometry(58, 9, 14), mBlue); cross.position.set(0, 14, -4); cannon.add(cross);
 const stand = new T.Mesh(new T.CylinderGeometry(7, 10, 32, 12), mBlue); stand.position.set(0, 30, -4); cannon.add(stand);

 // Pivoting yellow turbine drum aimed toward viewer-left (-X/+Z) so incoming ham hits straight in!
 const head = new T.Group(); head.position.set(0, 54, -2); head.rotation.set(-0.22, -0.58, 0); cannon.add(head);
 const drum = new T.Mesh(new T.CylinderGeometry(20, 22, 54, 20), mYellow); drum.rotation.x = Math.PI / 2; head.add(drum);
 const collar = new T.Mesh(new T.CylinderGeometry(24, 21, 14, 20), mBlue); collar.rotation.x = Math.PI / 2; collar.position.z = -24; head.add(collar);
 const nozzleRing = new T.Mesh(new T.TorusGeometry(20, 3.2, 10, 22), mSteel); nozzleRing.position.z = 26; head.add(nozzleRing);
 const mouthDark = new T.Mesh(new T.CircleGeometry(18.5, 18), mDark); mouthDark.position.z = 25; head.add(mouthDark);
 const beacon = new T.Mesh(new T.SphereGeometry(5.5, 10, 8), mBeacon); beacon.position.set(0, 25, -4); head.add(beacon);

 // Aggressive snow spray particle stream (shuts down gradually after ham impact!)
 const JCOUNT = 110;
 const jPos = new Float32Array(JCOUNT * 3), jVel = new Float32Array(JCOUNT * 3), jAge = new Float32Array(JCOUNT);
 for (let i = 0; i < JCOUNT; i++) jAge[i] = Math.random() * 1.4;
 const jGeo = new T.BufferGeometry();
 jGeo.setAttribute('position', new T.BufferAttribute(jPos, 3).setUsage?.(T.DynamicDrawUsage) || new T.BufferAttribute(jPos, 3));
 const jet = new T.Points(jGeo, new T.PointsMaterial({ color: '#ffffff', size: 11, transparent: true, opacity: 0.88, depthWrite: false, sizeAttenuation: false }));
 jet.frustumCulled = false; cannon.add(jet);

 // Expanding cartoon smoke puffs on impact
 const smoke = new T.Group(); smoke.visible = false; cannon.add(smoke);
 const smokeMat = new T.MeshStandardMaterial({ color: '#dce4ea', transparent: true, opacity: 0.85, roughness: 1 });
 const smokeBalls = [0, 1, 2, 3, 4].map(i => {
  const m = new T.Mesh(new T.SphereGeometry(14 + i * 3, 12, 8), smokeMat);
  m.position.set((i - 2) * 14, 58 + i * 11, (i % 2) * 12); smoke.add(m); return m;
 });

 let jetPower = 1;
 function updateJet(dt, now, power = 1, smokeT = 0) {
  jetPower = Math.max(0, power);
  mBeacon.emissiveIntensity = jetPower > 0.1 ? (Math.sin(now * 0.015) > 0 ? 2.4 : 0.3) : 0;
  for (let i = 0; i < JCOUNT; i++) {
   jAge[i] += dt;
   const k = i * 3;
   if (jAge[i] > 1.3 && jetPower > 0.02) {
    jAge[i] = 0;
    jPos[k] = -14; jPos[k + 1] = 56; jPos[k + 2] = 24;
    jVel[k] = -(140 + Math.random() * 140) * jetPower;
    jVel[k + 1] = (95 + Math.random() * 110) * jetPower;
    jVel[k + 2] = (140 + Math.random() * 110) * jetPower;
   }
   jVel[k + 1] -= 95 * dt;
   jPos[k] += jVel[k] * dt; jPos[k + 1] += jVel[k + 1] * dt; jPos[k + 2] += jVel[k + 2] * dt;
  }
  jGeo.attributes.position.needsUpdate = true;
  jet.visible = jetPower > 0.01 || jAge.some(a => a < 1.3);
  smoke.visible = smokeT > 0.01;
  if (smoke.visible) {
   smokeMat.opacity = Math.max(0, 0.9 * (1 - smokeT * 0.72));
   smokeBalls.forEach((b, i) => {
    b.position.y = 58 + i * 9 + smokeT * 65;
    b.scale.setScalar(0.55 + smokeT * (1.2 + i * 0.12));
   });
  }
 }
 return { root, cannon, head, origin: NABBAN_ORIGIN, updateJet };
}

function makeSantaSleigh(T) {
 const g = new T.Group(); g.name = 'santa-sleigh';
 const mRed = new T.MeshStandardMaterial({ color: '#b8252d', roughness: 0.45 });
 const mGold = new T.MeshStandardMaterial({ color: '#efc66a', metalness: 0.55, roughness: 0.3 });
 const mDark = new T.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.85 });
 const mWhite = new T.MeshStandardMaterial({ color: '#f7f5ee', roughness: 0.7 });
 const mGlow = new T.MeshBasicMaterial({ color: '#ff3b30' });
 const hull = new T.Mesh(new T.BoxGeometry(36, 14, 18), mRed); hull.position.set(0, 10, 0); g.add(hull);
 const back = new T.Mesh(new T.BoxGeometry(10, 22, 18), mRed); back.position.set(-15, 18, 0); g.add(back);
 const trim = new T.Mesh(new T.BoxGeometry(38, 2.6, 20), mGold); trim.position.set(0, 17, 0); g.add(trim);
 for (const sz of [-8, 8]) { const r = new T.Mesh(new T.BoxGeometry(44, 2.2, 2.2), mGold); r.position.set(2, 1, sz); g.add(r); }
 const santa = new T.Mesh(new T.SphereGeometry(7.5, 10, 8), mRed); santa.position.set(-2, 22, 0); g.add(santa);
 const head = new T.Mesh(new T.SphereGeometry(4.8, 10, 8), new T.MeshStandardMaterial({ color: '#f0c4a2' })); head.position.set(-1, 31, 0); g.add(head);
 const beard = new T.Mesh(new T.SphereGeometry(4.2, 8, 6), mWhite); beard.position.set(2.5, 29, 0); g.add(beard);
 const hat = new T.Mesh(new T.ConeGeometry(4.6, 11, 8), mRed); hat.position.set(-2, 39, 0); hat.rotation.z = 0.25; g.add(hat);
 const pom = new T.Mesh(new T.SphereGeometry(1.7, 6, 4), mWhite); pom.position.set(-3.4, 44, 0); g.add(pom);
 const sack = new T.Mesh(new T.SphereGeometry(8.5, 10, 8), new T.MeshStandardMaterial({ color: '#9c6e44', roughness: 0.9 })); sack.position.set(-12, 20, 0); g.add(sack);
 for (let r = 0; r < 2; r++) {
  const deer = new T.Group(); deer.position.set(44 + r * 30, 8, 0); g.add(deer);
  deer.add(new T.Mesh(new T.BoxGeometry(18, 9, 8), mDark));
  const neck = new T.Mesh(new T.BoxGeometry(5, 10, 5), mDark); neck.position.set(8, 7, 0); deer.add(neck);
  const nose = new T.Mesh(new T.SphereGeometry(1.9, 6, 4), r === 1 ? mGlow : mDark); nose.position.set(12.2, 10, 0); deer.add(nose);
 }
 return { root: g };
}

function getDanJoints(danRoot) {
 return { armL: danRoot?.getObjectByName?.('Left arm') || null, armR: danRoot?.getObjectByName?.('Right arm') || null, torso: danRoot?.getObjectByName?.('Torso') || null };
}
function saveCamera(camera) {
 return { pos: camera.position.clone(), quat: camera.quaternion.clone(), left: camera.left, right: camera.right, top: camera.top, bottom: camera.bottom, near: camera.near, far: camera.far };
}
function restoreCamera(camera, snap) {
 if (!snap) return;
 camera.position.copy(snap.pos); camera.quaternion.copy(snap.quat);
 camera.left = snap.left; camera.right = snap.right; camera.top = snap.top; camera.bottom = snap.bottom;
 camera.near = snap.near; camera.far = snap.far;
 camera.updateProjectionMatrix?.(); camera.updateMatrixWorld?.();
}
function setOrthoShot(camera, cx, cy, cz, span, angleX = 120, distY = 420) {
 const ww = (typeof window !== 'undefined' && window.innerWidth) || 1280;
 const hh = (typeof window !== 'undefined' && window.innerHeight) || 720;
 const aspect = ww / Math.max(1, hh);
 camera.left = -span * aspect / 2; camera.right = span * aspect / 2;
 camera.top = span / 2; camera.bottom = -span / 2;
 camera.near = -2500; camera.far = 7500;
 camera.position.set(cx + angleX, cy + distY, cz + distY * 1.15);
 camera.lookAt(cx, cy, cz);
 camera.updateProjectionMatrix?.(); camera.updateMatrixWorld?.();
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };

function ensureCineUI() {
 if (typeof document === 'undefined') return null;
 let root = document.getElementById('julVictoryCine');
 if (!root) {
  root = document.createElement('div');
  root.id = 'julVictoryCine';
  root.hidden = true;
  root.innerHTML = `<style>${css}</style>
   <div class="vc-fade"></div>
   <div class="vc-flash"></div>
   <div class="vc-sleigh-banner"><img alt="Tomten över Alfta" src="${ASSETS.sleigh}"></div>
   <div class="vc-bar vc-top"><span class="vc-tag"></span><button type="button" class="vc-skip" aria-label="Hoppa över">Hoppa över</button></div>
   <div class="vc-prep" hidden>
    <p class="vc-prep-quote">“${FINAL_SHOT_DIALOGUES.prep}”</p>
    <button type="button" class="vc-fire">SKJUT!</button>
   </div>
   <div class="vc-bar vc-bottom"><span class="vc-caption"></span><button type="button" class="vc-next-btn" hidden>Nästa →</button></div>`;
  document.body.append(root);
 }
 return {
  root,
  tag: root.querySelector('.vc-tag'),
  caption: root.querySelector('.vc-caption'),
  skipBtn: root.querySelector('.vc-skip'),
  prepBox: root.querySelector('.vc-prep'),
  fireBtn: root.querySelector('.vc-fire'),
  flash: root.querySelector('.vc-flash'),
  fade: root.querySelector('.vc-fade'),
  sleighBanner: root.querySelector('.vc-sleigh-banner'),
  nextBtn: root.querySelector('.vc-next-btn')
 };
}

export function showVictoryScreen(missions = [], onContinue = () => {}) {
 if (typeof document === 'undefined') { onContinue(); return; }
 let scr = document.getElementById('julVictoryScreen');
 if (!scr) {
  scr = document.createElement('div'); scr.id = 'julVictoryScreen';
  scr.setAttribute('role', 'dialog'); scr.setAttribute('aria-modal', 'true');
  document.body.append(scr);
 }
 scr.style.setProperty('--vs-dawn', `url("${ASSETS.dawn}")`);
 const businesses = missions.map(m => m.company).join(' · ');
 scr.innerHTML = `<style>${css}</style>
  <div class="vs-bg"></div>
  <section class="vs-panel">
   <span class="vs-badge">★ Juljakten i Alfta · Final ★</span>
   <h1>${VICTORY_TEXT.heading}</h1>
   <p class="vs-lead">${VICTORY_TEXT.line1}</p>
   <p class="vs-wish">${VICTORY_TEXT.line2}</p>
   <div class="vs-progress">✓ 16 / 16 uppdrag klara</div>
   <div class="vs-thanks"><b>Ett stort och varmt tack till alla lokala företag i Alfta:</b>${businesses}</div>
   <button type="button" class="vs-btn" data-continue>${VICTORY_TEXT.cta}</button>
  </section>`;
 scr.hidden = false;
 const btn = scr.querySelector('[data-continue]');
 const close = () => { scr.hidden = true; onContinue(); };
 btn?.addEventListener?.('click', close, { once: true });
 btn?.focus?.({ preventScroll: true });
 return { close, element: scr };
}

const FLYOVER_SHOTS = [
 { start: 0, end: 4.5, caption: 'Julgranen i rondellen glittrar i morgonsolen...', xA: -565, zA: 650, xB: -520, zB: 620, spanA: 560, spanB: 430, ang: 140 },
 { start: 4.5, end: 8.8, caption: 'ICA Alftahallen, Ekmans och Alftaskolan vilar i mjuk vintersnö.', xA: 560, zA: 560, xB: 720, zB: 1050, spanA: 640, spanB: 680, ang: -120 },
 { start: 8.8, end: 13.0, caption: 'Grillhuset, Alfta Pizzeria och Apoteket lyser varmt över Långgatan.', xA: 1350, zA: 850, xB: 2380, zB: 680, spanA: 640, spanB: 590, ang: 110 },
 { start: 13.0, end: 16.8, caption: 'Hos Bobo & Gnuttarna funkar julpyntet som aldrig förr!', xA: 2920, zA: 1650, xB: 2920, zB: 1650, spanA: 500, spanB: 390, ang: 130 },
 { start: 16.8, end: 20.5, caption: 'God jul från hela Alfta!', xA: -221, zA: -125, xB: -365, zB: -310, spanA: 420, spanB: 540, ang: 95 }
];

export function createFinalShotSequence(T, scene, camera, {
 dan, avatar, cannon, sun, hemi, snowPoints, mainAudio, missions = [],
 onVictory = () => {}, onExplore = () => {}
} = {}) {
 let phase = 'idle'; // 'idle' | 'prep' | 'launch' | 'saved' | 'flyover' | 'victory'
 let elapsed = 0, victoryFired = false, camSnap = null, ui = null, audio = null, joints = null;
 let flyingHam = null, sleigh = null, nabban = null, puffs = null, pPos = null, pVel = null, pAge = null;
 let savedStep = 0, flags = {}, launchStart = null, launchDir = null;
 const PCOUNT = 95;
 const roof = FAMILY_HOUSE_LOC.roofPos;
 const danRoof = FAMILY_HOUSE_LOC.danRoofPos;
 const plrRoof = FAMILY_HOUSE_LOC.playerRoofPos;

 const onFireClick = () => fire();
 const onSkipClick = () => skip();
 const onNextClick = () => {
  if (phase !== 'saved') return;
  if (savedStep === 0) {
   savedStep = 1;
   if (ui) { ui.caption.textContent = `Dan: “${FINAL_SHOT_DIALOGUES.saved[1]}”`; ui.nextBtn.textContent = 'Se Alfta från ovan →'; }
  } else enterFlyover();
 };

 function spawnPuff(ox, oy, oz, count = 42, speed = 165) {
  if (!pPos || !pVel || !pAge) return;
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = ox + (Math.random() - 0.5) * 40; pPos[k * 3 + 1] = oy + Math.random() * 14; pPos[k * 3 + 2] = oz + (Math.random() - 0.5) * 40;
   pVel[k * 3] = (Math.random() - 0.5) * speed * 1.4; pVel[k * 3 + 1] = 60 + Math.random() * speed; pVel[k * 3 + 2] = (Math.random() - 0.5) * speed * 1.4;
   pAge[k] = 0.01;
  }
 }
 function ensureFx() {
  if (!flyingHam) { flyingHam = makeFlyingHamMesh(T); flyingHam.visible = false; scene.add(flyingHam); }
  if (!sleigh) { sleigh = makeSantaSleigh(T); sleigh.root.visible = false; scene.add(sleigh.root); }
  if (!nabban) { nabban = createNabban3DScene(T); nabban.root.visible = false; scene.add(nabban.root); }
  if (!puffs) {
   pPos = new Float32Array(PCOUNT * 3); pVel = new Float32Array(PCOUNT * 3); pAge = new Float32Array(PCOUNT);
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage?.(T.DynamicDrawUsage) || new T.BufferAttribute(pPos, 3));
   puffs = new T.Points(g, new T.PointsMaterial({ color: '#fff7ea', size: 9, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: false }));
   puffs.frustumCulled = false; scene.add(puffs);
  }
 }
 function cleanupFx() {
  if (flyingHam) { scene.remove(flyingHam); flyingHam = null; }
  if (sleigh) { scene.remove(sleigh.root); sleigh = null; }
  if (nabban) { scene.remove(nabban.root); nabban = null; }
  if (puffs) { scene.remove(puffs); puffs = null; }
  pPos = pVel = pAge = null;
 }
 function detachUI() {
  if (!ui) return;
  ui.fireBtn?.removeEventListener?.('click', onFireClick);
  ui.skipBtn?.removeEventListener?.('click', onSkipClick);
  ui.nextBtn?.removeEventListener?.('click', onNextClick);
  ui.prepBox.hidden = true; ui.nextBtn.hidden = true; ui.flash.style.opacity = '0'; ui.fade.style.opacity = '0';
  ui.sleighBanner.classList?.remove?.('vc-show'); ui.root.hidden = true;
 }
 function placeActorsOnRoof() {
  if (cannon) {
   cannon.root.visible = true; cannon.root.position.set(roof.x, roof.y, roof.z); cannon.root.rotation.set(0, 0, 0);
   cannon.setBuildProgress(1); cannon.setLightsOn(1);
  }
  if (dan?.root) {
   dan.root.visible = true; dan.root.position.set(danRoof.x, danRoof.y, danRoof.z);
   dan.root.rotation.y = Math.atan2(roof.x - danRoof.x, roof.z - danRoof.z);
  }
  if (avatar) {
   avatar.position.set(plrRoof.x, plrRoof.y, plrRoof.z);
   avatar.rotation.y = Math.atan2(roof.x - plrRoof.x, roof.z - plrRoof.z);
  }
 }
 function placeActorsInYard() {
  if (dan?.root) { dan.root.visible = true; dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z); dan.root.rotation.y = 0.25; }
  if (avatar) { avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z); }
 }
 function finishToVictory() {
  phase = 'victory';
  applySunriseLighting(scene, sun, hemi, 1);
  if (snowPoints) snowPoints.visible = false;
  if (cannon?.parts?.gHam) cannon.parts.gHam.visible = true;
  placeActorsInYard();
  cleanupFx(); restoreCamera(camera, camSnap); detachUI();
  audio?.dispose(); audio = null;
  if (mainAudio) { mainAudio.volume = 0.30; mainAudio.play?.().catch?.(() => {}); }
  if (!victoryFired) { victoryFired = true; onVictory(); }
  showVictoryScreen(missions, () => { phase = 'idle'; onExplore(); });
 }
 function enterSaved() {
  phase = 'saved'; elapsed = 0; savedStep = 0; flags = {};
  if (nabban) nabban.root.visible = false;
  if (flyingHam) flyingHam.visible = false;
  if (snowPoints) snowPoints.visible = false;
  placeActorsOnRoof();
  if (ui) {
   ui.prepBox.hidden = true; ui.tag.textContent = 'Julen är räddad!'; ui.caption.textContent = '';
   ui.skipBtn.hidden = false; ui.nextBtn.hidden = true; ui.fade.style.opacity = '0'; ui.flash.style.opacity = '0';
  }
  setOrthoShot(camera, roof.x - 18, roof.y + 18, roof.z - 12, 330, 120, 295);
 }
 function enterFlyover() {
  phase = 'flyover'; elapsed = 0; flags = {};
  applySunriseLighting(scene, sun, hemi, 1);
  if (nabban) nabban.root.visible = false;
  if (sleigh) sleigh.root.visible = true;
  if (ui) {
   ui.prepBox.hidden = true; ui.nextBtn.hidden = true; ui.tag.textContent = 'Alfta i morgonsol';
   ui.caption.textContent = FLYOVER_SHOTS[0].caption; ui.skipBtn.hidden = false; ui.fade.style.opacity = '0';
  }
 }
 function startPrep() {
  if (phase !== 'idle') return false;
  phase = 'prep'; elapsed = 0; victoryFired = false; flags = {};
  camSnap = saveCamera(camera); joints = getDanJoints(dan?.root);
  ensureFx(); placeActorsOnRoof(); audio = makeFinaleAudio(); ui = ensureCineUI();
  if (ui) {
   ui.tag.textContent = 'Sista skottet'; ui.caption.textContent = '';
   ui.prepBox.hidden = false; ui.skipBtn.hidden = true; ui.nextBtn.hidden = true;
   ui.fade.style.opacity = '0'; ui.flash.style.opacity = '0'; ui.sleighBanner.classList?.remove?.('vc-show');
   ui.root.hidden = false;
   ui.fireBtn.addEventListener('click', onFireClick);
   ui.skipBtn.addEventListener('click', onSkipClick);
   ui.nextBtn.addEventListener('click', onNextClick);
   ui.fireBtn?.focus?.({ preventScroll: true });
  }
  setOrthoShot(camera, roof.x - 18, roof.y + 28, roof.z - 6, 360, 120, 290);
  return true;
 }
 function fire() {
  if (phase !== 'prep') return false;
  phase = 'launch'; elapsed = 0; flags = {};
  launchStart = cannon?.getMuzzleWorldPos?.() || new T.Vector3(roof.x, roof.y + 62, roof.z + 28);
  launchDir = cannon?.getMuzzleWorldDir?.() || new T.Vector3(0, 0.81, 0.58).normalize();
  if (mainAudio) { try { mainAudio.pause?.(); } catch {} }
  if (ui) { ui.prepBox.hidden = true; ui.skipBtn.hidden = false; ui.tag.textContent = 'Avfyrning!'; ui.caption.textContent = 'Håll i hatten...'; }
  return true;
 }
 function skip() {
  if (phase === 'idle' || phase === 'prep' || phase === 'victory') return;
  if (phase === 'launch') { enterSaved(); return; }
  if (phase === 'saved') { enterFlyover(); return; }
  if (phase === 'flyover') finishToVictory();
 }
 function once(k, fn) { if (!flags[k]) { flags[k] = true; fn(); } }

 function update(dt = 0.016, now = 0) {
  if (phase === 'idle' || phase === 'victory') return;
  elapsed += Math.max(0, dt);

  if (puffs && pPos && pVel && pAge) {
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue; pAge[i] += dt; const k = i * 3;
    pVel[k + 1] -= 180 * dt; pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < 0) pAge[i] = 0;
   }
   puffs.geometry.attributes.position.needsUpdate = true;
  }

  if (phase === 'prep') { cannon?.update?.(now || elapsed * 1000); return; }

  if (phase === 'launch') {
   const t = elapsed;
   // Shot 1 (0–2.6s): Close-up looking into the hollow flowerpot + frosted julskinka
   if (t < 2.6) {
    once('l1', () => { ui && (ui.caption.textContent = 'En enda fryst julskinka. Riktad söderut mot Nabban!'); });
    setOrthoShot(camera, roof.x, roof.y + 52, roof.z + 24, 155, 75 + t * 20, 145);
    cannon?.update?.(now || elapsed * 1000);
    return;
   }
   // Shot 2 (2.6–5.2s): Dramatic rattle & flashing bulbs while Dan & player brace on the roof
   if (t < 5.2) {
    once('l2', () => { ui && (ui.caption.textContent = 'Julskinkekanon 3000 laddar upp...'); audio?.charge(); });
    const rt = Math.floor(t * 6);
    if (rt > (flags.rt || -1)) { flags.rt = rt; audio?.rattle(); }
    if (cannon) {
     const wob = Math.sin(t * 48) * 0.065;
     cannon.root.rotation.set(wob, Math.cos(t * 42) * 0.04, wob * 1.1);
     cannon.setLightsOn((Math.sin(t * 28) > 0) ? 1 : 0.2);
    }
    setOrthoShot(camera, roof.x - 16, roof.y + 28, roof.z - 6, 305, -85, 255);
    return;
   }
   // Shot 3 (5.2–7.0s): Cartoon launch SOUTH along exact barrel vector!
   if (t < 7.0) {
    const u = (t - 5.2) / 1.8;
    once('l3', () => {
     audio?.launch();
     spawnPuff(launchStart.x, launchStart.y, launchStart.z, 68, 220);
     if (ui) { ui.caption.textContent = 'KA-TJOFF!!'; ui.flash.style.opacity = '0.85'; }
     if (cannon?.parts?.gHam) cannon.parts.gHam.visible = false;
     if (flyingHam) flyingHam.visible = true;
    });
    if (ui && t > 5.45) ui.flash.style.opacity = '0';
    if (cannon) cannon.root.rotation.set(-0.22 * Math.exp(-u * 4), 0, 0);
    if (flyingHam) {
     flyingHam.position.set(
      launchStart.x + launchDir.x * u * 560,
      launchStart.y + launchDir.y * u * 560,
      launchStart.z + launchDir.z * u * 560
     );
     flyingHam.rotation.set(u * 14, u * 10, u * 6);
    }
    setOrthoShot(camera, launchStart.x + launchDir.x * u * 220, launchStart.y + launchDir.y * u * 160, launchStart.z + launchDir.z * u * 220, lerp(290, 460, u), 120, 310);
    return;
   }
   // Shot 4 (7.0–10.6s): Tracking spinning julskinka flying SOUTH over Alfta toward Nabban!
   if (t < 10.6) {
    const u = (t - 7.0) / 3.6;
    once('l4', () => { audio?.whoosh(); ui && (ui.caption.textContent = 'Där flyger den söderut över Alfta!'); });
    const hx = lerp(roof.x, 420, u), hz = lerp(roof.z + 320, 2250, u), hy = 300 + Math.sin(u * Math.PI) * 240;
    if (flyingHam) { flyingHam.visible = true; flyingHam.position.set(hx, hy, hz); flyingHam.rotation.set(t * 9, t * 7, t * 5); }
    setOrthoShot(camera, hx, hy * 0.65, hz, 540, 125, 390);
    return;
   }
   // Shot 5 (10.6–15.4s): Localized stylized 3D snowy Nabban hill + yellow & blue snow cannon impact!
   if (t < 15.4) {
    const u = (t - 10.6) / 4.8;
    const o = nabban.origin;
    once('l5', () => {
     nabban.root.visible = true;
     if (flyingHam) flyingHam.visible = true;
     if (ui) { ui.caption.textContent = 'Rakt mot snökanonen på Nabban!'; }
    });
    const hitT = 0.36;
    if (u < hitT) {
     const k = u / hitT;
     if (flyingHam) {
      flyingHam.position.set(o.x + lerp(-190, 20, k), o.y + lerp(225, 82, k), o.z + lerp(165, 2, k));
      flyingHam.rotation.set(k * 16, k * 12, k * 7);
     }
     nabban.updateJet(dt, now || t * 1000, 1, 0);
     nabban.cannon.rotation.set(0, 0, 0);
     setOrthoShot(camera, o.x, o.y + 72, o.z, 340, 130, 175);
    } else {
     const after = (u - hitT) / (1 - hitT);
     if (!flags.hit) {
      flags.hit = true; audio?.impact(); audio?.sputter();
      if (flyingHam) flyingHam.visible = false;
      if (ui) { ui.caption.textContent = '*DONK!* ... putt-putt-pttt ... snökanonen stannar!'; ui.flash.style.opacity = '0.75'; }
     }
     if (ui && after > 0.08) ui.flash.style.opacity = '0';
     const jitter = Math.sin(after * 55) * 0.14 * Math.exp(-after * 3.8);
     nabban.cannon.rotation.set(jitter, 0, jitter * 1.4);
     const jetPower = Math.max(0, 1 - after * 1.55);
     nabban.updateJet(dt, now || t * 1000, jetPower, after);
     setOrthoShot(camera, o.x + Math.sin(after * 45) * 14 * Math.exp(-after * 4), o.y + 72, o.z, lerp(310, 390, after), 120, 185);
    }
    return;
   }
   enterSaved(); return;
  }

  if (phase === 'saved') {
   const warm = smooth((elapsed - 1.0) / 3.2);
   applySunriseLighting(scene, sun, hemi, warm);
   if (elapsed >= 1.3 && !flags.music) {
    flags.music = true; audio?.sunriseHymn();
    if (mainAudio) { mainAudio.volume = 0.24; mainAudio.play?.().catch?.(() => {}); }
    if (ui) { ui.caption.textContent = `Dan: “${FINAL_SHOT_DIALOGUES.saved[0]}”`; ui.nextBtn.textContent = 'Nästa →'; ui.nextBtn.hidden = false; }
   }
   // Celebratory jumps right on the roof beside the cannon!
   if (dan?.root) dan.root.position.y = danRoof.y + Math.abs(Math.sin(elapsed * 5.2)) * 5.5;
   if (joints?.armR) joints.armR.rotation.z = 2.35 + Math.sin(elapsed * 8) * 0.25;
   if (joints?.armL) joints.armL.rotation.z = -2.35 - Math.sin(elapsed * 8) * 0.25;
   if (avatar) avatar.position.y = plrRoof.y + Math.abs(Math.sin(elapsed * 5.6 + 0.8)) * 5.0;
   cannon?.update?.(now || elapsed * 1000);
   setOrthoShot(camera, roof.x - 18, roof.y + 18, roof.z - 12, lerp(330, 385, smooth(elapsed / 5)), 120, 295);
   return;
  }

  if (phase === 'flyover') {
   const dur = FLYOVER_SHOTS[FLYOVER_SHOTS.length - 1].end;
   if (elapsed >= dur) { finishToVictory(); return; }
   const idx = FLYOVER_SHOTS.findIndex(s => elapsed >= s.start && elapsed < s.end);
   const sh = FLYOVER_SHOTS[idx >= 0 ? idx : FLYOVER_SHOTS.length - 1];
   const u = smooth((elapsed - sh.start) / Math.max(0.01, sh.end - sh.start));
   if (flags.shot !== idx) { flags.shot = idx; if (ui) ui.caption.textContent = sh.caption; }
   if (ui) {
    const edge = Math.min((elapsed - sh.start) / (sh.end - sh.start), (sh.end - elapsed) / (sh.end - sh.start));
    ui.fade.style.opacity = edge < 0.08 && idx > 0 ? String(clamp(1 - edge / 0.08) * 0.7) : '0';
    if (elapsed > 11.5) ui.sleighBanner.classList?.add?.('vc-show');
   }
   const cx = lerp(sh.xA, sh.xB, u), cz = lerp(sh.zA, sh.zB, u);
   if (sleigh) {
    sleigh.root.visible = true;
    const su = elapsed / dur;
    sleigh.root.position.set(lerp(-650, 3050, su), 235 + Math.sin(elapsed * 2.2) * 16, lerp(620, 1550, su) - 180);
    sleigh.root.rotation.y = -0.36;
   }
   if (dan?.root) dan.root.position.y = danRoof.y;
   if (avatar) avatar.position.y = plrRoof.y;
   cannon?.update?.(now || elapsed * 1000);
   setOrthoShot(camera, cx, 30, cz, lerp(sh.spanA, sh.spanB, u), sh.ang, 420);
  }
 }
 function dispose() { cleanupFx(); detachUI(); audio?.dispose(); audio = null; }
 return { startPrep, fire, skip, update, dispose, get phase() { return phase; }, get active() { return phase !== 'idle' && phase !== 'victory'; }, get flyoverDuration() { return FLYOVER_SHOTS[FLYOVER_SHOTS.length - 1].end; } };
}
