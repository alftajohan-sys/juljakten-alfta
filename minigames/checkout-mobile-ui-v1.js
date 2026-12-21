/* Juljakten i Alfta — v3.87 Dedicated Native Mobile-Game Checkout UI (ICA & Ekmans Pilot).
 *
 * Strictly scoped to .jul-mobile-native.jm-checkout — desktop layout remains 100% untouched.
 * Reads directly from the existing DOM / game state with zero duplicated logic.
 */
import { attachMobileShell } from './mobile-shell-v1.js';

const THEMES = {
 ica: {
  brand: 'ICA',
  accent: '#e03142',
  accentText: '#ff9ca5',
  accentGrad: 'linear-gradient(180deg,#dc3445,#b41d2e)',
  surface: 'rgba(20,38,44,.88)',
  drawerBg: 'linear-gradient(180deg,rgba(26,46,54,.96),rgba(16,31,38,.98))',
 },
 ekmans: {
  brand: 'EKMANS',
  accent: '#4e7c5d',
  accentText: '#d4ecb9',
  accentGrad: 'linear-gradient(180deg,#528261,#365a42)',
  surface: 'rgba(24,44,35,.88)',
  drawerBg: 'linear-gradient(180deg,rgba(31,54,43,.96),rgba(19,36,28,.98))',
 },
};

