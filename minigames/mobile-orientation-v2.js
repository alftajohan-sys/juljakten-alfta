/* Juljakten i Alfta — v3.84 Shared Automatic Physical Phone Orientation Manager.
 * Single global source of truth (window.__julOrientation) for native + sensor-driven
 * landscape/portrait switching across the overworld and all 16 mini-games.
 *
 * - Prefers native OS orientation (never double-rotates when OS viewport is already landscape).
 * - Uses DeviceMotion gravity vector (with DeviceOrientation fallback) when OS stays portrait.
 * - Supports BOTH left-facing (+90° CW: .jul-wide-forced) and right-facing (-90° CCW: .jul-wide-forced.jul-wide-ccw).
 * - Hysteresis & 380ms hold debounce prevent flicker or accidental tilts.
 * - Requests iOS 13+ sensor permission cleanly on an existing user gesture.
 * - Keeps the manual rotate button as a fallback for unsupported/denied/locked devices.
 * - Dispatches 'juljakten:orientation-change' and clears active touch gestures on transitions.
 * - Respects safe-area-inset-* for notched phones.
 */

const GLOBAL_KEY = '__julOrientation';
const HOLD_MS = 380;

export function gamePoint(root, element, clientX, clientY) {
 const r = element.getBoundingClientRect();
 const w = Math.max(1, r.width);
 const h = Math.max(1, r.height);
 if (root?.classList?.contains('jul-wide-forced')) {
  if (root.classList.contains('jul-wide-ccw')) {
   // Visual rotation -90deg (CCW): top-left of logical canvas is at viewport bottom-left
   return { x: (r.bottom - clientY) / h, y: (clientX - r.left) / w };
  }
  // Visual rotation +90deg (CW): top-left of logical canvas is at viewport top-right
  return { x: (clientY - r.top) / h, y: (r.right - clientX) / w };
 }
 return { x: (clientX - r.left) / w, y: (clientY - r.top) / h };
}

function createSensorBridge() {
 if (typeof window === 'undefined') return null;
 if (window[GLOBAL_KEY]) return window[GLOBAL_KEY];

 let permissionState = 'unknown'; // 'unknown' | 'granted' | 'denied' | 'unsupported'
 let listening = false;
 let lastTarget = null; // null | 'portrait' | 'cw' | 'ccw'
 let candidate = null;
 let candidateSince = 0;
 let override = null; // null (auto) | 'portrait' | 'cw'
 const listeners = new Set();

 const hasMotion = typeof window.DeviceMotionEvent === 'function';
 const hasOrient = typeof window.DeviceOrientationEvent === 'function';
 if (!hasMotion && !hasOrient) permissionState = 'unsupported';

 function emit(dir) {
  for (const fn of listeners) {
   try { fn(dir); } catch {}
  }
 }

 function feed(next) {
  if (!next) return;
  const now = performance.now();
  if (next === candidate) {
   if (next !== lastTarget && now - candidateSince >= HOLD_MS) {
    lastTarget = next;
    if (override === null) emit(next);
   }
  } else {
   candidate = next;
   candidateSince = now;
  }
 }

 function onMotion(e) {
  const acc = e?.accelerationIncludingGravity;
  if (!acc || acc.x == null || acc.y == null) return;
  const x = Number(acc.x), y = Number(acc.y), z = Number(acc.z || 0);
  // Ignore phone lying nearly flat on a table
  if (Math.abs(z) > 7.8) return;
  const ax = Math.abs(x), ay = Math.abs(y);
  // Hysteresis: enter landscape past ~52°; return to portrait past ~28°
  if (ax > 7.0 && ax > ay * 1.45) {
   // Device rotated CCW (left side down, x > 0) -> rotate UI +90° CW or vice versa depending on browser frame
   // Standard mobile accelerometer: right side down => x < 0, left side down => x > 0
   feed(x > 0 ? 'cw' : 'ccw');
  } else if (ay > 6.6 && ay > ax * 1.45) {
   feed('portrait');
  }
 }

 function onOrientation(e) {
  if (e?.gamma == null || e?.beta == null) return;
  const g = Number(e.gamma), b = Number(e.beta);
  // Ignore nearly flat orientation
  if (Math.abs(b) < 18 && Math.abs(g) < 25) return;
  if (Math.abs(b) < 52 && Math.abs(g) > 50) {
   feed(g > 0 ? 'ccw' : 'cw');
  } else if (Math.abs(b) > 55 && Math.abs(g) < 30) {
   feed('portrait');
  }
 }

 function startListening() {
  if (listening) return;
  if (hasMotion) {
   window.addEventListener('devicemotion', onMotion, { passive: true });
   listening = true;
  } else if (hasOrient) {
   window.addEventListener('deviceorientation', onOrientation, { passive: true });
   listening = true;
  }
 }

 async function requestPermission() {
  if (permissionState === 'granted') { startListening(); return true; }
  if (permissionState === 'denied' || permissionState === 'unsupported') return false;
  const reqMotion = hasMotion && typeof window.DeviceMotionEvent.requestPermission === 'function';
  const reqOrient = hasOrient && typeof window.DeviceOrientationEvent.requestPermission === 'function';
  if (!reqMotion && !reqOrient) {
   permissionState = 'granted';
   startListening();
   return true;
  }
  try {
   let ok = false;
   if (reqMotion) ok = (await window.DeviceMotionEvent.requestPermission()) === 'granted';
   if (!ok && reqOrient) ok = (await window.DeviceOrientationEvent.requestPermission()) === 'granted';
   permissionState = ok ? 'granted' : 'denied';
   if (ok) startListening();
   return ok;
  } catch {
   permissionState = 'denied';
   return false;
  }
 }

 // Non-iOS browsers don't require permission — begin listening immediately.
 if (permissionState === 'unknown') {
  const needsReq =
   (hasMotion && typeof window.DeviceMotionEvent.requestPermission === 'function') ||
   (hasOrient && typeof window.DeviceOrientationEvent.requestPermission === 'function');
  if (!needsReq && (hasMotion || hasOrient)) {
   permissionState = 'granted';
   startListening();
  }
 }

 const bridge = {
  get permissionState() { return permissionState; },
  get sensorDir() { return lastTarget; },
  get override() { return override; },
  setOverride(next) { override = next; },
  requestPermission,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  // Safe hook for testing or manual simulation
  _simulate(dir) { lastTarget = dir; emit(dir); },
 };
 window[GLOBAL_KEY] = bridge;
 return bridge;
}

