/* Juljakten i Alfta — v3.76: Tactile Foley SFX Library & Winter Ambience.
   - 36 original pre-rendered Foley clips (wood, paper, cardboard, glass, ceramic,
     snow, sizzle, brass bell, fabric, brush, winter breeze).
   - Lazy-loaded per sound (0 startup downloads), OGG with MP3 fallback (Safari/iOS).
   - Single shared AudioContext via window.__julAudio (strict persistent mute).
   - Organic pitch/gain variation, per-sound cooldowns, max-voice limiter (prevents clipping).
   - Preserves all 16 approved soundtracks and overworld footsteps untouched. */

export const SFX_ASSETS = {
 'ui-tap':         { ogg: new URL('../assets/sfx-v1/ui-tap.ogg', import.meta.url).href,         mp3: new URL('../assets/sfx-v1/ui-tap.mp3', import.meta.url).href,         vol: 0.42, cooldown: 45,  pv: 0.05 },
 'ui-bag-open':    { ogg: new URL('../assets/sfx-v1/ui-bag-open.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/ui-bag-open.mp3', import.meta.url).href,    vol: 0.48, cooldown: 140, pv: 0.03 },
 'ui-reward':      { ogg: new URL('../assets/sfx-v1/ui-reward.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/ui-reward.mp3', import.meta.url).href,      vol: 0.56, cooldown: 250, pv: 0.0  },
 'ui-error':       { ogg: new URL('../assets/sfx-v1/ui-error.ogg', import.meta.url).href,       mp3: new URL('../assets/sfx-v1/ui-error.mp3', import.meta.url).href,       vol: 0.44, cooldown: 120, pv: 0.04 },
 'door-enter':     { ogg: new URL('../assets/sfx-v1/door-enter.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/door-enter.mp3', import.meta.url).href,     vol: 0.46, cooldown: 300, pv: 0.02 },
 'winter-breeze':  { ogg: new URL('../assets/sfx-v1/winter-breeze.ogg', import.meta.url).href,  mp3: new URL('../assets/sfx-v1/winter-breeze.mp3', import.meta.url).href,  vol: 0.09, cooldown: 0,   pv: 0.0, loop: true },
 'scan-beep':      { ogg: new URL('../assets/sfx-v1/scan-beep.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/scan-beep.mp3', import.meta.url).href,      vol: 0.44, cooldown: 65,  pv: 0.03 },
 'item-thump':     { ogg: new URL('../assets/sfx-v1/item-thump.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/item-thump.mp3', import.meta.url).href,     vol: 0.48, cooldown: 60,  pv: 0.08 },
 'key-tap':        { ogg: new URL('../assets/sfx-v1/key-tap.ogg', import.meta.url).href,        mp3: new URL('../assets/sfx-v1/key-tap.mp3', import.meta.url).href,        vol: 0.42, cooldown: 40,  pv: 0.06 },
 'cash-bell':      { ogg: new URL('../assets/sfx-v1/cash-bell.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/cash-bell.mp3', import.meta.url).href,      vol: 0.48, cooldown: 200, pv: 0.01 },
 'bag-rustle':     { ogg: new URL('../assets/sfx-v1/bag-rustle.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/bag-rustle.mp3', import.meta.url).href,     vol: 0.46, cooldown: 120, pv: 0.06 },
 'paper-slide':    { ogg: new URL('../assets/sfx-v1/paper-slide.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/paper-slide.mp3', import.meta.url).href,    vol: 0.50, cooldown: 75,  pv: 0.09 },
 'stamp-thud':     { ogg: new URL('../assets/sfx-v1/stamp-thud.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/stamp-thud.mp3', import.meta.url).href,     vol: 0.56, cooldown: 120, pv: 0.05 },
 'paperclip-tink': { ogg: new URL('../assets/sfx-v1/paperclip-tink.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-v1/paperclip-tink.mp3', import.meta.url).href, vol: 0.46, cooldown: 70,  pv: 0.09 },
 'cardboard-fold': { ogg: new URL('../assets/sfx-v1/cardboard-fold.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-v1/cardboard-fold.mp3', import.meta.url).href, vol: 0.52, cooldown: 85,  pv: 0.08 },
 'box-stack':      { ogg: new URL('../assets/sfx-v1/box-stack.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/box-stack.mp3', import.meta.url).href,      vol: 0.54, cooldown: 110, pv: 0.06 },
 'glass-clink':    { ogg: new URL('../assets/sfx-v1/glass-clink.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/glass-clink.mp3', import.meta.url).href,    vol: 0.44, cooldown: 80,  pv: 0.06 },
 'pill-drop':      { ogg: new URL('../assets/sfx-v1/pill-drop.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/pill-drop.mp3', import.meta.url).href,      vol: 0.48, cooldown: 60,  pv: 0.11 },
 'pot-place':      { ogg: new URL('../assets/sfx-v1/pot-place.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/pot-place.mp3', import.meta.url).href,      vol: 0.50, cooldown: 95,  pv: 0.06 },
 'soil-pat':       { ogg: new URL('../assets/sfx-v1/soil-pat.ogg', import.meta.url).href,       mp3: new URL('../assets/sfx-v1/soil-pat.mp3', import.meta.url).href,       vol: 0.50, cooldown: 90,  pv: 0.08 },
 'fairy-lights':   { ogg: new URL('../assets/sfx-v1/fairy-lights.ogg', import.meta.url).href,   mp3: new URL('../assets/sfx-v1/fairy-lights.mp3', import.meta.url).href,   vol: 0.50, cooldown: 200, pv: 0.02 },
 'wood-knock':     { ogg: new URL('../assets/sfx-v1/wood-knock.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/wood-knock.mp3', import.meta.url).href,     vol: 0.50, cooldown: 75,  pv: 0.08 },
 'wood-lock':      { ogg: new URL('../assets/sfx-v1/wood-lock.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/wood-lock.mp3', import.meta.url).href,      vol: 0.54, cooldown: 100, pv: 0.05 },
 'brush-sweep':    { ogg: new URL('../assets/sfx-v1/brush-sweep.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/brush-sweep.mp3', import.meta.url).href,    vol: 0.44, cooldown: 110, pv: 0.10 },
 'pallet-thud':    { ogg: new URL('../assets/sfx-v1/pallet-thud.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/pallet-thud.mp3', import.meta.url).href,    vol: 0.54, cooldown: 120, pv: 0.05 },
 'jack-roll':      { ogg: new URL('../assets/sfx-v1/jack-roll.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/jack-roll.mp3', import.meta.url).href,      vol: 0.46, cooldown: 180, pv: 0.06 },
 'grill-sizzle':   { ogg: new URL('../assets/sfx-v1/grill-sizzle.ogg', import.meta.url).href,   mp3: new URL('../assets/sfx-v1/grill-sizzle.mp3', import.meta.url).href,   vol: 0.44, cooldown: 160, pv: 0.08 },
 'diner-bell':     { ogg: new URL('../assets/sfx-v1/diner-bell.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/diner-bell.mp3', import.meta.url).href,     vol: 0.46, cooldown: 200, pv: 0.02 },
 'oven-slide':     { ogg: new URL('../assets/sfx-v1/oven-slide.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/oven-slide.mp3', import.meta.url).href,     vol: 0.50, cooldown: 160, pv: 0.05 },
 'sauce-plop':     { ogg: new URL('../assets/sfx-v1/sauce-plop.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/sauce-plop.mp3', import.meta.url).href,     vol: 0.48, cooldown: 95,  pv: 0.08 },
 'stick-hit':      { ogg: new URL('../assets/sfx-v1/stick-hit.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/stick-hit.mp3', import.meta.url).href,      vol: 0.54, cooldown: 80,  pv: 0.07 },
 'net-swish':      { ogg: new URL('../assets/sfx-v1/net-swish.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/net-swish.mp3', import.meta.url).href,      vol: 0.54, cooldown: 180, pv: 0.05 },
 'fruit-throw':    { ogg: new URL('../assets/sfx-v1/fruit-throw.ogg', import.meta.url).href,    mp3: new URL('../assets/sfx-v1/fruit-throw.mp3', import.meta.url).href,    vol: 0.50, cooldown: 100, pv: 0.08 },
 'boing-wink':     { ogg: new URL('../assets/sfx-v1/boing-wink.ogg', import.meta.url).href,     mp3: new URL('../assets/sfx-v1/boing-wink.mp3', import.meta.url).href,     vol: 0.44, cooldown: 160, pv: 0.06 },
 'snow-land':      { ogg: new URL('../assets/sfx-v1/snow-land.ogg', import.meta.url).href,      mp3: new URL('../assets/sfx-v1/snow-land.mp3', import.meta.url).href,      vol: 0.48, cooldown: 90,  pv: 0.08 },
 'success-chime':  { ogg: new URL('../assets/sfx-v1/success-chime.ogg', import.meta.url).href,  mp3: new URL('../assets/sfx-v1/success-chime.mp3', import.meta.url).href,  vol: 0.52, cooldown: 300, pv: 0.0  }
};

