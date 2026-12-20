/* Juljakten i Alfta — v3.66: Grand finale ("Julen är räddad!").
   Player-triggered final shot ("SKJUT!"), frozen julskinka launch cinematic
   connecting to Nabban's intro snow cannon, sunrise & calm-snow transition,
   20.5s Alfta flyover with Santa's sleigh, and premium Victory screen. */

import { FAMILY_HOUSE_LOC } from './ham-cannon-v1.js';

const css = `
#julVictoryCine{position:fixed;inset:0;z-index:10030;pointer-events:none;font:15px/1.45 system-ui,sans-serif;color:#fff4df;display:flex;flex-direction:column;justify-content:space-between}
#julVictoryCine[hidden]{display:none!important}
#julVictoryCine .vc-bar{height:clamp(36px,7.5vh,68px);background:linear-gradient(180deg,#08131ce6,#08131c88);display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,3vw,30px);pointer-events:auto}
#julVictoryCine .vc-bar.vc-bottom{background:linear-gradient(0deg,#08131cf0,#08131c80);justify-content:center;flex-direction:column;gap:8px;min-height:clamp(62px,13vh,108px);padding:10px 20px;text-align:center}
#julVictoryCine .vc-tag{font:750 12px/1 system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#f3d28f}
#julVictoryCine .vc-skip{appearance:none;cursor:pointer;background:#10222dcc;color:#fff4df;border:1px solid #f0d7a066;border-radius:9px;padding:8px 14px;font:700 13px/1 system-ui,sans-serif;touch-action:manipulation}
#julVictoryCine .vc-skip:hover{background:#1c3a4a}
#julVictoryCine .vc-caption{max-width:820px;font-size:clamp(15px,2.2vw,20px);font-weight:650;color:#fff8ea;text-shadow:0 2px 10px #000}
#julVictoryCine .vc-prep{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:12px;margin:auto 16px 6vh;padding:18px 24px;background:linear-gradient(145deg,#183033eb,#0d1e26eb);border:1.5px solid #e9c983aa;border-radius:18px;box-shadow:0 16px 50px #000a;max-width:520px;align-self:center;text-align:center}
#julVictoryCine .vc-prep-quote{font-size:clamp(18px,2.5vw,23px);font-weight:700;color:#fff8e6;margin:0}
#julVictoryCine .vc-fire{appearance:none;cursor:pointer;min-width:220px;min-height:60px;padding:14px 36px;border-radius:14px;border:2px solid #ffe49c;background:linear-gradient(180deg,#d83c3c,#9e1c24);color:#fff9e6;font:900 clamp(22px,3vw,28px)/1 system-ui,sans-serif;letter-spacing:.08em;box-shadow:0 5px 0 #550e15,0 10px 28px #ff543d55;touch-action:manipulation;animation:vc-pulse 1.3s ease-in-out infinite}
#julVictoryCine .vc-fire:hover{transform:translateY(-2px);background:linear-gradient(180deg,#e94b45,#b0222a)}
#julVictoryCine .vc-fire:active{transform:translateY(3px);box-shadow:0 2px 0 #550e15}
@keyframes vc-pulse{0%,100%{box-shadow:0 5px 0 #550e15,0 10px 28px #ff624255}50%{box-shadow:0 5px 0 #550e15,0 10px 38px #ffbb55aa}}
#julVictoryCine .vc-card{position:fixed;inset:0;z-index:1;display:grid;place-items:center;padding:16px;background:#0a1924;pointer-events:auto;overflow:hidden}
#julVictoryCine .vc-card img.vc-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.88;transition:transform 4s ease-out}
#julVictoryCine .vc-card.vc-shaking img.vc-art{animation:vc-shake .55s ease-out}
@keyframes vc-shake{0%,100%{transform:none}15%{transform:translate(-14px,8px) rotate(-.6deg)}35%{transform:translate(13px,-9px) rotate(.6deg)}55%{transform:translate(-8px,5px)}75%{transform:translate(6px,-4px)}}
#julVictoryCine .vc-impact-ham{position:absolute;width:110px;height:78px;border-radius:50%;background:radial-gradient(circle at 38% 35%,#e8a293,#b45a4f 58%,#7b332c);border:3px solid #f7ebd4;box-shadow:0 8px 30px #0009,inset 0 0 18px #e4f2ff88;transform:translate(-50%,-50%);display:none}
#julVictoryCine .vc-impact-ham::after{content:'✦';position:absolute;right:10px;top:6px;color:#fff7d0;font-size:20px}
#julVictoryCine .vc-smoke{position:absolute;left:50%;top:44%;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,#f3f7f9e6 0%,#d8e2e8b0 45%,transparent 72%);transform:translate(-50%,-50%) scale(0);opacity:0;pointer-events:none}
#julVictoryCine .vc-smoke.vc-puff{animation:vc-puff 2.2s ease-out forwards}
@keyframes vc-puff{0%{transform:translate(-50%,-50%) scale(.15);opacity:0}20%{opacity:.95}100%{transform:translate(-50%,-72%) scale(2.1);opacity:0}}
#julVictoryCine .vc-sleigh-banner{position:fixed;right:24px;top:clamp(54px,11vh,92px);width:min(240px,42vw);aspect-ratio:16/9;border-radius:14px;overflow:hidden;border:1.5px solid #f3d28f99;box-shadow:0 12px 34px #0008;opacity:0;transform:translateY(-8px);transition:opacity .7s ease,transform .7s ease;pointer-events:none}
#julVictoryCine .vc-sleigh-banner.vc-show{opacity:1;transform:none}
#julVictoryCine .vc-sleigh-banner img{width:100%;height:100%;object-fit:cover;display:block}
#julVictoryCine .vc-fade{position:fixed;inset:0;background:#07121b;pointer-events:none;opacity:0;transition:opacity .35s ease;z-index:2}
#julVictoryCine .vc-flash{position:fixed;inset:0;background:radial-gradient(circle at 50% 48%,#fff9d8,#ffcf7866 55%,transparent 75%);pointer-events:none;opacity:0;transition:opacity .2s ease;z-index:3}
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
 cannon: new URL('../intro-v1/assets/cannon.webp', import.meta.url).href,
 dawn: new URL('../intro-v1/assets/dawn.webp', import.meta.url).href,
 sleigh: new URL('../intro-v1/assets/sleigh.webp', import.meta.url).href
};

/* Warm winter sunrise palette — keeps Alfta covered in snow under golden morning light. */
export function applySunriseLighting(scene, sun, hemi, blend = 1) {
 const t = Math.max(0, Math.min(1, blend));
 const lerp = (a, b) => a + (b - a) * t;
 if (scene?.background?.setRGB) {
  scene.background.setRGB(lerp(0.863, 0.99), lerp(0.906, 0.84), lerp(0.929, 0.69));
 }
 if (sun) {
  sun.color?.setRGB?.(lerp(1.0, 1.0), lerp(0.902, 0.80), lerp(0.776, 0.54));
  sun.intensity = lerp(2.4, 2.95);
  sun.position?.set?.(lerp(-500, 920), lerp(900, 410), lerp(400, -280));
 }
 if (hemi) {
  hemi.color?.setRGB?.(lerp(1.0, 1.0), lerp(1.0, 0.90), lerp(1.0, 0.78));
  hemi.groundColor?.setRGB?.(lerp(0.51, 0.66), lerp(0.57, 0.58), lerp(0.61, 0.52));
  hemi.intensity = lerp(1.65, 1.85);
 }
}

function makeFinaleAudio() {
 let ctx = null, musicTimer = null;
 const ensure = () => {
  try {
   if (typeof window === 'undefined') return null;
   const AC = window.AudioContext || window.webkitAudioContext;
   if (!AC) return null;
   if (!ctx) ctx = new AC();
   if (ctx.state === 'suspended') ctx.resume().catch(() => {});
   return ctx;
  } catch { return null; }
 };
 const tone = (freq, dur, type = 'triangle', gain = 0.08, delay = 0, slideTo = null) => {
  const c = ensure(); if (!c) return;
  try {
   const t = c.currentTime + delay;
   const o = c.createOscillator(), g = c.createGain();
   o.type = type; o.frequency.setValueAtTime(freq, t);
   if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
   g.gain.setValueAtTime(gain, t);
   g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   o.connect(g).connect(c.destination);
   o.start(t); o.stop(t + dur + 0.03);
  } catch {}
 };
 const noise = (dur = 0.25, freq = 900, gain = 0.12, delay = 0) => {
  const c = ensure(); if (!c) return;
  try {
   const len = Math.max(2, Math.floor(c.sampleRate * dur));
   const buf = c.createBuffer(1, len, c.sampleRate);
   const d = buf.getChannelData(0);
   for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
   const src = c.createBufferSource(); src.buffer = buf;
   const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.7;
   const g = c.createGain(); g.gain.setValueAtTime(gain, c.currentTime + delay);
   g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
   src.connect(f).connect(g).connect(c.destination);
   src.start(c.currentTime + delay);
  } catch {}
 };
 return {
  rattle: () => { tone(110, 0.22, 'sawtooth', 0.035, 0, 160); noise(0.14, 420, 0.06); },
  charge: () => { tone(160, 1.8, 'triangle', 0.07, 0, 680); },
  launch: () => {
   tone(170, 0.36, 'sawtooth', 0.11, 0, 48);
   tone(320, 0.55, 'sine', 0.09, 0.04, 1180);
   noise(0.45, 580, 0.15);
  },
  whoosh: () => noise(0.65, 1150, 0.07),
  impact: () => {
   tone(140, 0.25, 'triangle', 0.12, 0, 42);
   tone(620, 0.14, 'square', 0.06, 0.02, 240);
   noise(0.35, 650, 0.14);
  },
  sputter: () => {
   [0, 0.24, 0.50, 0.80, 1.18].forEach((d, i) => {
    tone(140 - i * 16, 0.14, 'sawtooth', 0.055 * (1 - i * 0.14), d, 68);
    noise(0.12, 460 - i * 50, 0.055, d);
   });
  },
  sunriseHymn: () => {
   // Gentle, heartwarming original Christmas bell progression
   const chords = [
    [261.63, 329.63, 392.00, 523.25],
    [293.66, 349.23, 440.00, 587.33],
    [329.63, 392.00, 493.88, 659.25],
    [261.63, 329.63, 392.00, 523.25]
   ];
   chords.forEach((ch, ci) => {
    ch.forEach((hz, ni) => tone(hz, 1.7, ni === 3 ? 'sine' : 'triangle', ni === 3 ? 0.055 : 0.036, ci * 1.35 + ni * 0.06));
   });
  },
  stopMusic: () => { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  dispose: () => { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } try { ctx?.close?.().catch?.(() => {}); } catch {} ctx = null; }
 };
}

function makeFlyingHamMesh(T) {
 const g = new T.Group(); g.name = 'flying-julskinka';
 const body = new T.Mesh(
  new T.SphereGeometry(1, 18, 14),
  new T.MeshStandardMaterial({ color: '#c47263', roughness: 0.45 })
 );
 body.scale.set(14, 18, 13.5);
 g.add(body);
 const frost = new T.Mesh(
  new T.SphereGeometry(1, 12, 10),
  new T.MeshStandardMaterial({ color: '#eef7ff', transparent: true, opacity: 0.35, roughness: 0.25 })
 );
 frost.scale.set(14.6, 18.6, 14.1);
 g.add(frost);
 const tie = new T.Mesh(new T.SphereGeometry(3, 8, 6), new T.MeshStandardMaterial({ color: '#f6f2e8' }));
 tie.position.y = 18.5;
 g.add(tie);
 return g;
}

/* Stylized Santa & sleigh silhouette with reindeer team & glowing Rudolph nose. */
function makeSantaSleigh(T) {
 const g = new T.Group(); g.name = 'santa-sleigh';
 const mRed = new T.MeshStandardMaterial({ color: '#b8252d', roughness: 0.45 });
 const mGold = new T.MeshStandardMaterial({ color: '#efc66a', metalness: 0.55, roughness: 0.3 });
 const mDark = new T.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.85 });
 const mWhite = new T.MeshStandardMaterial({ color: '#f7f5ee', roughness: 0.7 });
 const mGlow = new T.MeshBasicMaterial({ color: '#ff3b30' });
 // Sleigh hull & runners
 const hull = new T.Mesh(new T.BoxGeometry(36, 14, 18), mRed); hull.position.set(0, 10, 0); g.add(hull);
 const back = new T.Mesh(new T.BoxGeometry(10, 22, 18), mRed); back.position.set(-15, 18, 0); g.add(back);
 const trim = new T.Mesh(new T.BoxGeometry(38, 2.6, 20), mGold); trim.position.set(0, 17, 0); g.add(trim);
 for (const sz of [-8, 8]) {
  const runner = new T.Mesh(new T.BoxGeometry(44, 2.2, 2.2), mGold); runner.position.set(2, 1, sz); g.add(runner);
 }
 // Santa seated inside
 const santa = new T.Mesh(new T.SphereGeometry(7.5, 10, 8), mRed); santa.position.set(-2, 22, 0); g.add(santa);
 const head = new T.Mesh(new T.SphereGeometry(4.8, 10, 8), new T.MeshStandardMaterial({ color: '#f0c4a2' })); head.position.set(-1, 31, 0); g.add(head);
 const beard = new T.Mesh(new T.SphereGeometry(4.2, 8, 6), mWhite); beard.position.set(2.5, 29, 0); g.add(beard);
 const hat = new T.Mesh(new T.ConeGeometry(4.6, 11, 8), mRed); hat.position.set(-2, 39, 0); hat.rotation.z = 0.25; g.add(hat);
 const pom = new T.Mesh(new T.SphereGeometry(1.7, 6, 4), mWhite); pom.position.set(-3.4, 44, 0); g.add(pom);
 // Gift sack
 const sack = new T.Mesh(new T.SphereGeometry(8.5, 10, 8), new T.MeshStandardMaterial({ color: '#9c6e44', roughness: 0.9 })); sack.position.set(-12, 20, 0); g.add(sack);
 // Pair of reindeer + Rudolph!
 const reins = [];
 for (let r = 0; r < 2; r++) {
  const rx = 44 + r * 30;
  const deer = new T.Group(); deer.position.set(rx, 8, 0); g.add(deer);
  const body = new T.Mesh(new T.BoxGeometry(18, 9, 8), mDark); deer.add(body);
  const neck = new T.Mesh(new T.BoxGeometry(5, 10, 5), mDark); neck.position.set(8, 7, 0); deer.add(neck);
  const nose = new T.Mesh(new T.SphereGeometry(1.9, 6, 4), r === 1 ? mGlow : mDark); nose.position.set(12.2, 10, 0); deer.add(nose);
  reins.push(deer);
 }
 return { root: g, reins };
}

function getDanJoints(danRoot) {
 return {
  armL: danRoot?.getObjectByName?.('Left arm') || null,
  armR: danRoot?.getObjectByName?.('Right arm') || null,
  torso: danRoot?.getObjectByName?.('Torso') || null
 };
}

function saveCamera(camera) {
 return {
  pos: camera.position.clone(),
  quat: camera.quaternion.clone(),
  left: camera.left, right: camera.right,
  top: camera.top, bottom: camera.bottom,
  near: camera.near, far: camera.far
 };
}
function restoreCamera(camera, snap) {
 if (!snap) return;
 camera.position.copy(snap.pos);
 camera.quaternion.copy(snap.quat);
 camera.left = snap.left; camera.right = snap.right;
 camera.top = snap.top; camera.bottom = snap.bottom;
 camera.near = snap.near; camera.far = snap.far;
 camera.updateProjectionMatrix?.();
 camera.updateMatrixWorld?.();
}

function setOrthoShot(camera, cx, cy, cz, span, angleX = 120, distY = 420) {
 const ww = (typeof window !== 'undefined' && window.innerWidth) || 1280;
 const hh = (typeof window !== 'undefined' && window.innerHeight) || 720;
 const aspect = ww / Math.max(1, hh);
 camera.left = -span * aspect / 2;
 camera.right = span * aspect / 2;
 camera.top = span / 2;
 camera.bottom = -span / 2;
 camera.near = -2500;
 camera.far = 7500;
 camera.position.set(cx + angleX, cy + distY, cz + distY * 1.15);
 camera.lookAt(cx, cy, cz);
 camera.updateProjectionMatrix?.();
 camera.updateMatrixWorld?.();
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
   <div class="vc-flash"></div>
   <div class="vc-fade"></div>
   <div class="vc-card" hidden>
    <img class="vc-art" alt="Snökanonen på Nabban" src="${ASSETS.cannon}">
    <div class="vc-impact-ham"></div>
    <div class="vc-smoke"></div>
   </div>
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
  card: root.querySelector('.vc-card'),
  impactHam: root.querySelector('.vc-impact-ham'),
  smoke: root.querySelector('.vc-smoke'),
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
  scr = document.createElement('div');
  scr.id = 'julVictoryScreen';
  scr.setAttribute('role', 'dialog');
  scr.setAttribute('aria-modal', 'true');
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
   <div class="vs-thanks">
    <b>Ett stort och varmt tack till alla lokala företag i Alfta:</b>
    ${businesses}
   </div>
   <button type="button" class="vs-btn" data-continue>${VICTORY_TEXT.cta}</button>
  </section>`;
 scr.hidden = false;
 const btn = scr.querySelector('[data-continue]');
 const close = () => { scr.hidden = true; onContinue(); };
 btn?.addEventListener?.('click', close, { once: true });
 btn?.focus?.({ preventScroll: true });
 return { close, element: scr };
}