export function requestSensorPermission() {
 const b = createSensorBridge();
 return b ? b.requestPermission() : Promise.resolve(false);
}

// Cancel any active pointer gestures on rotation so joysticks / drags never stick
function releaseActiveGestures(root) {
 try {
  const targets = root ? [root, ...root.querySelectorAll('canvas')] : [document];
  for (const el of targets) {
   el.dispatchEvent(new Event('juljakten:cancel-input', { bubbles: true }));
  }
  window.dispatchEvent(new CustomEvent('juljakten:orientation-release'));
 } catch {}
}

// Global CSS for both CW (+90deg) and CCW (-90deg) forced landscape with safe-area padding
function ensureGlobalCss() {
 if (typeof document === 'undefined' || document.getElementById('julOrientationCss')) return;
 const st = document.createElement('style');
 st.id = 'julOrientationCss';
 st.textContent = `
.jul-wide-forced{
 position:fixed!important;
 width:100dvh!important;
 height:100dvw!important;
 left:50%!important;
 top:50%!important;
 right:auto!important;
 bottom:auto!important;
 transform:translate(-50%,-50%) rotate(90deg)!important;
 transform-origin:center center!important;
 padding-top:env(safe-area-inset-right,0px);
 padding-bottom:env(safe-area-inset-left,0px);
 padding-left:env(safe-area-inset-top,0px);
 padding-right:env(safe-area-inset-bottom,0px);
 box-sizing:border-box;
}
.jul-wide-forced.jul-wide-ccw{
 transform:translate(-50%,-50%) rotate(-90deg)!important;
 padding-top:env(safe-area-inset-left,0px);
 padding-bottom:env(safe-area-inset-right,0px);
 padding-left:env(safe-area-inset-bottom,0px);
 padding-right:env(safe-area-inset-top,0px);
}
.jul-rotate-local{
 position:static;min-height:36px;padding:4px 10px;border-radius:10px;
 border:1px solid rgba(255,244,214,.35);background:rgba(16,28,38,.72);
 color:#fff6e2;font:600 12px/1.1 system-ui,-apple-system,sans-serif;
 cursor:pointer;touch-action:manipulation;white-space:nowrap;
}
`;
 document.head.appendChild(st);
}