/* Dedicated Interflora ASMR-inspired Foley groups (kept strictly separate from shared SFX_ASSETS).
   Multiple genuinely distinct takes per group — minimal pitch variation, ultra-gentle volume,
   warm low-passed textures designed to sit beneath 'Vinterträdgårdens Ljus' (G major). */
export const INTERFLORA_SFX_GROUPS = {
 'flora-pot-ceramic': { vol: 0.42, cooldown: 140, pv: 0.015, gv: 0.08, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-pot-ceramic-4.mp3', import.meta.url).href }
 ]},
 'flora-basket': { vol: 0.44, cooldown: 150, pv: 0.015, gv: 0.08, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-basket-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-basket-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-basket-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-basket-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-basket-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-basket-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-basket-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-basket-4.mp3', import.meta.url).href }
 ]},
 'flora-soil': { vol: 0.48, cooldown: 160, pv: 0.015, gv: 0.09, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-soil-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-soil-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-soil-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-soil-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-soil-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-soil-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-soil-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-soil-4.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-soil-5.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-soil-5.mp3', import.meta.url).href }
 ]},
 'flora-flower': { vol: 0.44, cooldown: 140, pv: 0.018, gv: 0.10, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-flower-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-flower-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-flower-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-flower-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-flower-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-flower-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-flower-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-flower-4.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-flower-5.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-flower-5.mp3', import.meta.url).href }
 ]},
 'flora-foliage': { vol: 0.42, cooldown: 150, pv: 0.018, gv: 0.10, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-foliage-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-foliage-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-foliage-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-foliage-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-foliage-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-foliage-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-foliage-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-foliage-4.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-foliage-5.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-foliage-5.mp3', import.meta.url).href }
 ]},
 'flora-cinnamon': { vol: 0.40, cooldown: 150, pv: 0.015, gv: 0.09, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-cinnamon-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-cinnamon-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-cinnamon-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-cinnamon-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-cinnamon-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-cinnamon-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-cinnamon-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-cinnamon-4.mp3', import.meta.url).href }
 ]},
 'flora-ornament': { vol: 0.34, cooldown: 180, pv: 0.015, gv: 0.10, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-ornament-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-ornament-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-ornament-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-ornament-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-ornament-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-ornament-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-ornament-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-ornament-4.mp3', import.meta.url).href }
 ]},
 'flora-handover': { vol: 0.44, cooldown: 300, pv: 0.015, gv: 0.08, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-handover-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-handover-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-handover-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-handover-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-handover-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-handover-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-handover-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-handover-4.mp3', import.meta.url).href }
 ]},
 'flora-complete': { vol: 0.46, cooldown: 600, pv: 0.0, gv: 0.04, takes: [
  { ogg: new URL('../assets/sfx-interflora-v1/flora-complete-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-complete-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-interflora-v1/flora-complete-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-interflora-v1/flora-complete-2.mp3', import.meta.url).href }
 ]}
};

