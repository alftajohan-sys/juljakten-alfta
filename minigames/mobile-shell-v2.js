/* Juljakten i Alfta — v3.87 Shared Native Mobile-Game UI Shell Foundation.
 *
 * Separates presentation into Desktop (unchanged) vs Mobile-Native (.jul-mobile-native).
 * Provides:
 *  - Shared mobile detection & reactive portrait/landscape class syncing
 *  - Shared Juljakten Christmas design tokens, typography, 44-52px touch targets, safe areas
 *  - Graceful fullscreen toggle button (auto-hidden when unsupported, e.g. iOS Safari)
 *  - Automatic integration with mobile-orientation-v2.js (CW/CCW physical rotation + fallback button)
 *  - Zero gameplay logic or state duplication
 */
import { attachOrientation, requestSensorPermission } from './mobile-orientation-v2.js';

export function isMobilePresentation() {
 if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
 const coarse = window.matchMedia('(any-pointer: coarse)').matches;
 const narrow = window.innerWidth <= 760;
 const shortLand = window.innerHeight <= 520 && window.innerWidth > window.innerHeight;
 return narrow || shortLand || (coarse && Math.min(window.innerWidth, window.innerHeight) <= 920);
}

export function canUseFullscreen() {
 if (typeof document === 'undefined') return false;
 const el = document.documentElement;
 return Boolean(
  (document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
  (el?.requestFullscreen || el?.webkitRequestFullscreen)
 );
}

export async function toggleFullscreen() {
 if (!canUseFullscreen()) return false;
 try {
  if (document.fullscreenElement || document.webkitFullscreenElement) {
   await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
   return false;
  }
  const el = document.documentElement;
  if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
  else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
  return true;
 } catch {
  return false;
 }
}

function ensureSharedShellCss() {
 if (typeof document === 'undefined' || document.getElementById('julMobileShellCss')) return;
 const st = document.createElement('style');
 st.id = 'julMobileShellCss';
 st.textContent = `
/* Shared Native Mobile-Game UI Tokens & Primitives (active ONLY under .jul-mobile-native) */
.jul-mobile-native{
 --jm-gold:#f3cf80;
 --jm-cream:#fff9ec;
 --jm-muted:#d5e4e2;
 --jm-surface:rgba(16,35,41,.88);
 --jm-surface-strong:rgba(14,31,37,.95);
 --jm-border:rgba(255,245,220,.22);
 --jm-shadow:0 8px 26px rgba(0,0,0,.36);
 --jm-safe-t:env(safe-area-inset-top,0px);
 --jm-safe-b:env(safe-area-inset-bottom,0px);
 --jm-safe-l:env(safe-area-inset-left,0px);
 --jm-safe-r:env(safe-area-inset-right,0px);
 font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
}
.jul-mobile-native .jm-icon-btn{
 pointer-events:auto!important;
 appearance:none;
 display:inline-flex!important;align-items:center;justify-content:center;
 min-width:44px!important;min-height:44px!important;padding:0 10px!important;
 border-radius:12px!important;
 border:1px solid var(--jm-border)!important;
 background:var(--jm-surface)!important;
 color:var(--jm-cream)!important;
 font:700 15px/1 system-ui,-apple-system,sans-serif!important;
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
 box-shadow:0 4px 12px rgba(0,0,0,.26)!important;
 cursor:pointer;touch-action:manipulation;white-space:nowrap;
 transition:transform .1s ease,background-color .15s ease;
}
.jul-mobile-native .jm-icon-btn:active{transform:scale(.94)!important}
.jul-mobile-native .jm-icon-btn[hidden]{display:none!important}
body .jm-mobile-only{display:none!important}
body .jul-mobile-native .jm-mobile-only{display:flex!important}
body .jul-mobile-native button.jm-mobile-only{display:inline-flex!important}
body .jul-mobile-native .jm-mobile-only[hidden]{display:none!important}
`;
 document.head.appendChild(st);
}

/**
 * Attaches the shared mobile-native presentation shell to a mini-game root element.
 * Desktop layouts remain 100% untouched whenever isMobilePresentation() is false.
 */
export function attachMobileShell(root, {
 rotateButton = null,
 fullscreenButton = null,
 orientationTarget = undefined,
 notice = null,
 onLayoutChange = () => {},
} = {}) {
 ensureSharedShellCss();
 let closed = false;
 let lastKey = '';

 const ori = rotateButton
  ? attachOrientation(rotateButton, {
     root: orientationTarget === undefined ? root : orientationTarget,
     notice,
     onChange: () => sync(),
    })
  : null;

 function syncFullscreenIcon() {
  if (!fullscreenButton) return;
  if (!canUseFullscreen()) {
   fullscreenButton.hidden = true;
   return;
  }
  const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  fullscreenButton.hidden = false;
  fullscreenButton.textContent = active ? '⤢' : '⛶';
  fullscreenButton.setAttribute('aria-label', active ? 'Avsluta helskärm' : 'Helskärm');
  fullscreenButton.setAttribute('aria-pressed', String(active));
  fullscreenButton.title = active ? 'Avsluta helskärm' : 'Helskärm';
 }

 function sync() {
  if (closed || !root) return;
  const mobile = isMobilePresentation();
  const forced = root.classList.contains('jul-wide-forced');
  const landscape = forced || window.innerWidth > window.innerHeight;
  root.classList.toggle('jul-mobile-native', mobile);
  root.classList.toggle('jul-mobile-portrait', mobile && !landscape);
  root.classList.toggle('jul-mobile-landscape', mobile && landscape);
  if (rotateButton) rotateButton.hidden = !mobile;
  syncFullscreenIcon();
  const key = `${mobile}:${landscape}:${forced}:${window.innerWidth}x${window.innerHeight}`;
  if (key !== lastKey) {
   lastKey = key;
   try { onLayoutChange({ mobile, landscape, forced }); } catch {}
  }
 }

 const onFsClick = (e) => {
  e.stopPropagation();
  requestSensorPermission().catch(() => {});
  toggleFullscreen().then(syncFullscreenIcon);
 };
 fullscreenButton?.addEventListener('click', onFsClick);
 window.addEventListener('resize', sync);
 window.addEventListener('orientationchange', sync);
 document.addEventListener('fullscreenchange', syncFullscreenIcon);
 document.addEventListener('webkitfullscreenchange', syncFullscreenIcon);
 sync();

 return {
  sync,
  isMobile: () => root.classList.contains('jul-mobile-native'),
  dispose() {
   closed = true;
   ori?.dispose?.();
   fullscreenButton?.removeEventListener('click', onFsClick);
   window.removeEventListener('resize', sync);
   window.removeEventListener('orientationchange', sync);
   document.removeEventListener('fullscreenchange', syncFullscreenIcon);
   document.removeEventListener('webkitfullscreenchange', syncFullscreenIcon);
   root?.classList.remove('jul-mobile-native', 'jul-mobile-portrait', 'jul-mobile-landscape');
  },
 };
}