export function attachOrientation(button, { root = null, onChange = () => {}, notice = null, autoSensor = true } = {}) {
 ensureGlobalCss();
 const bridge = createSensorBridge();
 const q = window.matchMedia('(orientation: landscape)');
 const touch = window.matchMedia('(any-pointer:coarse), (max-width:760px)');
 let forced = false, forcedDir = 'cw', busy = false, closed = false;
 let ownsLock = false, ownsFullscreen = false;
 let wide = null, lastForced = null, lastDir = null, pendingNotice = null;

 function tell(message) {
  if (notice) { notice.textContent = message; notice.hidden = !message; }
 }

 function applyClasses(isForced, dir, isNativeWide) {
  const isWide = isForced || isNativeWide;
  if (!root) return;
  root.classList.toggle('jul-wide', isWide && touch.matches);
  root.classList.toggle('jul-wide-forced', isForced);
  root.classList.toggle('jul-wide-ccw', isForced && dir === 'ccw');
 }

 function sync() {
  if (closed) return;
  // Never double-rotate if OS viewport is already landscape
  if (q.matches && forced) {
   forced = false;
   applyClasses(false, 'cw', true);
  }
  const next = forced || q.matches;
  applyClasses(forced, forcedDir, q.matches);
  if (button) {
   button.textContent = next ? '▯ Stående' : '▭ Liggande';
   button.setAttribute('aria-label', next ? 'Byt till stående skärm' : 'Byt till liggande skärm');
   button.setAttribute('aria-pressed', String(next));
   button.hidden = !touch.matches;
  }
  const changed = wide !== next || lastForced !== forced || lastDir !== forcedDir;
  if (changed) {
   const hadPrev = wide !== null;
   wide = next; lastForced = forced; lastDir = forcedDir;
   if (hadPrev) releaseActiveGestures(root);
   onChange({ wide: next, forced, dir: forced ? forcedDir : (q.matches ? 'native-landscape' : 'portrait') });
   // Second layout tick so canvas sizes settle after CSS transform applies
   requestAnimationFrame(() => {
    if (!closed) {
     try { onChange({ wide: next, forced, dir: forced ? forcedDir : (q.matches ? 'native-landscape' : 'portrait') }); } catch {}
     window.dispatchEvent(new CustomEvent('juljakten:orientation-change', { detail: { wide: next, forced, dir: forced ? forcedDir : (q.matches ? 'native-landscape' : 'portrait') } }));
    }
   });
  }
  if (pendingNotice !== null && q.matches === pendingNotice) { pendingNotice = null; tell(''); }
 }

 // React automatically when the user physically tilts their phone
 const unsubSensor = (autoSensor && bridge) ? bridge.subscribe((dir) => {
  if (closed || !touch.matches || q.matches || !root) return;
  if (bridge.override !== null) return;
  if (dir === 'portrait') {
   if (forced) { forced = false; forcedDir = 'cw'; tell(''); sync(); }
  } else if (dir === 'cw' || dir === 'ccw') {
   if (!forced || forcedDir !== dir) {
    forced = true; forcedDir = dir; tell(''); sync();
   }
  }
 }) : null;

 async function toggle() {
  if (busy || closed) return;
  busy = true;
  // Opportunistically request iOS sensor permission from this explicit gesture
  bridge?.requestPermission?.().catch?.(() => {});
  const toWide = !(forced || q.matches);
  pendingNotice = null;
  tell('');
  try {
   if (!toWide && forced) {
    forced = false; forcedDir = 'cw';
    bridge?.setOverride?.('portrait');
    tell('');
    return;
   }
   if (toWide && !document.fullscreenElement && document.documentElement.requestFullscreen) {
    try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); ownsFullscreen = true; } catch {}
   }
   if (closed) { if (ownsFullscreen && document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); return; }
   try {
    if (!screen.orientation?.lock) throw Error('Orientation lock unavailable');
    await screen.orientation.lock(toWide ? 'landscape' : 'portrait');
    ownsLock = true;
    bridge?.setOverride?.(null);
    if (closed) { screen.orientation.unlock?.(); return; }
    tell('');
   } catch {
    if (toWide && root && !q.matches) {
     forced = true; forcedDir = 'cw';
     bridge?.setOverride?.('cw');
     tell('');
    } else {
     try { screen.orientation?.unlock?.(); } catch {}
     ownsLock = false;
     pendingNotice = toWide;
     tell(toWide ? 'Vrid mobilen åt sidan. Aktivera automatisk rotation om det behövs.' : 'Vrid mobilen tillbaka till stående läge.');
    }
   }
  } finally {
   busy = false;
   sync();
  }
 }

 function resize() { sync(); }
 function fullscreenChange() { if (!document.fullscreenElement) ownsFullscreen = false; sync(); }
 button?.addEventListener('click', toggle);
 window.addEventListener('resize', resize);
 q.addEventListener?.('change', resize);
 document.addEventListener('fullscreenchange', fullscreenChange);
 sync();

 return {
  dispose() {
   closed = true;
   unsubSensor?.();
   button?.removeEventListener('click', toggle);
   window.removeEventListener('resize', resize);
   q.removeEventListener?.('change', resize);
   document.removeEventListener('fullscreenchange', fullscreenChange);
   if (ownsLock) try { screen.orientation?.unlock?.(); } catch {}
   if (ownsFullscreen && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
   root?.classList.remove('jul-wide', 'jul-wide-forced', 'jul-wide-ccw');
  },
  sync,
  setAuto() { bridge?.setOverride?.(null); },
 };
}
