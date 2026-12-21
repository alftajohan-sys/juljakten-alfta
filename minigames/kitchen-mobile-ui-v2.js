/* Juljakten i Alfta — v3.89 Contextual Ingredient Tray UI for Kitchen Mini-Games
 * (Grillhuset & Alfta Restaurang & Pizzeria).
 *
 * Strictly scoped under .jul-mobile-native.jm-kitchen-v2 — desktop stays 100% untouched.
 * Replaces the full mobile ingredient grids with a single large contextual card that:
 *   - Displays ONLY the next required ingredient (or next manual action) from live game state.
 *   - Uses the exact approved ingredient/tool artwork + large Swedish name.
 *   - Preserves manual drag & touch placement without auto-performing actions.
 *   - Shows compact step progress, live baking timers, and paddle balance gauges.
 *   - Collapses the full BESTÄLLNING ticket into an on-demand header button + overlay sheet
 *     so customers and the cooking workspace get maximum screen space.
 *   - Provides genuinely separate Portrait (bottom contextual tray) and Landscape
 *     (right-side vertical contextual dock) layouts.
 */
import { attachMobileShell } from './mobile-shell-v2.js';

function ensureKitchenV2Css() {
 if (typeof document === 'undefined' || document.getElementById('julKitchenV2Css')) return;
 const st = document.createElement('style');
 st.id = 'julKitchenV2Css';
 st.textContent = `
/* Structural wrapper (safe, visually identical on desktop) */
.jm-k-body{display:flex;flex:1 1 0;min-height:0;min-width:0;flex-direction:column;position:relative;overflow:hidden}
.jm-k-stage{position:relative;flex:1 1 0;min-height:0;min-width:0;overflow:hidden}

/* ============================================================================
   v3.89 CONTEXTUAL MOBILE TRAY — GRILLHUSET & ALFTA RESTAURANG & PIZZERIA
   Active ONLY under .jul-mobile-native.jm-kitchen-v2. Desktop untouched.
   ============================================================================ */
.jul-mobile-native.jm-kitchen-v2,.jul-mobile-native.jm-kitchen-v2 *{box-sizing:border-box}

/* Hide legacy full mobile grids & old static footers on mobile */
.jul-mobile-native.jm-kitchen-v2 #grillTiles,
.jul-mobile-native.jm-kitchen-v2 #pzTiles,
.jul-mobile-native.jm-kitchen-v2 .jm-k-legacy-footer{
 display:none!important;
}

/* Header cluster (Order toggle + Fullscreen + Rotate + Exit) */
.jul-mobile-native.jm-kitchen-v2 .jm-k-actions{
 display:inline-flex!important;align-items:center!important;gap:5px!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-order-btn{
 pointer-events:auto!important;appearance:none!important;cursor:pointer!important;
 touch-action:manipulation!important;
 min-height:42px!important;padding:0 11px!important;border-radius:12px!important;
 border:1.5px solid var(--jm-k-accent)!important;
 background:rgba(255,246,226,.16)!important;color:#fff8e6!important;
 font:800 13px/1 system-ui,-apple-system,sans-serif!important;
 white-space:nowrap!important;display:inline-flex!important;align-items:center!important;gap:5px!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-order-btn:active{transform:scale(.95)!important}
.jul-mobile-native.jm-kitchen-v2 .jm-k-order-btn .jm-ord-dot{
 display:inline-block;width:7px;height:7px;border-radius:999px;background:var(--jm-k-accent);
}

/* Compact header styling */
#grillGame.jul-mobile-native.jm-kitchen-v2 > div:first-of-type,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzHeader{
 padding:max(6px,var(--jm-safe-t)) max(8px,var(--jm-safe-r)) 6px max(8px,var(--jm-safe-l))!important;
 gap:4px!important;background:var(--jm-k-header)!important;
 border-bottom:1px solid rgba(255,220,160,.25)!important;
 min-height:50px!important;align-items:center!important;
}
#grillGame.jul-mobile-native.jm-kitchen-v2 > div:first-of-type > div:first-child,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzHeader > div:first-child{
 min-width:0!important;flex:1 1 auto!important;overflow:hidden!important;
}
#grillGame.jul-mobile-native.jm-kitchen-v2 > div:first-of-type > div:first-child > div,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzSubtitle{display:none!important}
#grillGame.jul-mobile-native.jm-kitchen-v2 > div:first-of-type b,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzHeader b{
 font-size:12.5px!important;letter-spacing:.01em!important;line-height:1.1!important;
 display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
}
#grillGame.jul-mobile-native.jm-kitchen-v2 #grillProgress,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzProgress{
 display:none!important; /* shown cleanly inside the Order pill + contextual tray */
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-actions{
 display:inline-flex!important;align-items:center!important;gap:4px!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-order-btn{
 pointer-events:auto!important;appearance:none!important;cursor:pointer!important;
 touch-action:manipulation!important;
 min-height:40px!important;padding:0 9px!important;border-radius:11px!important;
 border:1.5px solid var(--jm-k-accent)!important;
 background:rgba(255,246,226,.16)!important;color:#fff8e6!important;
 font:800 12.5px/1 system-ui,-apple-system,sans-serif!important;
 white-space:nowrap!important;display:inline-flex!important;align-items:center!important;gap:4px!important;
}
#grillGame.jul-mobile-native.jm-kitchen-v2 #grillExit,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 #pzExit{
 min-height:40px!important;min-width:48px!important;padding:0 9px!important;
 border-radius:11px!important;font-size:13px!important;font-weight:800!important;
 background:linear-gradient(180deg,#fff6df,#e7cb9a)!important;color:#2b2118!important;
 border:1px solid #f5deb2!important;white-space:nowrap!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-icon-btn{
 min-height:40px!important;min-width:36px!important;padding:0 6px!important;border-radius:10px!important;font-size:15px!important;
}

/* ==================== MAIN BODY (PORTRAIT vs LANDSCAPE) ==================== */
.jul-mobile-native.jm-kitchen-v2 .jm-k-body{
 display:flex!important;flex:1 1 0!important;min-height:0!important;
 flex-direction:column!important;overflow:hidden!important;position:relative!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-stage{
 position:relative!important;flex:1 1 0!important;min-height:0!important;min-width:0!important;overflow:hidden!important;
}

/* Hide permanent floating order ticket & old feedback banners by default on mobile */
.jul-mobile-native.jm-kitchen-v2 .jul-order-docket,
.jul-mobile-native.jm-kitchen-v2 #grillTicket,
.jul-mobile-native.jm-kitchen-v2 #pzTicket,
.jul-mobile-native.jm-kitchen-v2 #grillFeedback,
.jul-mobile-native.jm-kitchen-v2 #pzHint{
 display:none!important;
}

/* On-demand Order Overview Overlay (toggled by header Order button) */
.jul-mobile-native.jm-kitchen-v2 .jm-k-backdrop{
 display:none!important;position:absolute!important;inset:0!important;z-index:25!important;
 background:rgba(12,24,19,.56)!important;backdrop-filter:blur(2px)!important;-webkit-backdrop-filter:blur(2px)!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .jm-k-backdrop{display:block!important}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .jul-order-docket{
 display:flex!important;flex-direction:column!important;
 position:absolute!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;
 transform:translate(-50%,-50%)!important;z-index:30!important;
 width:min(330px,88vw)!important;max-height:86%!important;overflow:auto!important;
 background:#fff6e2!important;color:#30261e!important;
 border:2px solid #cbb184!important;border-radius:16px!important;
 padding:12px 14px!important;box-shadow:0 16px 46px rgba(0,0,0,.48)!important;
 pointer-events:auto!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open #grillTicket,
.jul-mobile-native.jm-kitchen-v2.jm-order-open #pzTicket{
 display:block!important;position:static!important;width:100%!important;
 background:transparent!important;box-shadow:none!important;padding:0!important;
 max-height:none!important;overflow:visible!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open #grillTicket > div{
 font-size:14.5px!important;min-height:32px!important;padding:4px 6px!important;gap:8px!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open #grillTicket canvas{
 width:42px!important;height:24px!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .pz-grid{
 grid-template-columns:1fr!important;gap:4px!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .pz-row{
 font-size:14.5px!important;padding:5px 8px!important;border-radius:7px!important;
}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .pz-head b{font-size:16px!important}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .pz-guest{font-size:13.5px!important}
.jul-mobile-native.jm-kitchen-v2.jm-order-open .jm-k-close-ord{
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 margin-top:10px!important;min-height:42px!important;width:100%!important;
 border-radius:11px!important;border:1px solid #cbb184!important;
 background:#254638!important;color:#fff7e4!important;
 font:800 14.5px/1 system-ui,-apple-system,sans-serif!important;cursor:pointer!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-close-ord{display:none!important}

/* ==================== CONTEXTUAL INGREDIENT / ACTION TRAY ==================== */
.jul-mobile-native.jm-kitchen-v2 .jm-k-tray{
 display:flex!important;flex-direction:column!important;flex-shrink:0!important;gap:7px!important;
 padding:8px max(10px,var(--jm-safe-r)) max(10px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
 background:var(--jm-k-tray-bg)!important;
 border-top:2px solid var(--jm-k-accent)!important;
 box-shadow:0 -8px 24px rgba(0,0,0,.32)!important;
 z-index:12!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meta{
 display:flex!important;align-items:center!important;gap:8px!important;min-height:20px!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-step{
 font:850 11.5px/1 system-ui,-apple-system,sans-serif!important;letter-spacing:.06em!important;
 text-transform:uppercase!important;color:var(--jm-k-accent)!important;white-space:nowrap!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-bar{
 flex:1 1 auto!important;height:6px!important;border-radius:999px!important;
 background:rgba(255,255,255,.18)!important;overflow:hidden!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-bar > i{
 display:block!important;height:100%!important;width:0%;border-radius:999px!important;
 background:linear-gradient(90deg,var(--jm-k-accent),#fff2c4)!important;
 transition:width .2s ease,background .2s ease!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-bar.is-ready > i{
 background:linear-gradient(90deg,#59c66a,#9bf0a6)!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-bar.is-warn > i{
 background:linear-gradient(90deg,#f0a548,#e0583c)!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-count{
 font:850 13px/1 system-ui,-apple-system,sans-serif!important;color:#fff7e4!important;
 font-variant-numeric:tabular-nums!important;white-space:nowrap!important;
}

/* Primary single interactive ingredient / action control */
.jul-mobile-native.jm-kitchen-v2 .jm-k-card{
 appearance:none!important;cursor:pointer!important;touch-action:none!important;
 width:100%!important;min-height:76px!important;padding:8px 14px!important;
 border-radius:16px!important;
 border:2px solid #ecd19d!important;
 background:linear-gradient(180deg,#fffaf0 0%,#f2e0ba 100%)!important;
 color:#2b2118!important;
 box-shadow:0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 #fff!important;
 display:flex!important;flex-direction:row!important;align-items:center!important;gap:12px!important;
 text-align:left!important;transition:transform .08s ease,box-shadow .12s ease!important;
 user-select:none!important;-webkit-user-select:none!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card:active{
 transform:scale(.97)!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="action"]{
 background:linear-gradient(180deg,#ffdb88 0%,#eba43d 100%)!important;
 border-color:#fff2cc!important;color:#271a10!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="ready"]{
 background:linear-gradient(180deg,#c9f2c7 0%,#68bf74 100%)!important;
 border-color:#e9ffe7!important;color:#15301a!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="warn"]{
 background:linear-gradient(180deg,#ffe0dc 0%,#f2a69c 100%)!important;
 border-color:#ffd0ca!important;color:#521610!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="passive"]{
 background:linear-gradient(180deg,rgba(255,248,232,.20),rgba(255,248,232,.11))!important;
 border:1.5px solid rgba(255,220,160,.62)!important;color:#fff8e8!important;
 box-shadow:none!important;cursor:default!important;opacity:1!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="passive"]:disabled,
#grillGame.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="passive"]:disabled,
#pizzaGame.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="ready"]:disabled,
#grillGame.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="ready"]:disabled{
 opacity:1!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-icon{
 width:82px!important;height:48px!important;flex-shrink:0!important;
 display:flex!important;align-items:center!important;justify-content:center!important;
 border-radius:10px!important;background:rgba(43,33,24,.07)!important;padding:2px!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="passive"] .jm-k-icon{
 background:rgba(255,255,255,.10)!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-icon canvas{
 max-width:100%!important;max-height:100%!important;width:auto!important;height:auto!important;
 display:block!important;position:static!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-copy{
 display:flex!important;flex-direction:column!important;gap:2px!important;min-width:0!important;flex:1 1 auto!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-title{
 font:850 18.5px/1.15 system-ui,-apple-system,sans-serif!important;
 white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-sub{
 font:650 12.5px/1.25 system-ui,-apple-system,sans-serif!important;opacity:.82!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meter{
 margin-top:4px!important;height:7px!important;border-radius:999px!important;
 background:rgba(0,0,0,.22)!important;overflow:hidden!important;display:none!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meter.is-on{display:block!important}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meter > i{
 display:block!important;height:100%!important;width:0%;border-radius:999px!important;
 background:linear-gradient(90deg,#f5b950,#ffe499)!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meter.is-ready > i{background:#66d674!important}
.jul-mobile-native.jm-kitchen-v2 .jm-k-meter.is-warn > i{background:linear-gradient(90deg,#f3a849,#de4c32)!important}

.jul-mobile-native.jm-kitchen-v2 .jm-k-badge{
 font:900 18px/1 system-ui,-apple-system,sans-serif!important;opacity:.6!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-card[data-tone="passive"] .jm-k-badge{display:none!important}

/* Discrete secondary controls inside tray (Ångra / Börja om) */
.jul-mobile-native.jm-kitchen-v2 .jm-k-tools{
 display:flex!important;gap:8px!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-tool{
 flex:1 1 0!important;appearance:none!important;cursor:pointer!important;touch-action:manipulation!important;
 min-height:38px!important;border-radius:10px!important;
 border:1px solid rgba(255,224,168,.35)!important;
 background:rgba(255,246,226,.12)!important;color:#fff6e2!important;
 font:750 13px/1 system-ui,-apple-system,sans-serif!important;
}
.jul-mobile-native.jm-kitchen-v2 .jm-k-tool:disabled{opacity:.38!important}
.jul-mobile-native.jm-kitchen-v2 .jm-k-tool:active:not(:disabled){transform:scale(.96)!important}

/* ==================== LANDSCAPE: SEPARATE SPLIT SIDE-DOCK LAYOUT ==================== */
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 > div:first-of-type,
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 #pzHeader{
 padding:4px max(10px,var(--jm-safe-r)) 4px max(10px,var(--jm-safe-l))!important;
 min-height:44px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-order-btn,
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 #grillExit,
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 #pzExit,
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-icon-btn{
 min-height:36px!important;font-size:12.5px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-body{
 flex-direction:row!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-tray{
 width:min(242px,30vw)!important;height:100%!important;
 border-top:none!important;border-left:2px solid var(--jm-k-accent)!important;
 padding:10px max(10px,var(--jm-safe-r)) max(10px,var(--jm-safe-b)) 10px!important;
 justify-content:space-between!important;gap:8px!important;
 box-shadow:-8px 0 24px rgba(0,0,0,.3)!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-meta{
 flex-wrap:wrap!important;gap:5px 8px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-bar{
 order:3!important;flex:1 0 100%!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-count{margin-left:auto!important}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-card{
 flex-direction:column!important;justify-content:center!important;text-align:center!important;
 flex:1 1 auto!important;min-height:130px!important;padding:10px 8px!important;gap:8px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-icon{
 width:112px!important;height:62px!important;margin:0 auto!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-copy{
 align-items:center!important;flex:0 0 auto!important;width:100%!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-title{
 font-size:16.5px!important;white-space:normal!important;line-height:1.15!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-sub{
 font-size:12px!important;line-height:1.25!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-meter{width:100%!important}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-badge{display:none!important}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-tools{
 flex-direction:row!important;gap:6px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-kitchen-v2 .jm-k-tool{
 min-height:36px!important;font-size:12px!important;padding:0 6px!important;
}

/* Friendly orientation tip */
.jul-mobile-native.jm-kitchen-v2 .jm-c-notice{
 position:absolute;left:50%;top:max(56px,calc(var(--jm-safe-t) + 52px));
 transform:translateX(-50%);z-index:35;pointer-events:none;
 background:rgba(15,31,36,.95);color:#fff8e6;border:1px solid rgba(243,207,128,.55);
 border-radius:12px;padding:7px 14px;font:700 13px/1.25 system-ui,-apple-system,sans-serif;
 max-width:86vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.38);
}
.jul-mobile-native.jm-kitchen-v2 .jm-c-notice[hidden]{display:none!important}
`;
 document.head.appendChild(st);
}

