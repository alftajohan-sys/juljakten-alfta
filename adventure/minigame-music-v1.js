/* Juljakten i Alfta — v3.75: Lazy-loaded original mini-game soundtrack controller.
   - Integrates all 15 approved original soundtracks (Woxnadalens Bilservice excluded; keeps its own soundtrack).
   - Zero startup downloads: fetches ONLY the current mini-game's OGG (or MP3 fallback).
   - Uses the shared AudioContext/master bus from window.__julAudio (single AudioContext, persistent mute).
   - Sample-accurate Web Audio gapless looping with smooth fades & bounded LRU cache (max 3 decoded buffers).
   - Monotonic session counter cancels stale loads on rapid entry/exit; HTML5 <audio> fallback if needed. */

export const MINIGAME_TRACKS = {
 ica: {
  title: 'ICA Alftahallen',
  ogg: new URL('../assets/music-v1/ica-alftahallen.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/ica-alftahallen.mp3', import.meta.url).href
 },
 ekmans: {
  title: 'Ekmans Hem & Färg',
  ogg: new URL('../assets/music-v1/ekmans.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/ekmans.mp3', import.meta.url).href
 },
 rek: {
  title: 'Rekonomerna',
  ogg: new URL('../assets/music-v1/rekonomerna.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/rekonomerna.mp3', import.meta.url).href
 },
 school: {
  title: 'Alftaskolan',
  ogg: new URL('../assets/music-v1/alftaskolan.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/alftaskolan.mp3', import.meta.url).href
 },
 grill: {
  title: 'Grillhuset',
  ogg: new URL('../assets/music-v1/grillhuset.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/grillhuset.mp3', import.meta.url).href
 },
 pizza: {
  title: 'Alfta Restaurang & Pizzeria',
  ogg: new URL('../assets/music-v1/alfta-pizzeria.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/alfta-pizzeria.mp3', import.meta.url).href
 },
 apotek: {
  title: 'Apoteket',
  ogg: new URL('../assets/music-v1/apotek.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/apotek.mp3', import.meta.url).href
 },
 lin: {
  title: 'Linbageriet',
  ogg: new URL('../assets/music-v1/linbageriet.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/linbageriet.mp3', import.meta.url).href
 },
 flora: {
  title: 'Interflora',
  ogg: new URL('../assets/music-v1/interflora.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/interflora.mp3', import.meta.url).href
 },
 permia: {
  title: 'Permia',
  ogg: new URL('../assets/music-v1/permia.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/permia.mp3', import.meta.url).href
 },
 napoli: {
  title: 'Napoli',
  ogg: new URL('../assets/music-v1/napoli.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/napoli.mp3', import.meta.url).href
 },
 sport: {
  title: 'Alfta Sporthall',
  ogg: new URL('../assets/music-v1/sporthallen.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/sporthallen.mp3', import.meta.url).href
 },
 ok: {
  title: 'OKQ8',
  ogg: new URL('../assets/music-v1/okq8.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/okq8.mp3', import.meta.url).href
 },
 gnutt: {
  title: 'Bobo & Gnuttarna',
  ogg: new URL('../assets/music-v1/gnuttarna.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/gnuttarna.mp3', import.meta.url).href
 },
 hem: {
  title: 'Hemköp',
  ogg: new URL('../assets/music-v1/hemkop.ogg', import.meta.url).href,
  mp3: new URL('../assets/music-v1/hemkop.mp3', import.meta.url).href
 }
};

export function pickAudioFormat(track, probe = null) {
 if (!track) return null;
 try {
  const el = probe ?? (typeof document !== 'undefined' ? document.createElement('audio') : null);
  const canOgg = el?.canPlayType?.('audio/ogg; codecs="vorbis"');
  if (canOgg === 'probably' || canOgg === 'maybe') return { ext: 'ogg', url: track.ogg };
 } catch {}
 return { ext: 'mp3', url: track.mp3 };
}

