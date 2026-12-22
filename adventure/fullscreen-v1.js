/* Juljakten i Alfta — v4.15 Native Mobile Fullscreen Controller.
 *
 * Strictly scoped mobile usability enhancement:
 *  - Requests native Fullscreen API on document.documentElement (entire game document,
 *    never just the canvas) directly inside the "Starta Spelet" user gesture on supported
 *    mobile browsers.
 *  - Provides discreet Swedish toggle buttons ("Helskärm" / "Avsluta helskärm") that
 *    automatically hide when native fullscreen is unsupported (e.g. iPhone Safari or
 *    restricted in-app WebViews).
 *  - Handles rejection, exit, rotation, dynamic viewport resizing (visualViewport),
 *    device notches (viewport-fit=cover + safe-area-inset-*), and social media in-app
 *    browsers gracefully without warnings, blocking dialogs, service workers, or caching changes.
 *  - Never interferes with audio unlocking, save data, or game initialization.
 */

export const LABEL_ENTER = 'Helskärm';
export const LABEL_EXIT = 'Avsluta helskärm';

export function getFullscreenElement(doc = typeof document !== 'undefined' ? document : null) {
 if (!doc) return null;
 return (
  doc.fullscreenElement ||
  doc.webkitFullscreenElement ||
  doc.mozFullScreenElement ||
  doc.msFullscreenElement ||
  null
 );
}

export function isFullscreen(doc = typeof document !== 'undefined' ? document : null) {
 return Boolean(getFullscreenElement(doc));
}

export function canUseFullscreen(doc = typeof document !== 'undefined' ? document : null) {
 if (!doc || !doc.documentElement) return false;
 const el = doc.documentElement;
 const enabled =
  doc.fullscreenEnabled ??
  doc.webkitFullscreenEnabled ??
  doc.mozFullScreenEnabled ??
  doc.msFullscreenEnabled;
 if (enabled === false || enabled === undefined || enabled === null) return false;
 return (
  typeof el.requestFullscreen === 'function' ||
  typeof el.webkitRequestFullscreen === 'function' ||
  typeof el.mozRequestFullScreen === 'function' ||
  typeof el.msRequestFullscreen === 'function'
 );
}

export function isInAppBrowser(nav = typeof navigator !== 'undefined' ? navigator : null) {
 const ua = String(nav?.userAgent || '');
 return /\b(FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|BytedanceWebview|Musical_ly|Twitter|LinkedInApp|MicroMessenger|Pinterest)\b/i.test(ua) ||
  (/\bAndroid\b/i.test(ua) && /\bwv\b/i.test(ua));
}

export function isIOSPhone(nav = typeof navigator !== 'undefined' ? navigator : null) {
 const ua = String(nav?.userAgent || '');
 return /iPhone|iPod/i.test(ua);
}

/**
 * True on mobile/tablet browsers where tapping "Starta Spelet" should automatically
 * request native fullscreen (if supported). False on desktop monitors so desktop
 * players are not unexpectedly pulled into fullscreen unless they click the toggle.
 */
export function isLikelyMobile(
 win = typeof window !== 'undefined' ? window : null,
 nav = typeof navigator !== 'undefined' ? navigator : null
) {
 if (!win) return false;
 const ua = String(nav?.userAgent || '');
 if (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(ua)) return true;
 // iPadOS 13+ desktop UA masquerade
 if (nav?.platform === 'MacIntel' && Number(nav?.maxTouchPoints || 0) > 1) return true;
 if (typeof win.matchMedia === 'function') {
  if (win.matchMedia('(pointer: coarse)').matches) return true;
  const anyCoarse = win.matchMedia('(any-pointer: coarse)').matches;
  const fine = win.matchMedia('(pointer: fine)').matches;
  const shortSide = Math.min(Number(win.innerWidth || 0), Number(win.innerHeight || 0));
  if (anyCoarse && !fine && shortSide > 0 && shortSide <= 920) return true;
 }
 return false;
}