function ensureCheckoutMobileCss() {
 if (typeof document === 'undefined' || document.getElementById('julCheckoutMobileCss')) return;
 const st = document.createElement('style');
 st.id = 'julCheckoutMobileCss';
 st.textContent = `
/* ============================================================================
   DEDICATED NATIVE MOBILE-GAME CHECKOUT UI (ICA & EKMANS)
   Active ONLY when .jul-mobile-native.jm-checkout is present. Desktop untouched.
   ============================================================================ */

/* --- Shared mobile top bar (single crisp floating pill row) --- */
.jul-mobile-native.jm-checkout,.jul-mobile-native.jm-checkout *{box-sizing:border-box!important}
.jul-mobile-native.jm-checkout .top{
 position:absolute!important;
 top:max(8px,var(--jm-safe-t))!important;
 left:max(8px,var(--jm-safe-l))!important;
 right:max(8px,var(--jm-safe-r))!important;
 display:flex!important;
 align-items:center!important;
 justify-content:space-between!important;
 flex-wrap:nowrap!important;
 gap:6px!important;
 z-index:4!important;
}
.jul-mobile-native.jm-checkout .top .panel{
 background:var(--jm-co-surface)!important;
 border:1px solid rgba(255,245,222,.22)!important;
 border-radius:14px!important;
 padding:6px 10px!important;
 box-shadow:0 6px 18px rgba(0,0,0,.32)!important;
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
 flex:0 1 auto!important;
 min-width:0!important;
}
/* Store + customer progress pill (left) */
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel:first-child{
 display:flex!important;flex-direction:column!important;justify-content:center!important;
 min-width:96px!important;flex:0 1 auto!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel:first-child > b{
 font-size:11px!important;letter-spacing:.04em!important;line-height:1.1!important;
 color:var(--jm-co-accent-text)!important;white-space:nowrap!important;
}
/* Hide redundant "Kassasimulator" subtitle on mobile to keep HUD game-like & clean */
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel:first-child > div:not(.progress){
 display:none!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .progress{
 font-size:14px!important;font-weight:800!important;color:#fff9ec!important;
 margin-top:2px!important;line-height:1.15!important;white-space:nowrap!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .progress:after{
 height:4px!important;margin-top:4px!important;
}

/* Price + scanned items hero pill (center) */
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel:nth-child(2){
 display:flex!important;flex-direction:column!important;align-items:flex-end!important;
 justify-content:center!important;text-align:right!important;
 margin-left:auto!important;flex:0 1 auto!important;
 padding:5px 12px!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel:nth-child(2) > div:first-child{
 font-size:10px!important;font-weight:750!important;letter-spacing:.06em!important;
 color:rgba(255,246,226,.78)!important;line-height:1.05!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel b.total{
 font-size:26px!important;font-weight:900!important;line-height:1.05!important;
 color:#fffdf5!important;font-variant-numeric:tabular-nums!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .top .panel .count{
 font-size:11px!important;font-weight:650!important;color:#cbe0dc!important;
 line-height:1.15!important;margin-top:1px!important;white-space:nowrap!important;
}

/* Action buttons cluster (fullscreen + rotate + exit) */
.jul-mobile-native.jm-checkout .jm-top-actions{
 display:flex!important;align-items:center!important;gap:5px!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-checkout .exit{
 min-height:44px!important;min-width:56px!important;padding:0 12px!important;
 border-radius:12px!important;font-size:14px!important;font-weight:800!important;
 background:var(--jm-co-accent-grad)!important;color:#fffaf0!important;
 border:1px solid rgba(255,245,225,.28)!important;
 box-shadow:0 4px 12px rgba(0,0,0,.28)!important;
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
}
.jul-mobile-native.jm-checkout .exit:active{transform:scale(.95)!important}

/* --- Contextual floating prompt pill (replaces bulky desktop footer slab) --- */
.jul-mobile-native.jul-mobile-v3.jm-checkout .jul-checkout-rail{
 left:50%!important;right:auto!important;
 bottom:max(14px,var(--jm-safe-b))!important;
 transform:translateX(-50%)!important;
 width:auto!important;max-width:min(calc(100vw - 24px),440px)!important;
 min-height:0!important;
 padding:10px 18px!important;
 border-radius:16px!important;
 border:1.5px solid rgba(243,207,128,.5)!important;
 background:var(--jm-co-surface)!important;
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
 box-shadow:0 8px 24px rgba(0,0,0,.38)!important;
 gap:2px!important;
 transition:opacity .18s ease,transform .2s ease!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .jul-checkout-rail .status{
 font-size:16px!important;font-weight:800!important;line-height:1.22!important;
 color:#fff9ec!important;
}
.jul-mobile-native.jul-mobile-v3.jm-checkout .jul-checkout-rail .sub{
 font-size:13.5px!important;font-weight:550!important;line-height:1.25!important;
 color:#d7e9e6!important;
}

/* --- Dedicated Native Mobile Card Terminal & Cash Drawer --- */
.jul-mobile-native.jm-checkout .jm-term-head{
 display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:8px!important;margin-bottom:8px!important;padding:0 2px!important;
}
.jul-mobile-native.jm-checkout .jm-term-title{
 font-size:13px!important;font-weight:800!important;letter-spacing:.03em!important;
 text-transform:uppercase!important;color:#dcebe8!important;
}
.jul-mobile-native.jm-checkout .jm-term-due{
 font-size:14px!important;font-weight:850!important;color:#1b2c26!important;
 background:#f3cf80!important;border-radius:999px!important;padding:3px 10px!important;
 font-variant-numeric:tabular-nums!important;white-space:nowrap!important;
}
.jul-mobile-native.jm-checkout .terminal{
 max-width:none!important;width:100%!important;margin:0!important;
 background:var(--jm-co-drawer)!important;
 border:1.5px solid rgba(243,207,128,.42)!important;
 border-radius:20px!important;
 padding:12px!important;
 box-shadow:0 14px 36px rgba(0,0,0,.48)!important;
 backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
}
.jul-mobile-native.jm-checkout .terminal .entry{
 background:#c6ebd0!important;color:#10352d!important;
 border:2px solid #0e2824!important;border-radius:10px!important;
 font:900 28px/1.15 ui-monospace,SFMono-Regular,Menlo,monospace!important;
 padding:8px 12px!important;text-align:right!important;
 box-shadow:inset 0 2px 6px rgba(0,0,0,.18)!important;
}
.jul-mobile-native.jm-checkout .pad{
 display:grid!important;grid-template-columns:repeat(3,1fr)!important;
 gap:8px!important;margin:10px 0!important;
}
.jul-mobile-native.jm-checkout .pad button{
 min-height:50px!important;padding:0!important;
 border-radius:12px!important;
 background:linear-gradient(180deg,#ffffff,#e6ebe7)!important;
 color:#1a3034!important;
 font:800 22px/1 system-ui,-apple-system,sans-serif!important;
 box-shadow:0 3px 0 rgba(10,24,28,.35)!important;
 touch-action:manipulation!important;
 transition:transform .08s ease!important;
}
.jul-mobile-native.jm-checkout .pad button:active{
 transform:translateY(2px) scale(.97)!important;
 box-shadow:0 1px 0 rgba(10,24,28,.35)!important;
}
.jul-mobile-native.jm-checkout .cardconfirm{
 min-height:52px!important;border-radius:14px!important;
 background:linear-gradient(180deg,#2ca35d,#1f7d46)!important;
 color:#fffdf7!important;font:800 17px/1 system-ui,-apple-system,sans-serif!important;
 box-shadow:0 4px 0 rgba(11,55,28,.45)!important;
 touch-action:manipulation!important;
}
.jul-mobile-native.jm-checkout .cardconfirm:active{transform:translateY(2px)!important}

/* Cash drawer fallback */
.jul-mobile-native.jm-checkout .cash{
 background:var(--jm-co-drawer)!important;
 border:1.5px solid rgba(243,207,128,.42)!important;
 border-radius:20px!important;padding:12px!important;
 box-shadow:0 14px 36px rgba(0,0,0,.48)!important;
}
.jul-mobile-native.jm-checkout .cashinfo{font-size:15px!important;font-weight:800!important;margin-bottom:6px!important}
.jul-mobile-native.jm-checkout .denoms{grid-template-columns:repeat(3,1fr)!important;gap:8px!important}
.jul-mobile-native.jm-checkout .denoms button{min-height:48px!important;font-size:16px!important;border-radius:12px!important}
.jul-mobile-native.jm-checkout .undo,.jul-mobile-native.jm-checkout .confirm{min-height:46px!important;font-size:15px!important;border-radius:12px!important;padding:0 16px!important}

/* --- PORTRAIT SPECIFIC: Bottom POS Drawer leaves customer & shelves wide open above --- */
.jul-mobile-native.jul-mobile-v3.jul-mobile-portrait.jm-checkout.paying .bottom{
 left:max(10px,var(--jm-safe-l))!important;
 right:max(10px,var(--jm-safe-r))!important;
 bottom:max(10px,var(--jm-safe-b))!important;
 transform:none!important;
 width:auto!important;
 max-width:390px!important;
 margin:0 auto!important;
 z-index:6!important;
}
/* Move concise feedback pill smoothly ABOVE the keypad drawer in portrait */
.jul-mobile-native.jul-mobile-v3.jul-mobile-portrait.jm-checkout.paying .jul-checkout-rail{
 bottom:auto!important;
 top:max(72px,calc(var(--jm-safe-t) + 66px))!important;
 padding:7px 14px!important;
 z-index:5!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-portrait.jm-checkout.paying .jul-checkout-rail .sub{display:none!important}

/* --- LANDSCAPE SPECIFIC: Right-docked POS Panel keeps full 1.22x customer visible on left --- */
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .top{
 top:max(6px,var(--jm-safe-t))!important;
 gap:6px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .top .panel{
 padding:4px 10px!important;border-radius:12px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .top .panel b.total{font-size:22px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .top .progress{font-size:13px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .jul-checkout-rail{
 bottom:max(8px,var(--jm-safe-b))!important;
 padding:6px 16px!important;border-radius:999px!important;
 width:auto!important;max-width:min(74vw,480px)!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .jul-checkout-rail .status{font-size:15px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout .jul-checkout-rail .sub{font-size:12.5px!important}

/* Right-docked POS keypad in landscape (fits inside 390px height cleanly!) */
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .top .panel:nth-child(2){display:none!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .bottom{
 left:auto!important;
 right:max(10px,var(--jm-safe-r))!important;
 top:max(54px,calc(var(--jm-safe-t) + 48px))!important;
 bottom:max(8px,var(--jm-safe-b))!important;
 transform:none!important;
 width:min(44vw,296px)!important;
 display:flex!important;align-items:center!important;
 z-index:6!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .bottom > .panel{width:100%!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .terminal{
 padding:9px 10px!important;border-radius:16px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .jm-term-head{margin-bottom:5px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .jm-term-title{font-size:11.5px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .jm-term-due{font-size:12.5px!important;padding:2px 8px!important}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .terminal .entry{
 font-size:22px!important;padding:5px 10px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .pad{
 gap:5px!important;margin:6px 0!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .pad button{
 min-height:40px!important;font-size:18px!important;border-radius:9px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .cardconfirm{
 min-height:42px!important;font-size:15px!important;border-radius:11px!important;
}
/* Shift status pill to lower-left in landscape while paying so it never collides with keypad */
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .jul-checkout-rail{
 left:max(10px,var(--jm-safe-l))!important;
 transform:none!important;
 max-width:min(48vw,380px)!important;
 text-align:left!important;align-items:flex-start!important;
 padding:7px 12px!important;border-radius:12px!important;
}
.jul-mobile-native.jul-mobile-v3.jul-mobile-landscape.jm-checkout.paying .jul-checkout-rail .sub{display:none!important}

/* --- Native Mobile Victory Overlay --- */
.jul-mobile-native.jm-checkout .finish .panel{
 width:min(calc(100vw - 32px),380px)!important;
 padding:22px 18px!important;border-radius:20px!important;
 border:1.5px solid rgba(243,207,128,.45)!important;
 background:var(--jm-co-drawer)!important;
}
.jul-mobile-native.jm-checkout .finish h1{font-size:24px!important;margin:6px 0 8px!important}
.jul-mobile-native.jm-checkout .finish p{font-size:15px!important;line-height:1.4!important;margin:6px 0!important}
.jul-mobile-native.jm-checkout .finish button{
 width:100%!important;min-height:52px!important;margin-top:12px!important;
 font-size:17px!important;border-radius:14px!important;
 background:var(--jm-co-accent-grad)!important;
}

/* Friendly orientation toast */
.jul-mobile-native.jm-checkout .jm-ori-notice{
 position:absolute!important;left:50%!important;top:max(62px,calc(var(--jm-safe-t) + 56px))!important;
 transform:translateX(-50%)!important;z-index:10!important;pointer-events:none!important;
 background:rgba(14,30,36,.94)!important;color:#fff7e2!important;
 border:1px solid rgba(243,207,128,.55)!important;border-radius:12px!important;
 padding:8px 14px!important;font-size:14px!important;font-weight:700!important;
 max-width:86vw!important;text-align:center!important;box-shadow:0 6px 20px rgba(0,0,0,.4)!important;
}
`;
 document.head.appendChild(st);
}