export function createMinigameMusic({
 audioManager = null,
 mainAudio = null,
 baseVol = 0.28,
 mainVol = 0.30,
 fadeOutMs = 260,
 fadeInMs = 360,
 maxCached = 3
} = {}) {
 const getAM = () => audioManager || (typeof window !== 'undefined' ? window.__julAudio : null);
 const bufferCache = new Map(); // url -> AudioBuffer (LRU order)
 let sessionId = 0;
 let activeId = null;
 let activeSource = null;
 let activeGain = null;
 let fallbackAudio = null;
 let fallbackUnreg = null;
 let fadeTimer = null;
 let unsubMute = null;
 let startedTrackUrl = null;
 let resumeMainOnLeave = false;

 function touchLru(url, buf) {
  if (bufferCache.has(url)) bufferCache.delete(url);
  bufferCache.set(url, buf);
  while (bufferCache.size > maxCached) {
   const oldest = bufferCache.keys().next().value;
   bufferCache.delete(oldest);
  }
 }

 function stopWebAudio(fadeMs = 0) {
  if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
  const src = activeSource;
  const g = activeGain;
  activeSource = null;
  activeGain = null;
  if (!src && !g) return;
  const am = getAM();
  const bus = am?.getBus?.();
  if (fadeMs > 0 && g?.gain && bus?.ctx?.currentTime != null) {
   try {
    const t = bus.ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || baseVol), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + fadeMs / 1000);
   } catch {}
   fadeTimer = setTimeout(() => {
    fadeTimer = null;
    try { src?.stop?.(); } catch {}
    try { src?.disconnect?.(); } catch {}
    try { g?.disconnect?.(); } catch {}
   }, fadeMs + 30);
  } else {
   try { src?.stop?.(); } catch {}
   try { src?.disconnect?.(); } catch {}
   try { g?.disconnect?.(); } catch {}
  }
 }

 function stopFallback(fadeMs = 0) {
  if (!fallbackAudio) return;
  const am = getAM();
  if (fadeMs > 0 && am?.fadeMedia) am.fadeMedia(fallbackAudio, 0, fadeMs, true);
  else {
   try { fallbackAudio.pause?.(); } catch {}
   if (am?.setMediaActive) am.setMediaActive(fallbackAudio, false);
  }
 }

 function stopCurrent(fadeMs = 0) {
  stopWebAudio(fadeMs);
  stopFallback(fadeMs);
  startedTrackUrl = null;
 }

 function startWebAudioBuffer(buf, url, sid) {
  const am = getAM();
  const bus = am?.getBus?.();
  if (!bus || !buf || sid !== sessionId || am?.isMuted?.() || am?.tabHidden) return false;
  stopCurrent(0);
  try {
   const src = bus.ctx.createBufferSource();
   const g = bus.ctx.createGain();
   src.buffer = buf;
   src.loop = true;
   src.loopStart = 0;
   src.loopEnd = buf.duration;
   const t = bus.ctx.currentTime;
   g.gain.setValueAtTime(0.0001, t);
   g.gain.exponentialRampToValueAtTime(Math.max(0.001, baseVol), t + fadeInMs / 1000);
   src.connect(g).connect(bus.dest);
   src.start(0);
   activeSource = src;
   activeGain = g;
   startedTrackUrl = url;
   // Ensure overworld HTML5 media stays paused while minigame track plays
   if (mainAudio && am?.fadeMedia) am.fadeMedia(mainAudio, 0, fadeOutMs, true);
   else if (mainAudio) { try { mainAudio.pause?.(); } catch {} }
   return true;
  } catch {
   return false;
  }
 }

 function startFallbackMedia(url, sid) {
  if (sid !== sessionId || typeof Audio === 'undefined') return;
  const am = getAM();
  if (am?.isMuted?.() || am?.tabHidden) return;
  stopCurrent(0);
  try {
   if (!fallbackAudio) {
    fallbackAudio = new Audio();
    fallbackAudio.loop = true;
    fallbackAudio.preload = 'auto';
    if (am?.registerMedia) fallbackUnreg = am.registerMedia(fallbackAudio, baseVol);
   }
   if (fallbackAudio.getAttribute('src') !== url) {
    fallbackAudio.src = url;
    fallbackAudio.load?.();
   }
   fallbackAudio.currentTime = 0;
   startedTrackUrl = url;
   if (am?.setMediaActive) am.setMediaActive(fallbackAudio, true, baseVol);
   else { fallbackAudio.muted = false; fallbackAudio.volume = baseVol; fallbackAudio.play?.()?.catch?.(() => {}); }
  } catch {}
 }

 async function loadAndPlay(id, sid) {
  const track = MINIGAME_TRACKS[id];
  if (!track || sid !== sessionId) return;
  const am = getAM();
  if (am?.isMuted?.()) return; // Do not download/play while muted

  const chosen = pickAudioFormat(track);
  if (!chosen) return;
  const { url } = chosen;

  // Serve directly from bounded decoded buffer cache when revisiting
  if (bufferCache.has(url)) {
   const buf = bufferCache.get(url);
   touchLru(url, buf);
   if (startWebAudioBuffer(buf, url, sid)) return;
  }

  // Try Web Audio fetch+decode for sample-accurate gapless looping
  const bus = am?.getBus?.();
  if (bus && typeof fetch === 'function' && bus.ctx?.decodeAudioData) {
   try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const arr = await res.arrayBuffer();
    if (sid !== sessionId || am?.isMuted?.()) return;
    const decoded = await bus.ctx.decodeAudioData(arr);
    if (sid !== sessionId || am?.isMuted?.()) return;
    touchLru(url, decoded);
    if (startWebAudioBuffer(decoded, url, sid)) return;
   } catch {
    if (sid !== sessionId || am?.isMuted?.()) return;
    // Fall back gracefully to HTML5 <audio loop>
   }
  }
  startFallbackMedia(url, sid);
 }

 function ensureMuteSub() {
  if (unsubMute) return;
  const am = getAM();
  if (!am?.onChange) return;
  unsubMute = am.onChange(muted => {
   if (muted) {
    stopCurrent(0);
   } else if (activeId) {
    const sid = ++sessionId;
    loadAndPlay(activeId, sid);
   }
  });
 }

 function enter(id) {
  ensureMuteSub();
  const track = MINIGAME_TRACKS[id];
  if (!track) return false;
  const sid = ++sessionId;
  activeId = id;
  resumeMainOnLeave = true;
  if (typeof window !== 'undefined') window.__julInMinigame = true;
  const am = getAM();
  if (mainAudio && am?.fadeMedia) am.fadeMedia(mainAudio, 0, fadeOutMs, true);
  else if (mainAudio) { try { mainAudio.pause?.(); } catch {} }
  stopCurrent(0);
  if (!am?.isMuted?.()) loadAndPlay(id, sid);
  return true;
 }

 function leave({ resumeMain = true } = {}) {
  sessionId++; // cancel any in-flight fetch/decode
  const shouldResume = resumeMain && resumeMainOnLeave;
  activeId = null;
  resumeMainOnLeave = false;
  stopCurrent(fadeOutMs);
  if (typeof window !== 'undefined') window.__julInMinigame = false;
  const am = getAM();
  if (shouldResume && mainAudio && !am?.isMuted?.()) {
   if (am?.setMediaActive) am.setMediaActive(mainAudio, true, mainVol);
   else { try { mainAudio.muted = false; mainAudio.volume = mainVol; mainAudio.play?.()?.catch?.(() => {}); } catch {} }
  }
 }

 function stopImmediate() {
  sessionId++;
  activeId = null;
  resumeMainOnLeave = false;
  stopCurrent(0);
  if (typeof window !== 'undefined') window.__julInMinigame = false;
 }

 function dispose() {
  stopImmediate();
  unsubMute?.();
  unsubMute = null;
  fallbackUnreg?.();
  fallbackUnreg = null;
  fallbackAudio = null;
  bufferCache.clear();
 }

 return {
  enter, leave, stopImmediate, dispose,
  get activeId() { return activeId; },
  get activeUrl() { return startedTrackUrl; },
  get cacheSize() { return bufferCache.size; }
 };
}