export function createFullscreenController({
 win = typeof window !== 'undefined' ? window : null,
 doc = typeof document !== 'undefined' ? document : null,
 nav = typeof navigator !== 'undefined' ? navigator : null
} = {}) {
 const buttons = new Set();
 const listeners = new Set();
 let disposed = false;
 let lastActive = isFullscreen(doc);
 let resizeRaf = 0;

 function emit(active) {
  const detail = {
   active: Boolean(active),
   supported: canUseFullscreen(doc),
   mobile: isLikelyMobile(win, nav),
   inApp: isInAppBrowser(nav)
  };
  for (const fn of listeners) {
   try { fn(detail); } catch {}
  }
  try {
   win?.dispatchEvent?.(new CustomEvent('juljakten:fullscreen-change', { detail }));
  } catch {}
 }

 function syncViewportVars() {
  if (!doc?.documentElement || !win) return;
  try {
   const vv = win.visualViewport;
   const vw = Math.round(vv?.width || win.innerWidth || 0);
   const vh = Math.round(vv?.height || win.innerHeight || 0);
   if (vw > 0) doc.documentElement.style.setProperty('--jul-vw', vw + 'px');
   if (vh > 0) doc.documentElement.style.setProperty('--jul-vh', vh + 'px');
  } catch {}
 }

 function syncButton(btn) {
  if (!btn) return;
  const supported = canUseFullscreen(doc);
  if (!supported) {
   btn.hidden = true;
   btn.setAttribute('aria-hidden', 'true');
   return;
  }
  const active = isFullscreen(doc);
  const label = active ? LABEL_EXIT : LABEL_ENTER;
  btn.hidden = false;
  btn.removeAttribute('aria-hidden');
  btn.textContent = (active ? '⤢ ' : '⛶ ') + label;
  btn.setAttribute('aria-label', label);
  btn.setAttribute('aria-pressed', String(active));
  btn.title = label;
 }

 function syncAll(dispatchResize = false) {
  if (disposed) return;
  const supported = canUseFullscreen(doc);
  const active = isFullscreen(doc);
  if (doc?.documentElement?.classList) {
   doc.documentElement.classList.toggle('jul-fs-supported', supported);
   doc.documentElement.classList.toggle('jul-fs-active', active);
  }
  syncViewportVars();
  for (const btn of buttons) syncButton(btn);

  const changed = active !== lastActive;
  lastActive = active;
  if (changed) emit(active);

  if ((changed || dispatchResize) && win) {
   try { win.dispatchEvent(new Event('resize')); } catch {}
   if (typeof win.requestAnimationFrame === 'function') {
    if (resizeRaf) win.cancelAnimationFrame(resizeRaf);
    resizeRaf = win.requestAnimationFrame(() => {
     resizeRaf = 0;
     if (disposed) return;
     syncViewportVars();
     try { win.dispatchEvent(new Event('resize')); } catch {}
    });
   }
  }
 }

 function requestWholeDocumentFullscreen({ navigationUI = 'hide' } = {}) {
  if (!canUseFullscreen(doc)) return Promise.resolve(false);
  if (isFullscreen(doc)) return Promise.resolve(true);
  const el = doc.documentElement;
  let result = null;
  try {
   if (typeof el.requestFullscreen === 'function') {
    try {
     result = el.requestFullscreen({ navigationUI });
    } catch {
     // Some WebViews/browsers throw TypeError on the options argument
     result = el.requestFullscreen();
    }
   } else if (typeof el.webkitRequestFullscreen === 'function') {
    result = el.webkitRequestFullscreen();
   } else if (typeof el.mozRequestFullScreen === 'function') {
    result = el.mozRequestFullScreen();
   } else if (typeof el.msRequestFullscreen === 'function') {
    result = el.msRequestFullscreen();
   } else {
    return Promise.resolve(false);
   }
  } catch {
   syncAll(false);
   return Promise.resolve(false);
  }

  if (result && typeof result.then === 'function') {
   return result.then(
    () => { syncAll(true); return isFullscreen(doc); },
    () => { syncAll(false); return false; }
   );
  }
  // Legacy non-Promise WebKit implementation
  return Promise.resolve().then(() => {
   syncAll(true);
   return isFullscreen(doc);
  });
 }

 function exitFullscreen() {
  if (!doc || !isFullscreen(doc)) return Promise.resolve(true);
  let result = null;
  try {
   if (typeof doc.exitFullscreen === 'function') result = doc.exitFullscreen();
   else if (typeof doc.webkitExitFullscreen === 'function') result = doc.webkitExitFullscreen();
   else if (typeof doc.mozCancelFullScreen === 'function') result = doc.mozCancelFullScreen();
   else if (typeof doc.msExitFullscreen === 'function') result = doc.msExitFullscreen();
   else return Promise.resolve(false);
  } catch {
   syncAll(false);
   return Promise.resolve(false);
  }
  if (result && typeof result.then === 'function') {
   return result.then(
    () => { syncAll(true); return !isFullscreen(doc); },
    () => { syncAll(false); return !isFullscreen(doc); }
   );
  }
  return Promise.resolve().then(() => {
   syncAll(true);
   return !isFullscreen(doc);
  });
 }

 function toggleFullscreen() {
  if (!canUseFullscreen(doc)) return Promise.resolve(false);
  return isFullscreen(doc) ? exitFullscreen() : requestWholeDocumentFullscreen({ navigationUI: 'hide' });
 }

 /**
  * Must be invoked synchronously inside the "Starta Spelet" click user gesture.
  * Only enters automatically on supported mobile browsers; never throws or blocks startup.
  */
 function enterOnMobileStart() {
  if (!canUseFullscreen(doc) || !isLikelyMobile(win, nav)) {
   return Promise.resolve(false);
  }
  if (isFullscreen(doc)) return Promise.resolve(true);
  return requestWholeDocumentFullscreen({ navigationUI: 'hide' });
 }

 function registerButton(btn) {
  if (!btn) return () => {};
  buttons.add(btn);
  const onClick = (e) => {
   e?.stopPropagation?.();
   toggleFullscreen();
  };
  btn.addEventListener('click', onClick);
  syncButton(btn);
  return () => {
   btn.removeEventListener('click', onClick);
   buttons.delete(btn);
  };
 }

 function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
 }

 const onFsChange = () => syncAll(true);
 const onFsError = () => syncAll(false);
 const onViewportResize = () => syncViewportVars();

 doc?.addEventListener?.('fullscreenchange', onFsChange);
 doc?.addEventListener?.('webkitfullscreenchange', onFsChange);
 doc?.addEventListener?.('mozfullscreenchange', onFsChange);
 doc?.addEventListener?.('MSFullscreenChange', onFsChange);
 doc?.addEventListener?.('fullscreenerror', onFsError);
 doc?.addEventListener?.('webkitfullscreenerror', onFsError);
 win?.addEventListener?.('resize', onViewportResize, { passive: true });
 win?.addEventListener?.('orientationchange', onViewportResize, { passive: true });
 win?.visualViewport?.addEventListener?.('resize', onViewportResize, { passive: true });

 syncAll(false);

 return {
  canUseFullscreen: () => canUseFullscreen(doc),
  isFullscreen: () => isFullscreen(doc),
  isLikelyMobile: () => isLikelyMobile(win, nav),
  isInAppBrowser: () => isInAppBrowser(nav),
  isIOSPhone: () => isIOSPhone(nav),
  enterFullscreen: requestWholeDocumentFullscreen,
  enterOnMobileStart,
  exitFullscreen,
  toggleFullscreen,
  registerButton,
  onChange,
  sync: () => syncAll(false),
  dispose() {
   disposed = true;
   if (resizeRaf && win?.cancelAnimationFrame) win.cancelAnimationFrame(resizeRaf);
   doc?.removeEventListener?.('fullscreenchange', onFsChange);
   doc?.removeEventListener?.('webkitfullscreenchange', onFsChange);
   doc?.removeEventListener?.('mozfullscreenchange', onFsChange);
   doc?.removeEventListener?.('MSFullscreenChange', onFsChange);
   doc?.removeEventListener?.('fullscreenerror', onFsError);
   doc?.removeEventListener?.('webkitfullscreenerror', onFsError);
   win?.removeEventListener?.('resize', onViewportResize);
   win?.removeEventListener?.('orientationchange', onViewportResize);
   win?.visualViewport?.removeEventListener?.('resize', onViewportResize);
   buttons.clear();
   listeners.clear();
  }
 };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__julFullscreen) {
 window.__julFullscreen = createFullscreenController();
}