/* -------------------------------------------------------------------------
 * Alfta flyover shots (20.5 s total — 15–25 s window).
 * Visits recognizable town landmarks + Bobo & Gnuttarna + Santa's sleigh.
 * ------------------------------------------------------------------------- */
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
 let flyingHam = null, sleigh = null, puffs = null, pPos = null, pVel = null, pAge = null;
 let savedStep = 0, flags = {};
 const PCOUNT = 95;
 const roof = FAMILY_HOUSE_LOC.roofPos;

 const onFireClick = () => fire();
 const onSkipClick = () => skip();
 const onNextClick = () => {
  if (phase !== 'saved') return;
  if (savedStep === 0) {
   savedStep = 1;
   if (ui) {
    ui.caption.textContent = `Dan: “${FINAL_SHOT_DIALOGUES.saved[1]}”`;
    ui.nextBtn.textContent = 'Se Alfta från ovan →';
   }
  } else {
   enterFlyover();
  }
 };

 function spawnPuff(ox, oy, oz, count = 42, speed = 165) {
  if (!pPos || !pVel || !pAge) return;
  for (let i = 0; i < count; i++) {
   const k = Math.floor(Math.random() * PCOUNT);
   pPos[k * 3] = ox + (Math.random() - 0.5) * 40;
   pPos[k * 3 + 1] = oy + Math.random() * 14;
   pPos[k * 3 + 2] = oz + (Math.random() - 0.5) * 40;
   pVel[k * 3] = (Math.random() - 0.5) * speed * 1.4;
   pVel[k * 3 + 1] = 60 + Math.random() * speed;
   pVel[k * 3 + 2] = (Math.random() - 0.5) * speed * 1.4;
   pAge[k] = 0.01;
  }
 }

 function ensureFx() {
  if (!flyingHam) { flyingHam = makeFlyingHamMesh(T); flyingHam.visible = false; scene.add(flyingHam); }
  if (!sleigh) { sleigh = makeSantaSleigh(T); sleigh.root.visible = false; scene.add(sleigh.root); }
  if (!puffs) {
   pPos = new Float32Array(PCOUNT * 3); pVel = new Float32Array(PCOUNT * 3); pAge = new Float32Array(PCOUNT);
   const g = new T.BufferGeometry();
   g.setAttribute('position', new T.BufferAttribute(pPos, 3).setUsage?.(T.DynamicDrawUsage) || new T.BufferAttribute(pPos, 3));
   puffs = new T.Points(g, new T.PointsMaterial({ color: '#fff7ea', size: 9, transparent: true, opacity: 0.92, depthWrite: false, sizeAttenuation: false }));
   puffs.frustumCulled = false;
   scene.add(puffs);
  }
 }

 function cleanupFx() {
  if (flyingHam) { scene.remove(flyingHam); flyingHam = null; }
  if (sleigh) { scene.remove(sleigh.root); sleigh = null; }
  if (puffs) { scene.remove(puffs); puffs = null; }
  pPos = pVel = pAge = null;
 }

 function detachUI() {
  if (!ui) return;
  ui.fireBtn?.removeEventListener?.('click', onFireClick);
  ui.skipBtn?.removeEventListener?.('click', onSkipClick);
  ui.nextBtn?.removeEventListener?.('click', onNextClick);
  ui.card.hidden = true;
  ui.prepBox.hidden = true;
  ui.nextBtn.hidden = true;
  ui.sleighBanner.classList?.remove?.('vc-show');
  ui.root.hidden = true;
 }

 function placeActorsAtRoof() {
  if (cannon) {
   cannon.root.visible = true;
   cannon.root.position.set(roof.x, roof.y, roof.z);
   cannon.root.rotation.set(0, 0.55, 0);
   cannon.setBuildProgress(1);
   cannon.setLightsOn(1);
  }
  if (dan?.root) {
   dan.root.visible = true;
   dan.root.position.set(FAMILY_HOUSE_LOC.danWaitPos.x, 0, FAMILY_HOUSE_LOC.danWaitPos.z);
   dan.root.rotation.y = 0.25;
  }
  if (avatar) {
   avatar.position.set(FAMILY_HOUSE_LOC.playerSpot.x, 0, FAMILY_HOUSE_LOC.playerSpot.z);
  }
 }

 function finishToVictory() {
  phase = 'victory';
  applySunriseLighting(scene, sun, hemi, 1);
  if (snowPoints) snowPoints.visible = false;
  if (cannon?.parts?.gHam) cannon.parts.gHam.visible = true; // Keep charming display model after victory
  placeActorsAtRoof();
  cleanupFx();
  restoreCamera(camera, camSnap);
  detachUI();
  audio?.dispose(); audio = null;
  if (mainAudio) { mainAudio.volume = 0.30; mainAudio.play?.().catch?.(() => {}); }
  if (!victoryFired) {
   victoryFired = true;
   onVictory();
  }
  showVictoryScreen(missions, () => {
   phase = 'idle';
   onExplore();
  });
 }

 function enterSaved() {
  phase = 'saved'; elapsed = 0; savedStep = 0; flags = {};
  if (ui) {
   ui.card.hidden = true;
   ui.prepBox.hidden = true;
   ui.tag.textContent = 'Julen är räddad!';
   ui.caption.textContent = '';
   ui.skipBtn.hidden = false;
   ui.nextBtn.hidden = true;
   ui.fade.style.opacity = '0';
  }
  if (snowPoints) snowPoints.visible = false;
  placeActorsAtRoof();
  if (flyingHam) flyingHam.visible = false;
  setOrthoShot(camera, roof.x - 35, 42, roof.z - 55, 340, 120, 320);
 }

 function enterFlyover() {
  phase = 'flyover'; elapsed = 0; flags = {};
  applySunriseLighting(scene, sun, hemi, 1);
  if (ui) {
   ui.card.hidden = true;
   ui.prepBox.hidden = true;
   ui.nextBtn.hidden = true;
   ui.tag.textContent = 'Alfta i morgonsol';
   ui.caption.textContent = FLYOVER_SHOTS[0].caption;
   ui.skipBtn.hidden = false;
   ui.fade.style.opacity = '0';
  }
  if (sleigh) sleigh.root.visible = true;
 }

 function startPrep() {
  if (phase !== 'idle') return false;
  phase = 'prep'; elapsed = 0; victoryFired = false; flags = {};
  camSnap = saveCamera(camera);
  joints = getDanJoints(dan?.root);
  ensureFx();
  placeActorsAtRoof();
  audio = makeFinaleAudio();
  ui = ensureCineUI();
  if (ui) {
   ui.tag.textContent = 'Sista skottet';
   ui.caption.textContent = '';
   ui.prepBox.hidden = false;
   ui.skipBtn.hidden = true;
   ui.card.hidden = true;
   ui.nextBtn.hidden = true;
   ui.fade.style.opacity = '0';
   ui.flash.style.opacity = '0';
   ui.sleighBanner.classList?.remove?.('vc-show');
   ui.root.hidden = false;
   ui.fireBtn.addEventListener('click', onFireClick);
   ui.skipBtn.addEventListener('click', onSkipClick);
   ui.nextBtn.addEventListener('click', onNextClick);
   ui.fireBtn?.focus?.({ preventScroll: true });
  }
  setOrthoShot(camera, roof.x - 20, 52, roof.z - 30, 370, 120, 305);
  return true;
 }

 function fire() {
  if (phase !== 'prep') return false;
  phase = 'launch'; elapsed = 0; flags = {};
  if (mainAudio) { try { mainAudio.pause?.(); } catch {} }
  if (ui) {
   ui.prepBox.hidden = true;
   ui.skipBtn.hidden = false;
   ui.tag.textContent = 'Avfyrning!';
   ui.caption.textContent = 'Håll i hatten...';
  }
  return true;
 }

 function skip() {
  if (phase === 'idle' || phase === 'prep' || phase === 'victory') return;
  if (phase === 'launch') { enterSaved(); return; }
  if (phase === 'saved') { enterFlyover(); return; }
  if (phase === 'flyover') { finishToVictory(); }
 }

 function once(k, fn) { if (!flags[k]) { flags[k] = true; fn(); } }

 function update(dt = 0.016, now = 0) {
  if (phase === 'idle' || phase === 'victory') return;
  elapsed += Math.max(0, dt);

  // Update snow/smoke particles
  if (puffs && pPos && pVel && pAge) {
   for (let i = 0; i < PCOUNT; i++) {
    if (pAge[i] <= 0) continue;
    pAge[i] += dt;
    const k = i * 3;
    pVel[k + 1] -= 180 * dt;
    pPos[k] += pVel[k] * dt;
    pPos[k + 1] += pVel[k + 1] * dt;
    pPos[k + 2] += pVel[k + 2] * dt;
    if (pPos[k + 1] < 0) pAge[i] = 0;
   }
   puffs.geometry.attributes.position.needsUpdate = true;
  }

  if (phase === 'prep') {
   cannon?.update?.(now || elapsed * 1000);
   return;
  }

  if (phase === 'launch') {
   const t = elapsed;
   // Shot 1 (0–2.8s): Hero close-up of the frosted julskinka
   if (t < 2.8) {
    once('l1', () => { ui && (ui.caption.textContent = 'En enda fryst julskinka. Nu avgörs allt!'); });
    setOrthoShot(camera, roof.x, roof.y + 62, roof.z + 8, 130, 85 + t * 18, 120);
    cannon?.update?.(now || elapsed * 1000);
    return;
   }
   // Shot 2 (2.8–5.6s): Dramatic rattle & flashing lights
   if (t < 5.6) {
    once('l2', () => { ui && (ui.caption.textContent = 'Julskinkekanon 3000 laddar upp...'); audio?.charge(); });
    const rt = Math.floor(t * 6);
    if (rt > (flags.rt || -1)) { flags.rt = rt; audio?.rattle(); }
    if (cannon) {
     const wob = Math.sin(t * 48) * 0.065;
     cannon.root.rotation.set(wob, 0.55 + Math.cos(t * 42) * 0.05, wob * 1.1);
     cannon.setLightsOn((Math.sin(t * 28) > 0) ? 1 : 0.2);
    }
    setOrthoShot(camera, roof.x - 10, roof.y + 38, roof.z - 25, 295, -90, 260);
    return;
   }
   // Shot 3 (5.6–7.4s): Cartoon launch BOOM!
   if (t < 7.4) {
    const u = (t - 5.6) / 1.8;
    once('l3', () => {
     audio?.launch();
     spawnPuff(roof.x, roof.y + 65, roof.z, 68, 220);
     if (ui) { ui.caption.textContent = 'KA-TJOFF!!'; ui.flash.style.opacity = '0.85'; }
     if (cannon?.parts?.gHam) cannon.parts.gHam.visible = false;
     if (flyingHam) flyingHam.visible = true;
    });
    if (ui && t > 5.85) ui.flash.style.opacity = '0';
    if (cannon) cannon.root.rotation.set(-0.22 * Math.exp(-u * 4), 0.55, 0);
    if (flyingHam) {
     flyingHam.position.set(lerp(roof.x, roof.x + 280, u), roof.y + 72 + u * 440, lerp(roof.z, roof.z + 120, u));
     flyingHam.rotation.set(u * 14, u * 10, u * 6);
    }
    setOrthoShot(camera, roof.x + u * 120, roof.y + 80 + u * 180, roof.z + u * 50, lerp(280, 440, u), 120, 310);
    return;
   }
   // Shot 4 (7.4–11.2s): Tracking spinning julskinka high above recognizable Alfta!
   if (t < 11.2) {
    const u = (t - 7.4) / 3.8;
    once('l4', () => { audio?.whoosh(); ui && (ui.caption.textContent = 'Där flyger den över Alfta!'); });
    const hx = lerp(120, 2150, u);
    const hz = lerp(-50, 720, u);
    const hy = 310 + Math.sin(u * Math.PI) * 260;
    if (flyingHam) {
     flyingHam.visible = true;
     flyingHam.position.set(hx, hy, hz);
     flyingHam.rotation.set(t * 9, t * 7, t * 5);
    }
    setOrthoShot(camera, hx, hy * 0.65, hz, 540, 120, 390);
    return;
   }
   // Shot 5 (11.2–14.2s): Nabban intro cannon impact + sputter + cartoon smoke!
   if (t < 14.2) {
    const u = (t - 11.2) / 3.0;
    once('l5', () => {
     if (flyingHam) flyingHam.visible = false;
     if (ui) {
      ui.card.hidden = false;
      ui.card.classList?.remove?.('vc-shaking');
      ui.smoke.classList?.remove?.('vc-puff');
      ui.impactHam.style.display = 'block';
      ui.caption.textContent = 'Rakt mot snökanonen på Nabban!';
     }
    });
    if (ui && u < 0.35) {
     ui.impactHam.style.left = lerp(14, 51, u / 0.35) + '%';
     ui.impactHam.style.top = lerp(18, 46, u / 0.35) + '%';
     ui.impactHam.style.transform = `translate(-50%,-50%) rotate(${u * 900}deg)`;
    }
    if (u >= 0.35 && !flags.hit) {
     flags.hit = true;
     audio?.impact();
     audio?.sputter();
     if (ui) {
      ui.impactHam.style.display = 'none';
      ui.card.classList?.add?.('vc-shaking');
      ui.smoke.classList?.add?.('vc-puff');
      ui.caption.textContent = '*DONK!* ... putt-putt-pttt ... snökanonen stannar!';
     }
    }
    return;
   }
   enterSaved();
   return;
  }

  if (phase === 'saved') {
   // Brief silence (0–1.3s), then sunrise warmth & heartwarming Christmas music!
   const warm = smooth((elapsed - 1.0) / 3.2);
   applySunriseLighting(scene, sun, hemi, warm);
   if (elapsed >= 1.3 && !flags.music) {
    flags.music = true;
    audio?.sunriseHymn();
    if (mainAudio) { mainAudio.volume = 0.24; mainAudio.play?.().catch?.(() => {}); }
    if (ui) {
     ui.caption.textContent = `Dan: “${FINAL_SHOT_DIALOGUES.saved[0]}”`;
     ui.nextBtn.textContent = 'Nästa →';
     ui.nextBtn.hidden = false;
    }
   }
   // Celebratory waving/hopping!
   if (dan?.root) dan.root.position.y = Math.abs(Math.sin(elapsed * 5.2)) * 5.5;
   if (joints?.armR) { joints.armR.rotation.z = 2.35 + Math.sin(elapsed * 8) * 0.25; }
   if (joints?.armL) { joints.armL.rotation.z = -2.35 - Math.sin(elapsed * 8) * 0.25; }
   if (avatar) avatar.position.y = Math.abs(Math.sin(elapsed * 5.6 + 0.8)) * 5;
   cannon?.update?.(now || elapsed * 1000);
   setOrthoShot(camera, roof.x - 35, 42, roof.z - 55, lerp(340, 390, smooth(elapsed / 5)), 120, 320);
   return;
  }

  if (phase === 'flyover') {
   const dur = FLYOVER_SHOTS[FLYOVER_SHOTS.length - 1].end;
   if (elapsed >= dur) { finishToVictory(); return; }
   const idx = FLYOVER_SHOTS.findIndex(s => elapsed >= s.start && elapsed < s.end);
   const sh = FLYOVER_SHOTS[idx >= 0 ? idx : FLYOVER_SHOTS.length - 1];
   const u = smooth((elapsed - sh.start) / Math.max(0.01, sh.end - sh.start));
   if (flags.shot !== idx) {
    flags.shot = idx;
    if (ui) ui.caption.textContent = sh.caption;
   }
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
   if (dan?.root) dan.root.position.y = 0;
   if (avatar) avatar.position.y = 0;
   cannon?.update?.(now || elapsed * 1000);
   setOrthoShot(camera, cx, 30, cz, lerp(sh.spanA, sh.spanB, u), sh.ang, 420);
  }
 }

 function dispose() {
  cleanupFx();
  detachUI();
  audio?.dispose(); audio = null;
 }

 return {
  startPrep, fire, skip, update, dispose,
  get phase() { return phase; },
  get active() { return phase !== 'idle' && phase !== 'victory'; },
  get flyoverDuration() { return FLYOVER_SHOTS[FLYOVER_SHOTS.length - 1].end; }
 };
}
