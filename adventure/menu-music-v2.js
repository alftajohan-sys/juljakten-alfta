/* Juljakten i Alfta — v3.83 Main Menu Soundtrack Controller.
 * Plays exclusively on the #julStart screen, respects browser autoplay policies,
 * global mute (window.__julAudio), tab visibility, and fades cleanly when
 * starting the intro cinematic or opening end credits.
 * Uses OGG Vorbis primary with MP3 fallback.
 */
export function createMenuMusic({
 ogg,
 mp3,
 volume = 0.28,
 fadeOutMs = 650,
 fadeInMs = 550,
} = {}) {
 let audio = null;
 let unregister = null;
 let active = true;      // false permanently once player starts the game
 let suspended = false;  // true temporarily while credits/overlay is open
 let starting = false;
 let disposed = false;

 const getAM = () => (typeof window !== 'undefined' ? window.__julAudio : null);
 const isMuted = () => !!getAM()?.isMuted?.();
 const isHidden = () => (typeof document !== 'undefined' && document.visibilityState === 'hidden');
 const isCreditsActive = () => !!(typeof window !== 'undefined' && window.__julInCredits);

 function ensureAudio() {
  if (audio || disposed) return audio;
  const el = document.createElement('audio');
  el.id = 'julMenuTheme';
  el.loop = true;
  el.preload = 'none';
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('playsinline', '');
  const canOgg = el.canPlayType && el.canPlayType('audio/ogg; codecs="vorbis"');
  el.src = canOgg ? ogg : mp3;
  if (typeof document !== 'undefined' && document.body) document.body.appendChild(el);
  audio = el;
  const am = getAM();
  if (am?.registerMedia) unregister = am.registerMedia(el, volume);
  return el;
 }

 function stopGestureListeners() {
  for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend']) {
   window.removeEventListener(ev, onFirstGesture, { capture: true });
  }
 }

 async function tryPlay({ fadeIn = false } = {}) {
  if (!active || suspended || disposed || starting || isMuted() || isHidden() || isCreditsActive()) return false;
  const el = ensureAudio();
  if (!el) return false;
  if (!el.paused) return true;
  starting = true;
  try {
   const am = getAM();
   el.muted = false;
   if (am?.setMediaActive) {
    am.setMediaActive(el, true, volume);
   }
   el.volume = fadeIn ? 0.001 : volume;
   if (el.paused) await el.play();
   if (!active || suspended || disposed || isMuted() || isHidden() || isCreditsActive()) {
    try { el.pause(); } catch {}
    if (am?.setMediaActive) am.setMediaActive(el, false, 0);
    return false;
   }
   if (fadeIn && am?.fadeMedia) {
    am.fadeMedia(el, volume, fadeInMs, false);
   } else {
    el.volume = volume;
   }
   stopGestureListeners();
   return true;
  } catch {
   // Autoplay blocked — keep gesture listeners armed until first user interaction
   return false;
  } finally {
   starting = false;
  }
 }

 function onFirstGesture(e) {
  if (!active || disposed) {
   stopGestureListeners();
   return;
  }
  if (suspended || isCreditsActive()) {
   return;
  }
  const target = e?.target;
  if (target && (target.closest?.('#julStartButton') || target.closest?.('#julCreditsButton') || target.closest?.('#julMenuMute') || target.closest?.('#julCredits'))) {
   return;
  }
  if (!isMuted()) tryPlay({ fadeIn: false });
 }

 function onMuteChange(muted) {
  if (!active || suspended || disposed || isCreditsActive()) return;
  if (muted) {
   if (audio && !audio.paused) {
    try { audio.muted = true; audio.pause(); } catch {}
   }
  } else {
   tryPlay({ fadeIn: true });
  }
 }

 const am = getAM();
 const unsubMute = am?.onChange ? am.onChange(onMuteChange) : null;

 // Arm earliest permitted browser interaction listeners
 for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend']) {
  window.addEventListener(ev, onFirstGesture, { capture: true, passive: true });
 }

 // Attempt immediate autoplay if browser permits
 if (!isMuted()) tryPlay({ fadeIn: false });

 function suspend(ms = fadeOutMs) {
  suspended = true;
  if (!audio) return;
  const curAM = getAM();
  if (curAM?.fadeMedia && !audio.paused && ms > 0) {
   curAM.fadeMedia(audio, 0, ms, true);
  } else if (curAM?.setMediaActive) {
   curAM.setMediaActive(audio, false, 0);
  } else {
   try { audio.pause(); } catch {}
  }
 }

 function resume() {
  if (!active || disposed) return;
  suspended = false;
  if (!isMuted() && !isHidden() && !isCreditsActive()) {
   tryPlay({ fadeIn: true });
  }
 }

 function leave(ms = fadeOutMs) {
  if (!active) return;
  active = false;
  suspended = false;
  stopGestureListeners();
  if (unsubMute) { try { unsubMute(); } catch {} }
  if (!audio) return;
  const curAM = getAM();
  if (curAM?.fadeMedia && !audio.paused) {
   curAM.fadeMedia(audio, 0, ms, true);
  } else if (curAM?.setMediaActive) {
   curAM.setMediaActive(audio, false, 0);
  } else {
   try { audio.pause(); } catch {}
  }
  setTimeout(() => {
   if (disposed) return;
   disposed = true;
   if (unregister) { try { unregister(); } catch {} unregister = null; }
   try { audio?.pause(); audio?.removeAttribute('src'); audio?.load?.(); audio?.remove?.(); } catch {}
   audio = null;
  }, ms + 120);
 }

 return { tryPlay, suspend, resume, leave, isActive: () => active };
}