/* Dedicated Alftaskolan SFX groups (jump whoosh + full stoppable knee power slide).
   Kept strictly separate from shared SFX_ASSETS and Interflora groups. */
export const SCHOOL_SFX_GROUPS = {
 'school-jump': { vol: 0.44, cooldown: 90, pv: 0.02, gv: 0.06, takes: [
  { ogg: new URL('../assets/sfx-school-v1/school-jump-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-jump-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-jump-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-jump-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-jump-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-jump-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-jump-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-jump-4.mp3', import.meta.url).href }
 ]},
 'school-slide': { vol: 0.46, cooldown: 100, pv: 0.015, gv: 0.06, takes: [
  { ogg: new URL('../assets/sfx-school-v1/school-slide-1.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-slide-1.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-slide-2.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-slide-2.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-slide-3.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-slide-3.mp3', import.meta.url).href },
  { ogg: new URL('../assets/sfx-school-v1/school-slide-4.ogg', import.meta.url).href, mp3: new URL('../assets/sfx-school-v1/school-slide-4.mp3', import.meta.url).href }
 ]}
};

export function createSfxLibrary({ audioManager = null, maxVoices = 8 } = {}) {
 const getAM = () => audioManager || (typeof window !== 'undefined' ? window.__julAudio : null);
 const buffers = new Map();
 const loading = new Map();
 const lastPlayed = new Map();
 const lastTake = new Map();
 let activeVoices = 0;
 let preferOgg = null;
 let breezeWanted = false;
 let breezeSrc = null;
 let breezeGain = null;
 let breezeToken = 0;
 let unsubMute = null;

 function resolveUrl(entry) {
  if (preferOgg === null) {
   try {
    const el = typeof document !== 'undefined' ? document.createElement('audio') : null;
    const c = el?.canPlayType?.('audio/ogg; codecs="vorbis"');
    preferOgg = c === 'probably' || c === 'maybe';
   } catch { preferOgg = false; }
  }
  return preferOgg ? entry.ogg : entry.mp3;
 }

 async function loadEntry(key, entry) {
  if (!entry) return null;
  if (buffers.has(key)) return buffers.get(key);
  if (loading.has(key)) return loading.get(key);
  const am = getAM();
  const bus = am?.getBus?.();
  if (!bus || typeof fetch !== 'function' || !bus.ctx?.decodeAudioData) return null;
  const p = (async () => {
   try {
    const res = await fetch(resolveUrl(entry));
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const arr = await res.arrayBuffer();
    const buf = await bus.ctx.decodeAudioData(arr);
    buffers.set(key, buf);
    return buf;
   } catch { return null; }
   finally { loading.delete(key); }
  })();
  loading.set(key, p);
  return p;
 }

 function load(name) {
  return loadEntry(name, SFX_ASSETS[name]);
 }

 function triggerBuffer(entry, buf, opts = {}) {
  const am = getAM();
  const bus = am?.getBus?.();
  if (!entry || !buf || !bus || am?.isMuted?.() || am?.tabHidden) return false;
  if (activeVoices >= maxVoices) return false;
  try {
   const src = bus.ctx.createBufferSource();
   const g = bus.ctx.createGain();
   src.buffer = buf;
   const pv = opts.pitchVar ?? entry.pv ?? 0;
   const rate = (opts.rate ?? 1) * (pv > 0 ? (1 + (Math.random() * 2 - 1) * pv) : 1);
   src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
   const gv = opts.gainVar ?? entry.gv ?? 0.06;
   const gainVal = Math.max(0.01, Math.min(1, (opts.vol ?? entry.vol) * (1 + (Math.random() * 2 - 1) * gv)));
   g.gain.value = gainVal;
   src.connect(g).connect(bus.dest);
   activeVoices++;
   src.onended = () => { activeVoices = Math.max(0, activeVoices - 1); try { src.disconnect(); g.disconnect(); } catch {} };
   src.start(0);
   return true;
  } catch { return false; }
 }

 function play(name, opts = {}) {
  const entry = SFX_ASSETS[name];
  if (!entry) return false;
  const am = getAM();
  if (am?.isMuted?.() || am?.tabHidden) return false;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = lastPlayed.get(name);
  const cd = opts.cooldown ?? entry.cooldown ?? 60;
  if (prev !== undefined && now - prev < cd) return false;
  lastPlayed.set(name, now);
  const cached = buffers.get(name);
  if (cached) return triggerBuffer(entry, cached, opts);
  load(name).then(buf => { if (buf) triggerBuffer(entry, buf, opts); });
  return true;
 }

 function pickTakeIndex(groupName, count) {
  if (count <= 1) return 0;
  const prev = lastTake.get(groupName);
  let idx = Math.floor(Math.random() * count);
  if (prev !== undefined && idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
  lastTake.set(groupName, idx);
  return idx;
 }

 function getGroup(name) {
  return INTERFLORA_SFX_GROUPS[name] || SCHOOL_SFX_GROUPS[name] || null;
 }

 function playGroup(groupName, opts = {}) {
  const group = getGroup(groupName);
  if (!group || !group.takes?.length) return false;
  const am = getAM();
  if (am?.isMuted?.() || am?.tabHidden) return false;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = lastPlayed.get(groupName);
  const cd = opts.cooldown ?? group.cooldown ?? 120;
  if (prev !== undefined && now - prev < cd) return false;
  lastPlayed.set(groupName, now);
  const idx = opts.takeIndex !== undefined ? (opts.takeIndex % group.takes.length) : pickTakeIndex(groupName, group.takes.length);
  const key = groupName + ':' + idx;
  const cached = buffers.get(key);
  if (cached) return triggerBuffer(group, cached, opts);
  loadEntry(key, group.takes[idx]).then(buf => { if (buf) triggerBuffer(group, buf, opts); });
  return true;
 }

 function startGroupVoice(groupName, opts = {}) {
  const noop = { stop() {} };
  const group = getGroup(groupName);
  if (!group || !group.takes?.length) return noop;
  const am = getAM();
  if (am?.isMuted?.() || am?.tabHidden) return noop;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = lastPlayed.get(groupName);
  const cd = opts.cooldown ?? group.cooldown ?? 100;
  if (prev !== undefined && now - prev < cd) return noop;
  lastPlayed.set(groupName, now);
  const idx = opts.takeIndex !== undefined ? (opts.takeIndex % group.takes.length) : pickTakeIndex(groupName, group.takes.length);
  const key = groupName + ':' + idx;
  let stopped = false, src = null, g = null, unsub = null;

  const stop = (fadeMs = 60) => {
   if (stopped) return;
   stopped = true;
   try { unsub?.(); } catch {}
   unsub = null;
   const s = src, gn = g; src = null; g = null;
   if (!s && !gn) return;
   const bus = getAM()?.getBus?.();
   if (fadeMs > 0 && gn?.gain && bus?.ctx?.currentTime != null) {
    try {
     const t = bus.ctx.currentTime;
     gn.gain.cancelScheduledValues(t);
     gn.gain.setValueAtTime(Math.max(0.0001, gn.gain.value || group.vol), t);
     gn.gain.exponentialRampToValueAtTime(0.0001, t + fadeMs / 1000);
    } catch {}
    setTimeout(() => { try { s?.stop?.(); s?.disconnect?.(); gn?.disconnect?.(); } catch {} }, fadeMs + 25);
   } else {
    try { s?.stop?.(); s?.disconnect?.(); gn?.disconnect?.(); } catch {}
   }
  };

  if (am?.onChange) {
   unsub = am.onChange(muted => { if (muted) stop(0); });
  }

  const startBuf = buf => {
   if (stopped || !buf) return;
   const curAM = getAM(), bus = curAM?.getBus?.();
   if (!bus || curAM?.isMuted?.() || curAM?.tabHidden) { stop(0); return; }
   if (activeVoices >= maxVoices) { stop(0); return; }
   try {
    src = bus.ctx.createBufferSource();
    g = bus.ctx.createGain();
    src.buffer = buf;
    const pv = opts.pitchVar ?? group.pv ?? 0;
    const rate = (opts.rate ?? 1) * (pv > 0 ? (1 + (Math.random() * 2 - 1) * pv) : 1);
    src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
    const gv = opts.gainVar ?? group.gv ?? 0.06;
    const gainVal = Math.max(0.01, Math.min(1, (opts.vol ?? group.vol) * (1 + (Math.random() * 2 - 1) * gv)));
    g.gain.value = gainVal;
    src.connect(g).connect(bus.dest);
    activeVoices++;
    const refS = src, refG = g;
    refS.onended = () => {
     activeVoices = Math.max(0, activeVoices - 1);
     if (src === refS) { src = null; g = null; try { unsub?.(); } catch {} unsub = null; stopped = true; }
     try { refS.disconnect(); refG.disconnect(); } catch {}
    };
    src.start(0);
   } catch { stop(0); }
  };

  const cached = buffers.get(key);
  if (cached) startBuf(cached);
  else loadEntry(key, group.takes[idx]).then(startBuf);
  return { stop };
 }

 function preloadGroups(groupNames = []) {
  const am = getAM();
  if (am?.isMuted?.()) return;
  for (const name of groupNames) {
   const group = getGroup(name);
   if (!group?.takes?.length) continue;
   group.takes.forEach((t, i) => loadEntry(name + ':' + i, t));
  }
 }

 function preload(names = []) {
  const am = getAM();
  if (am?.isMuted?.()) return;
  for (const name of names) load(name);
 }

 function stopBreeze(fadeMs = 350) {
  breezeToken++;
  const src = breezeSrc, g = breezeGain;
  breezeSrc = null; breezeGain = null;
  if (!src && !g) return;
  const am = getAM(), bus = am?.getBus?.();
  if (fadeMs > 0 && g?.gain && bus?.ctx?.currentTime != null) {
   try {
    const t = bus.ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.05), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + fadeMs / 1000);
   } catch {}
   setTimeout(() => { try { src?.stop?.(); src?.disconnect?.(); g?.disconnect?.(); } catch {} }, fadeMs + 40);
  } else {
   try { src?.stop?.(); src?.disconnect?.(); g?.disconnect?.(); } catch {}
  }
 }

 async function startBreeze() {
  const am = getAM();
  if (!breezeWanted || am?.isMuted?.() || am?.tabHidden) return;
  if (breezeSrc) return;
  const tok = ++breezeToken;
  const buf = await load('winter-breeze');
  if (!buf || tok !== breezeToken || !breezeWanted || am?.isMuted?.() || am?.tabHidden) return;
  const bus = am?.getBus?.(); if (!bus) return;
  try {
   const src = bus.ctx.createBufferSource();
   const g = bus.ctx.createGain();
   src.buffer = buf; src.loop = true; src.loopStart = 0; src.loopEnd = buf.duration;
   const t = bus.ctx.currentTime;
   g.gain.setValueAtTime(0.0001, t);
   g.gain.exponentialRampToValueAtTime(SFX_ASSETS['winter-breeze'].vol, t + 1.2);
   src.connect(g).connect(bus.dest);
   src.start(0);
   breezeSrc = src; breezeGain = g;
  } catch {}
 }

 function ensureMuteSub() {
  if (unsubMute) return;
  const am = getAM();
  if (!am?.onChange) return;
  unsubMute = am.onChange(muted => {
   if (muted) stopBreeze(0);
   else if (breezeWanted) startBreeze();
  });
 }

 function setAmbience(on) {
  ensureMuteSub();
  breezeWanted = !!on;
  if (breezeWanted) startBreeze();
  else stopBreeze(320);
 }

 return {
  play, playGroup, startGroupVoice, preload, preloadGroups, setAmbience,
  get activeVoices() { return activeVoices; },
  get cacheSize() { return buffers.size; },
  dispose() { stopBreeze(0); unsubMute?.(); unsubMute = null; }
 };
}

if (typeof window !== 'undefined' && !window.__julSfx) {
 window.__julSfx = createSfxLibrary();
}
