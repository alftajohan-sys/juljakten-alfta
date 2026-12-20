/* Juljakten i Alfta — v3.71: Global Audio Coordinator & Mute Manager.
   Single source of truth for sound mute state (persisted in localStorage),
   Web Audio gain gating, HTMLMediaElement tracking, smooth fades,
   tab-visibility pausing (mobile friendly), and autoplay safety. */

const MUTE_KEY = 'juljakten.sound.muted.v1';

export function createAudioManager(storage = null) {
 const st = storage ?? (() => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; } })();
 let muted = false;
 try { muted = st?.getItem?.(MUTE_KEY) === '1'; } catch {}

 const listeners = new Set();
 const mediaEntries = new Map(); // el -> { baseVol, active, fadeTimer }
 const gainEntries = new Map();  // gainNode -> baseVol
 let sharedCtx = null, sharedMaster = null, tabHidden = false;

 function applyMediaVolume(el, entry) {
  if (!el) return;
  const effMuted = muted || tabHidden;
  try {
   el.muted = effMuted;
   if (effMuted) {
    el.pause?.();
   } else if (entry.active) {
    el.volume = entry.baseVol;
   }
  } catch {}
 }

 function applyAll() {
  const effMuted = muted || tabHidden;
  for (const [el, entry] of mediaEntries) {
   applyMediaVolume(el, entry);
  }
  for (const [g, baseVol] of gainEntries) {
   try {
    const val = effMuted ? 0 : baseVol;
    if (g.gain?.setTargetAtTime && sharedCtx?.currentTime != null) {
     g.gain.setTargetAtTime(val, g.context?.currentTime ?? 0, 0.02);
    } else if (g.gain) {
     g.gain.value = val;
    }
   } catch {}
  }
  if (effMuted) {
   try { if (typeof window !== 'undefined') window.speechSynthesis?.cancel?.(); } catch {}
  }
  if (sharedMaster) {
   try {
    const target = effMuted ? 0 : 1;
    if (sharedMaster.gain?.setTargetAtTime) sharedMaster.gain.setTargetAtTime(target, sharedCtx?.currentTime ?? 0, 0.02);
    else sharedMaster.gain.value = target;
   } catch {}
  }
 }

 function setMuted(next) {
  const val = !!next;
  muted = val;
  try { st?.setItem?.(MUTE_KEY, val ? '1' : '0'); } catch {}
  applyAll();
  for (const fn of listeners) { try { fn(muted); } catch {} }
  return muted;
 }

 function toggleMuted() {
  return setMuted(!muted);
 }

 function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
 }

 function registerMedia(el, baseVol = 0.30) {
  if (!el) return () => {};
  const entry = { baseVol, active: false, fadeTimer: null };
  mediaEntries.set(el, entry);
  try { el.muted = muted || tabHidden; el.volume = muted ? 0 : baseVol; } catch {}
  return () => {
   if (entry.fadeTimer) clearInterval(entry.fadeTimer);
   mediaEntries.delete(el);
  };
 }

 function setMediaActive(el, active, vol = null) {
  const entry = mediaEntries.get(el);
  if (!entry) return;
  if (vol != null) entry.baseVol = vol;
  entry.active = !!active;
  if (!entry.active) {
   if (entry.fadeTimer) { clearInterval(entry.fadeTimer); entry.fadeTimer = null; }
   try { el.pause?.(); } catch {}
   return;
  }
  // Ensure ONLY this music track is active among registered media elements
  for (const [other, oEntry] of mediaEntries) {
   if (other !== el && oEntry.active) {
    oEntry.active = false;
    if (oEntry.fadeTimer) { clearInterval(oEntry.fadeTimer); oEntry.fadeTimer = null; }
    try { other.pause?.(); } catch {}
   }
  }
  if (muted || tabHidden) {
   try { el.muted = true; el.pause?.(); } catch {}
   return;
  }
  try {
   el.muted = false;
   el.volume = entry.baseVol;
   el.play?.()?.catch?.(() => {});
  } catch {}
 }

 function fadeMedia(el, targetVol, ms = 320, pauseAfter = false) {
  const entry = mediaEntries.get(el);
  if (!entry) return;
  if (entry.fadeTimer) { clearInterval(entry.fadeTimer); entry.fadeTimer = null; }
  const effTarget = (muted || tabHidden) ? 0 : Math.max(0, Math.min(1, targetVol));
  if (pauseAfter) entry.active = false;
  if (ms <= 0 || typeof setInterval !== 'function') {
   try { el.volume = effTarget; if (pauseAfter) el.pause?.(); } catch {}
   return;
  }
  const startVol = Number(el?.volume ?? entry.baseVol);
  const steps = Math.max(2, Math.round(ms / 25));
  let i = 0;
  entry.fadeTimer = setInterval(() => {
   i++;
   const u = i / steps;
   try { el.volume = Math.max(0, Math.min(1, startVol + (effTarget - startVol) * u)); } catch {}
   if (i >= steps) {
    clearInterval(entry.fadeTimer); entry.fadeTimer = null;
    try { if (pauseAfter || muted || tabHidden) el.pause?.(); } catch {}
   }
  }, 25);
 }

 function registerGain(gainNode, baseVol = 1) {
  if (!gainNode) return () => {};
  gainEntries.set(gainNode, baseVol);
  try { if (gainNode.gain) gainNode.gain.value = (muted || tabHidden) ? 0 : baseVol; } catch {}
  return () => gainEntries.delete(gainNode);
 }

 function ensureContext() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
   if (!sharedCtx) {
    sharedCtx = new AC();
    sharedMaster = sharedCtx.createGain();
    sharedMaster.gain.value = (muted || tabHidden) ? 0 : 1;
    sharedMaster.connect(sharedCtx.destination);
   }
   if (!muted && !tabHidden && sharedCtx.state === 'suspended') {
    sharedCtx.resume?.().catch?.(() => {});
   }
   return sharedCtx;
  } catch { return null; }
 }

 function getBus() {
  const c = ensureContext();
  return c && sharedMaster ? { ctx: c, dest: sharedMaster } : null;
 }

 function playTone(freq, dur = 0.16, { type = 'triangle', gain = 0.06, delay = 0, slideTo = null } = {}) {
  if (muted || tabHidden) return;
  const bus = getBus(); if (!bus) return;
  try {
   const t = bus.ctx.currentTime + delay;
   const o = bus.ctx.createOscillator(), g = bus.ctx.createGain();
   o.type = type; o.frequency.setValueAtTime(freq, t);
   if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
   g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
   o.connect(g).connect(bus.dest);
   o.start(t); o.stop(t + dur + 0.02);
  } catch {}
 }

 function playNoise(dur = 0.14, { freq = 1000, q = 0.8, gain = 0.07, delay = 0 } = {}) {
  if (muted || tabHidden) return;
  const bus = getBus(); if (!bus) return;
  try {
   const len = Math.max(2, Math.floor(bus.ctx.sampleRate * dur));
   const buf = bus.ctx.createBuffer(1, len, bus.ctx.sampleRate);
   const d = buf.getChannelData(0);
   for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
   const src = bus.ctx.createBufferSource(); src.buffer = buf;
   const f = bus.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
   const g = bus.ctx.createGain(); g.gain.setValueAtTime(gain, bus.ctx.currentTime + delay);
   g.gain.exponentialRampToValueAtTime(0.001, bus.ctx.currentTime + delay + dur);
   src.connect(f).connect(g).connect(bus.dest); src.start(bus.ctx.currentTime + delay);
  } catch {}
 }

 /* Starts a single clean cozy melody loop; returns a stop() function. */
 function startMelodyLoop(notes, stepMs = 340, opts = {}) {
  let step = 0, stopped = false;
  const id = setInterval(() => {
   if (stopped || muted || tabHidden) return;
   const n = notes[step++ % notes.length];
   if (n && n > 0) playTone(n, (stepMs * 0.82) / 1000, opts);
  }, stepMs);
  return () => { stopped = true; clearInterval(id); };
 }

 // Mobile / background tab interruption handling
 if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('visibilitychange', () => {
   tabHidden = document.visibilityState === 'hidden';
   applyAll();
   if (!tabHidden && !muted) {
    for (const [el, entry] of mediaEntries) {
     if (entry.active) { try { el.muted = false; el.volume = entry.baseVol; el.play?.()?.catch?.(() => {}); } catch {} }
    }
    try { if (sharedCtx?.state === 'suspended') sharedCtx.resume?.().catch?.(() => {}); } catch {}
   }
  });
 }
 if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('pagehide', () => {
   for (const [el] of mediaEntries) { try { el.pause?.(); } catch {} }
  });
 }

 return {
  isMuted: () => muted,
  get tabHidden() { return tabHidden; },
  setMuted, toggleMuted, onChange,
  registerMedia, setMediaActive, fadeMedia,
  registerGain, ensureContext, getBus,
  playTone, playNoise, startMelodyLoop
 };
}

if (typeof window !== 'undefined' && !window.__julAudio) {
 window.__julAudio = createAudioManager();
}
