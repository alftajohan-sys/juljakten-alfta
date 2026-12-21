/* Juljakten i Alfta — v3.88 Dedicated Native Mobile-Game UI for Kitchen Mini-Games
 * (Grillhuset & Alfta Restaurang & Pizzeria).
 *
 * Strictly scoped under .jul-mobile-native.jm-kitchen — desktop stays 100% untouched.
 *  - Portrait: sleek floating top bar + clear order docket + comfortable tactile ingredient deck.
 *  - Landscape: purpose-built split layout (Grillhuset side-docked ingredients; Pizzeria ultra-slim
 *    header + unobstructed counter/oven/peel + generous 1-row bottom deck & bold primary action).
 */
import { attachMobileShell } from './mobile-shell-v2.js';

function ensureKitchenMobileCss() {
 if (typeof document === 'undefined' || document.getElementById('julKitchenMobileCss')) return;
 const st = document.createElement('style');
 st.id = 'julKitchenMobileCss';
 st.textContent = `
/* ============================================================================
   DEDICATED NATIVE MOBILE-GAME UI — GRILLHUSET & ALFTA RESTAURANG & PIZZERIA
   Active ONLY under .jul-mobile-native.jm-kitchen. Desktop untouched.
   ============================================================================ */
.jul-mobile-native.jm-kitchen,.jul-mobile-native.jm-kitchen *{box-sizing:border-box}
.jul-mobile-native.jm-kitchen .jm-k-actions{
 display:inline-flex!important;align-items:center!important;gap:5px!important;flex-shrink:0!important;
}

/* ==================== GRILLHUSET MOBILE-NATIVE ==================== */
#grillGame.jul-mobile-native.jm-kitchen > div:first-of-type{
 padding:max(6px,var(--jm-safe-t)) max(10px,var(--jm-safe-r)) 6px max(10px,var(--jm-safe-l))!important;
 gap:8px!important;background:#133224!important;border-bottom:1px solid rgba(255,220,160,.24)!important;
}
#grillGame.jul-mobile-native.jm-kitchen > div:first-of-type > div:first-child > div{display:none!important}
#grillGame.jul-mobile-native.jm-kitchen > div:first-of-type b{font-size:15px!important;letter-spacing:.03em!important}
#grillGame.jul-mobile-native.jm-kitchen #grillProgress{
 background:rgba(255,244,216,.14)!important;border:1px solid rgba(255,206,133,.35)!important;
 border-radius:999px!important;padding:4px 11px!important;font-size:13.5px!important;font-weight:800!important;
 color:#fff5dc!important;white-space:nowrap!important;
}
#grillGame.jul-mobile-native.jm-kitchen #grillExit{
 min-height:44px!important;min-width:58px!important;padding:0 12px!important;
 border-radius:12px!important;font-size:14px!important;font-weight:800!important;
 background:linear-gradient(180deg,#fff6df,#e7cb9a)!important;color:#2b2118!important;
}
/* Portrait order docket: crisp, readable, never clips "Hamburgerdressing ○" */
#grillGame.jul-mobile-native.jul-mobile-portrait.jm-kitchen .jul-order-docket{
 right:max(8px,var(--jm-safe-r))!important;top:8px!important;
 width:min(238px,56vw)!important;max-height:74%!important;
 border-radius:14px!important;border:1.5px solid #cbb184!important;
 box-shadow:0 8px 22px rgba(0,0,0,.35)!important;
}
#grillGame.jul-mobile-native.jm-kitchen #grillTicket{padding:8px 9px 4px!important}
#grillGame.jul-mobile-native.jm-kitchen #grillTicket > div{
 font-size:13.5px!important;min-height:28px!important;padding:3px 4px!important;gap:6px!important;
}
#grillGame.jul-mobile-native.jm-kitchen #grillTicket canvas{
 width:30px!important;height:20px!important;flex-shrink:0!important;
}
#grillGame.jul-mobile-native.jm-kitchen .jul-ticket-guide{
 font-size:13.5px!important;line-height:1.3!important;margin:0 8px 8px!important;padding:6px 0 0!important;
}
/* Portrait ingredient tray & footer */
#grillGame.jul-mobile-native.jul-mobile-portrait.jm-kitchen #grillTiles{
 grid-template-columns:repeat(5,minmax(0,1fr))!important;
 gap:5px!important;padding:6px max(6px,var(--jm-safe-r)) 6px max(6px,var(--jm-safe-l))!important;
 background:#1c3d2d!important;border-top:1px solid rgba(255,220,160,.2)!important;
}
#grillGame.jul-mobile-native.jm-kitchen #grillTiles .grillTile{
 min-height:50px!important;padding:4px 2px!important;border-radius:11px!important;
}
#grillGame.jul-mobile-native.jm-kitchen .grillTile span{
 font-size:10.5px!important;font-weight:750!important;letter-spacing:-.01em!important;
}
#grillGame.jul-mobile-native.jm-kitchen .grillTile .grill-full{display:none!important}
#grillGame.jul-mobile-native.jm-kitchen .grillTile .grill-short{display:inline!important}
#grillGame.jul-mobile-native.jm-kitchen > div:last-of-type{
 padding:6px max(10px,var(--jm-safe-r)) max(8px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
 gap:8px!important;background:#133224!important;
}
#grillGame.jul-mobile-native.jm-kitchen #grillUndo,
#grillGame.jul-mobile-native.jm-kitchen #grillReset{
 min-height:46px!important;border-radius:12px!important;font-size:15px!important;font-weight:800!important;
}

/* Grillhuset LANDSCAPE: ultra-slim header + 9-across 1-row tactile tiles so stage gets maximum height! */
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen > div:first-of-type{
 padding:4px max(10px,var(--jm-safe-r)) 4px max(10px,var(--jm-safe-l))!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillExit,
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .jm-icon-btn{
 min-height:38px!important;min-width:38px!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .jul-order-docket{
 width:min(260px,33vw)!important;max-height:92%!important;top:4%!important;right:1.5%!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillTicket > div{
 font-size:12.5px!important;min-height:24px!important;padding:2px 4px!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .jul-ticket-guide{
 font-size:12px!important;margin:0 7px 6px!important;padding:4px 0 0!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillTiles{
 grid-template-columns:repeat(9,minmax(0,1fr))!important;
 gap:4px!important;padding:4px max(8px,var(--jm-safe-r)) 4px max(8px,var(--jm-safe-l))!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillTiles .grillTile{
 min-height:44px!important;padding:2px!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .grillTile canvas{height:24px!important}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .grillTile span{font-size:10px!important}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen > div:last-of-type{
 padding:4px max(10px,var(--jm-safe-r)) max(4px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
}
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillUndo,
#grillGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #grillReset{
 min-height:38px!important;font-size:13.5px!important;
}

/* ==================== ALFTA RESTAURANG & PIZZERIA MOBILE-NATIVE ==================== */
#pizzaGame.jul-mobile-native.jm-kitchen #pzHeader{
 padding:max(6px,var(--jm-safe-t)) max(10px,var(--jm-safe-r)) 6px max(10px,var(--jm-safe-l))!important;
 background:#1d332a!important;border-bottom:1px solid rgba(239,182,109,.28)!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzSubtitle{display:none!important}
#pizzaGame.jul-mobile-native.jm-kitchen #pzHeader b{
 font-size:14.5px!important;letter-spacing:.02em!important;color:#ffd899!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzProgress{
 background:rgba(255,244,216,.14)!important;border:1px solid rgba(239,182,109,.38)!important;
 border-radius:999px!important;padding:4px 10px!important;font-size:13px!important;font-weight:800!important;
 color:#fff6e2!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzExit{
 min-height:44px!important;min-width:58px!important;padding:0 12px!important;
 border-radius:12px!important;font-size:14px!important;font-weight:800!important;
}
/* Order ticket strictly inside upper-right wall zone (never touches sauce bucket/peel/counter) */
#pizzaGame.jul-mobile-native.jul-mobile-portrait.jm-kitchen .jul-order-docket{
 right:max(6px,var(--jm-safe-r))!important;top:6px!important;
 width:min(218px,52vw)!important;max-height:45%!important;
 padding:7px 9px!important;border-radius:13px!important;
 box-shadow:0 6px 20px rgba(0,0,0,.35)!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen .pz-head b{font-size:13px!important}
#pizzaGame.jul-mobile-native.jm-kitchen .pz-guest{font-size:11.5px!important}
#pizzaGame.jul-mobile-native.jm-kitchen .pz-grid{gap:3px 6px!important;font-size:12.5px!important}
#pizzaGame.jul-mobile-native.jm-kitchen #pzHint.jul-ticket-guide{
 font-size:12.5px!important;line-height:1.25!important;margin:4px 0 0!important;padding:4px 0 0!important;
}
/* Portrait tactile ingredient grid & primary CTA footer */
#pizzaGame.jul-mobile-native.jul-mobile-portrait.jm-kitchen #pzTiles{
 grid-template-columns:repeat(4,minmax(0,1fr))!important;
 gap:5px!important;padding:6px max(6px,var(--jm-safe-r)) 6px max(6px,var(--jm-safe-l))!important;
 background:#213a30!important;border-top:1px solid rgba(239,182,109,.22)!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzTiles button{
 min-height:46px!important;padding:4px 2px!important;border-radius:10px!important;
 font-size:11.5px!important;font-weight:750!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzTiles canvas{height:24px!important}
#pizzaGame.jul-mobile-native.jm-kitchen #pzFooter{
 padding:6px max(10px,var(--jm-safe-r)) max(8px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
 gap:8px!important;background:#1d332a!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzFooter button{
 min-height:46px!important;border-radius:12px!important;font-size:14.5px!important;font-weight:800!important;
}
#pizzaGame.jul-mobile-native.jm-kitchen #pzAction{
 background:linear-gradient(180deg,#f5bd63,#dc9435)!important;color:#281d13!important;
 border-color:#ffe0a8!important;
}

/* Pizzeria LANDSCAPE: ultra-slim header + 7-across 1-row tiles so full counter/oven/peel shines! */
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzHeader{
 padding:4px max(10px,var(--jm-safe-r)) 4px max(10px,var(--jm-safe-l))!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzExit,
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .jm-icon-btn{
 min-height:38px!important;min-width:38px!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .jul-order-docket{
 width:min(305px,37vw)!important;max-height:48%!important;top:1.5%!important;right:1.5%!important;
 padding:5px 9px!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .pz-head{padding-bottom:2px!important;margin-bottom:2px!important}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen .pz-grid{gap:1px 6px!important;font-size:11.5px!important}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzHint.jul-ticket-guide{
 font-size:11px!important;line-height:1.2!important;margin:3px 0 0!important;padding:3px 0 0!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzTiles{
 grid-template-columns:repeat(7,minmax(0,1fr))!important;
 gap:4px!important;padding:4px max(8px,var(--jm-safe-r)) 4px max(8px,var(--jm-safe-l))!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzTiles button{
 min-height:40px!important;font-size:10.5px!important;padding:2px!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzTiles canvas{height:20px!important}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzFooter{
 padding:4px max(10px,var(--jm-safe-r)) max(4px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
}
#pizzaGame.jul-mobile-native.jul-mobile-landscape.jm-kitchen #pzFooter button{
 min-height:38px!important;font-size:13.5px!important;
}
`;
 document.head.appendChild(st);
}