/**
 * Enhances an existing checkout UI container with the dedicated native mobile-game interface.
 * Desktop remains completely untouched when !isMobilePresentation().
 */
export function attachCheckoutMobileUI(ui, store = 'ica') {
 ensureCheckoutMobileCss();
 const theme = THEMES[store] || THEMES.ica;
 ui.classList.add('jm-checkout', `jm-store-${store}`);
 ui.style.setProperty('--jm-co-accent', theme.accent);
 ui.style.setProperty('--jm-co-accent-text', theme.accentText);
 ui.style.setProperty('--jm-co-accent-grad', theme.accentGrad);
 ui.style.setProperty('--jm-co-surface', theme.surface);
 ui.style.setProperty('--jm-co-drawer', theme.drawerBg);

 // Wrap top action cluster with mobile-only fullscreen & rotate controls (hidden on desktop)
 const topBar = ui.querySelector('.top');
 const exitBtn = ui.querySelector('.exit');
 let fsBtn = null, rotBtn = null, noticeEl = null;
 if (topBar && exitBtn) {
  const cluster = document.createElement('div');
  cluster.className = 'jm-top-actions';

  fsBtn = document.createElement('button');
  fsBtn.type = 'button';
  fsBtn.className = 'jm-icon-btn jm-mobile-only';
  fsBtn.textContent = '⛶';
  fsBtn.setAttribute('aria-label', 'Helskärm');

  rotBtn = document.createElement('button');
  rotBtn.type = 'button';
  rotBtn.className = 'jm-icon-btn jm-mobile-only';
  rotBtn.textContent = '▭';
  rotBtn.setAttribute('aria-label', 'Byt skärmläge');

  exitBtn.parentNode.insertBefore(cluster, exitBtn);
  cluster.append(fsBtn, rotBtn, exitBtn);

  noticeEl = document.createElement('div');
  noticeEl.className = 'jm-ori-notice jm-mobile-only';
  noticeEl.setAttribute('role', 'status');
  noticeEl.hidden = true;
  ui.append(noticeEl);
 }

 // Inject mobile-only terminal header displaying the exact amount due right above the keypad
 const terminal = ui.querySelector('.terminal');
 let dueValEl = null;
 if (terminal) {
  const head = document.createElement('div');
  head.className = 'jm-term-head jm-mobile-only';
  head.innerHTML = `<span class="jm-term-title">Kortterminal</span><span class="jm-term-due">Att slå in: <span class="jm-due-val">0 kr</span></span>`;
  terminal.prepend(head);
  dueValEl = head.querySelector('.jm-due-val');
 }

 // Keep rotBtn compact icon-only on mobile checkout so header stays ultra-clean
 const syncRotIcon = () => {
  if (!rotBtn) return;
  const wide = window.matchMedia('(orientation: landscape)').matches;
  rotBtn.textContent = wide ? '▯' : '▭';
 };

 // Attach shared mobile presentation shell (orientationTarget=null so WebGL raycasting stays native)
 const shell = attachMobileShell(ui, {
  fullscreenButton: fsBtn,
  rotateButton: rotBtn,
  orientationTarget: null,
  notice: noticeEl,
  onLayoutChange: syncRotIcon,
 });
 window.addEventListener('resize', syncRotIcon);
 syncRotIcon();

 return {
  syncTotal(total) {
   if (dueValEl) dueValEl.textContent = `${total} kr`;
  },
  sync: () => { shell.sync(); syncRotIcon(); },
  dispose() {
   window.removeEventListener('resize', syncRotIcon);
   shell.dispose();
  },
 };
}