/**
 * Mounts the v3.89 contextual mobile ingredient tray & collapsible order sheet.
 * Leaves desktop 100% untouched whenever !shell.isMobile().
 */
export function attachKitchenContextualUI(root, {
 theme = 'grill',
 stageEl,
 footerEl,
 exitSelector = '#grillExit',
 onUndo = () => {},
 onReset = () => {},
 onCardPointerDown = null,
 onCardClick = null,
} = {}) {
 ensureKitchenV2Css();
 root.classList.add('jm-kitchen-v2', `jm-kv2-${theme}`);
 if (theme === 'pizza') {
  root.style.setProperty('--jm-k-header', '#1b3128');
  root.style.setProperty('--jm-k-tray-bg', '#213a30');
  root.style.setProperty('--jm-k-accent', '#efb66d');
 } else {
  root.style.setProperty('--jm-k-header', '#133224');
  root.style.setProperty('--jm-k-tray-bg', '#1c3d2d');
  root.style.setProperty('--jm-k-accent', '#f2bb72');
 }
 footerEl?.classList.add('jm-k-legacy-footer');

 // Wrap the stage inside a responsive .jm-k-body container so landscape can cleanly
 // dock the contextual tray on the RIGHT side while portrait docks it at the BOTTOM.
 const body = document.createElement('div');
 body.className = 'jm-k-body';
 if (stageEl && stageEl.parentNode) {
  stageEl.parentNode.insertBefore(body, stageEl);
  body.append(stageEl);
  stageEl.classList.add('jm-k-stage');
 }

 // On-demand Order Overview backdrop & close button inside the existing ticket docket
 const backdrop = document.createElement('div');
 backdrop.className = 'jm-k-backdrop jm-mobile-only';
 stageEl?.append(backdrop);

 const docket = root.querySelector('.jul-order-docket');
 let closeOrdBtn = null;
 if (docket) {
  closeOrdBtn = document.createElement('button');
  closeOrdBtn.type = 'button';
  closeOrdBtn.className = 'jm-k-close-ord jm-mobile-only';
  closeOrdBtn.textContent = 'Stäng beställning';
  docket.append(closeOrdBtn);
 }

 const setOrderOpen = (open) => root.classList.toggle('jm-order-open', !!open);
 backdrop.addEventListener('click', (e) => { e.stopPropagation(); setOrderOpen(false); });
 closeOrdBtn?.addEventListener('click', (e) => { e.stopPropagation(); setOrderOpen(false); });

 // Header action cluster: [Order X/Y] [⛶] [▭/▯] [Gå ut]
 const exitBtn = root.querySelector(exitSelector);
 let fsBtn = null, rotBtn = null, orderBtn = null, orderLabel = null, noticeEl = null;
 if (exitBtn && exitBtn.parentNode) {
  const cluster = document.createElement('div');
  cluster.className = 'jm-k-actions';

  orderBtn = document.createElement('button');
  orderBtn.type = 'button';
  orderBtn.className = 'jm-k-order-btn jm-mobile-only';
  orderBtn.setAttribute('aria-label', 'Visa beställning');
  orderBtn.innerHTML = '<span class="jm-ord-dot"></span><span class="jm-ord-txt">Order</span>';
  orderLabel = orderBtn.querySelector('.jm-ord-txt');
  orderBtn.addEventListener('click', (e) => {
   e.stopPropagation();
   setOrderOpen(!root.classList.contains('jm-order-open'));
  });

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
  cluster.append(orderBtn, fsBtn, rotBtn, exitBtn);

  noticeEl = document.createElement('div');
  noticeEl.className = 'jm-c-notice jm-mobile-only';
  noticeEl.setAttribute('role', 'status');
  noticeEl.hidden = true;
  root.append(noticeEl);
 }

 // Contextual Ingredient / Action Tray (stable DOM nodes so pointer capture never drops mid-drag!)
 const tray = document.createElement('div');
 tray.className = 'jm-k-tray jm-mobile-only';
 tray.innerHTML = `
  <div class="jm-k-meta">
   <span class="jm-k-step"></span>
   <span class="jm-k-bar"><i></i></span>
   <span class="jm-k-count"></span>
  </div>
  <button type="button" class="jm-k-card" data-tone="item">
   <span class="jm-k-icon"></span>
   <span class="jm-k-copy">
    <span class="jm-k-title"></span>
    <span class="jm-k-sub"></span>
    <span class="jm-k-meter"><i></i></span>
   </span>
   <span class="jm-k-badge" aria-hidden="true">→</span>
  </button>
  <div class="jm-k-tools">
   <button type="button" class="jm-k-tool jm-k-undo">Ångra</button>
   <button type="button" class="jm-k-tool jm-k-reset">Börja om</button>
  </div>`;
 body.append(tray);

 const stepEl = tray.querySelector('.jm-k-step');
 const barEl = tray.querySelector('.jm-k-bar');
 const barFill = tray.querySelector('.jm-k-bar > i');
 const countEl = tray.querySelector('.jm-k-count');
 const cardBtn = tray.querySelector('.jm-k-card');
 const iconSlot = tray.querySelector('.jm-k-icon');
 const titleEl = tray.querySelector('.jm-k-title');
 const subEl = tray.querySelector('.jm-k-sub');
 const meterEl = tray.querySelector('.jm-k-meter');
 const meterFill = tray.querySelector('.jm-k-meter > i');
 const undoBtn = tray.querySelector('.jm-k-undo');
 const resetBtn = tray.querySelector('.jm-k-reset');

 // Single reusable icon canvas inside .jm-k-icon
 const iconCanvas = document.createElement('canvas');
 iconCanvas.width = 200;
 iconCanvas.height = 108;
 iconSlot.append(iconCanvas);

 cardBtn.addEventListener('pointerdown', (e) => {
  if (onCardPointerDown) onCardPointerDown(e, cardBtn);
 });
 cardBtn.addEventListener('click', (e) => {
  if (onCardClick) onCardClick(e, cardBtn);
 });
 undoBtn.addEventListener('click', (e) => { e.stopPropagation(); onUndo(); });
 resetBtn.addEventListener('click', (e) => { e.stopPropagation(); onReset(); });

 const syncRotIcon = () => {
  if (!rotBtn) return;
  const wide = window.matchMedia('(orientation: landscape)').matches;
  rotBtn.textContent = wide ? '▯' : '▭';
 };

 const shell = attachMobileShell(root, {
  fullscreenButton: fsBtn,
  rotateButton: rotBtn,
  orientationTarget: null,
  notice: noticeEl,
  onLayoutChange: (info) => {
   syncRotIcon();
   if (!info.mobile) setOrderOpen(false);
  },
 });
 syncRotIcon();

 let prevKey = null, prevOrderTxt = null, prevStep = null, prevCount = null, prevTitle = null, prevSub = null;
 let prevPct = -1, prevTone = null, prevBarCls = null;

 return {
  isMobile: () => shell.isMobile(),
  card: cardBtn,
  setOrderOpen,
  isOrderOpen: () => root.classList.contains('jm-order-open'),
  /**
   * Updates the contextual tray safely without recreating the card DOM node mid-drag.
   */
  update({
   key = '',
   orderText = 'Order',
   step = '',
   count = '',
   pct = 0,
   barState = '',
   tone = 'item',
   title = '',
   sub = '',
   disabled = false,
   drawIcon = null,
   meter = null,
   undoDisabled = false,
   resetDisabled = false,
  } = {}) {
   if (orderLabel && orderText !== prevOrderTxt) {
    prevOrderTxt = orderText;
    orderLabel.textContent = orderText;
   }
   if (step !== prevStep) { prevStep = step; stepEl.textContent = step; }
   if (count !== prevCount) { prevCount = count; countEl.textContent = count; }
   const clamped = Math.max(0, Math.min(100, Math.round(pct)));
   if (clamped !== prevPct) { prevPct = clamped; barFill.style.width = clamped + '%'; }
   if (barState !== prevBarCls) {
    prevBarCls = barState;
    barEl.className = 'jm-k-bar' + (barState ? ' is-' + barState : '');
   }
   if (tone !== prevTone) { prevTone = tone; cardBtn.dataset.tone = tone; }
   if (title !== prevTitle) { prevTitle = title; titleEl.textContent = title; }
   if (sub !== prevSub) { prevSub = sub; subEl.textContent = sub; }
   cardBtn.disabled = !!disabled;
   undoBtn.disabled = !!undoDisabled;
   resetBtn.disabled = !!resetDisabled;

   if (meter && meter.show) {
    meterEl.className = 'jm-k-meter is-on' + (meter.state ? ' is-' + meter.state : '');
    meterFill.style.width = Math.max(0, Math.min(100, Math.round(meter.pct || 0))) + '%';
   } else if (meterEl.classList.contains('is-on')) {
    meterEl.className = 'jm-k-meter';
   }

   if (key !== prevKey) {
    prevKey = key;
    const ctx = iconCanvas.getContext('2d');
    ctx.clearRect(0, 0, iconCanvas.width, iconCanvas.height);
    if (drawIcon) drawIcon(ctx, iconCanvas.width, iconCanvas.height);
   }
  },
  sync: () => { shell.sync(); syncRotIcon(); },
  dispose() {
   shell.dispose();
   noticeEl?.remove();
  },
 };
}