/**
 * Attaches the dedicated native mobile-game kitchen UI onto Grillhuset or Pizzeria.
 * Desktop layout stays 100% untouched whenever !isMobilePresentation().
 */
export function attachKitchenMobileUI(root, { exitSelector = '#grillExit' } = {}) {
 ensureKitchenMobileCss();
 root.classList.add('jm-kitchen');

 const exitBtn = root.querySelector(exitSelector);
 let fsBtn = null, rotBtn = null, noticeEl = null;
 if (exitBtn && exitBtn.parentNode) {
  const cluster = document.createElement('div');
  cluster.className = 'jm-k-actions';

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
  noticeEl.className = 'jm-c-notice jm-mobile-only';
  noticeEl.setAttribute('role', 'status');
  noticeEl.hidden = true;
  root.append(noticeEl);
 }

 const syncRotIcon = () => {
  if (!rotBtn) return;
  const wide = window.matchMedia('(orientation: landscape)').matches;
  rotBtn.textContent = wide ? '▯' : '▭';
 };

 const shell = attachMobileShell(root, {
  fullscreenButton: fsBtn,
  rotateButton: rotBtn,
  orientationTarget: null, // kitchen HTML+canvas layout reflows natively on orientation
  notice: noticeEl,
  onLayoutChange: syncRotIcon,
 });
 syncRotIcon();

 return {
  isMobile: () => shell.isMobile(),
  sync: () => { shell.sync(); syncRotIcon(); },
  dispose() {
   shell.dispose();
   noticeEl?.remove();
  },
 };
}
