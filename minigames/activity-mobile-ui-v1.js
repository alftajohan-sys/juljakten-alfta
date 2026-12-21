/* Juljakten i Alfta — v3.90 Dedicated Native Mobile-Game UI Foundation
 * for the 8 remaining mini-games:
 *   1. Alftaskolan (school)
 *   2. Alfta Sporthall (sport)
 *   3. OKQ8 (okq8)
 *   4. Woxnadalens Bilservice (wash)
 *   5. Permia (permia)
 *   6. Pizzeria Napoli (napoli)
 *   7. Bobo & Gnuttarna (gnutt)
 *   8. Hemköp (hemkop)
 *
 * Built strictly on mobile-shell-v2.js. Every mobile rule is scoped under
 * .jul-mobile-native.jm-act-game so desktop layouts stay 100% untouched.
 */
import { attachMobileShell } from './mobile-shell-v2.js';

const THEMES = {
 school: {
  brand: 'ALFTASKOLAN',
  accent: '#f0c97e',
  surface: 'rgba(18,46,54,.90)',
  exitGrad: 'linear-gradient(180deg,#2e6875,#1a444f)',
  barGrad: 'linear-gradient(90deg,#f0c97e,#fff1c4)',
 },
 sport: {
  brand: 'SPORTHALL',
  accent: '#f0cc6e',
  surface: 'rgba(19,52,78,.92)',
  exitGrad: 'linear-gradient(180deg,#2b6491,#1a4468)',
  barGrad: 'linear-gradient(90deg,#f0cc6e,#fff3b8)',
 },
 okq8: {
  brand: 'OKQ8',
  accent: '#f2c35e',
  surface: 'rgba(15,49,82,.92)',
  exitGrad: 'linear-gradient(180deg,#c9423a,#962b25)',
  barGrad: 'linear-gradient(90deg,#f2c35e,#ffe59e)',
 },
 wash: {
  brand: 'BILSERVICE',
  accent: '#86dfb0',
  surface: 'rgba(20,44,44,.90)',
  exitGrad: 'linear-gradient(180deg,#2d695e,#1c4840)',
  barGrad: 'linear-gradient(90deg,#6ad49c,#b8f5d2)',
 },
 permia: {
  brand: 'PERMIA',
  accent: '#b4d6ab',
  surface: 'rgba(35,55,46,.90)',
  exitGrad: 'linear-gradient(180deg,#446b56,#2b4939)',
  barGrad: 'linear-gradient(90deg,#90c48b,#d6efd2)',
 },
 napoli: {
  brand: 'NAPOLI',
  accent: '#ecc07b',
  surface: 'rgba(36,54,43,.90)',
  exitGrad: 'linear-gradient(180deg,#a83c32,#7c2922)',
  barGrad: 'linear-gradient(90deg,#6ab06e,#b8e4b6)',
 },
 gnutt: {
  brand: 'GNUTTARNA',
  accent: '#ebd082',
  surface: 'rgba(25,58,52,.92)',
  exitGrad: 'linear-gradient(180deg,#396b5e,#244940)',
  barGrad: 'linear-gradient(90deg,#ebd082,#fff0be)',
 },
 hemkop: {
  brand: 'HEMKÖP',
  accent: '#f2959b',
  surface: 'rgba(35,51,51,.92)',
  exitGrad: 'linear-gradient(180deg,#b82e37,#8a1f26)',
  barGrad: 'linear-gradient(90deg,#e04b53,#ff9ea3)',
 },
};

function ensureActivityMobileCss() {
 if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || document.getElementById('julActivityMobileCss')) return;
 const st = document.createElement('style');
 st.id = 'julActivityMobileCss';
 st.textContent = `
/* ============================================================================
   v3.90 DEDICATED NATIVE MOBILE-GAME UI — 8 REMAINING MINI-GAMES
   Strictly scoped under .jul-mobile-native.jm-act-game. Desktop untouched.
   ============================================================================ */
.jul-mobile-native.jm-act-game,.jul-mobile-native.jm-act-game *{box-sizing:border-box}

/* Hide legacy rotate buttons & generic v3 floating instruction helpers */
.jul-mobile-native.jm-act-game .jul-rotate-local:not(.jm-icon-btn),
.jul-mobile-native.jm-act-game .jul-rotate-tip{display:none!important}

/* --- Shared Floating Native Mobile Top Bar --- */
.jul-mobile-native.jm-act-game .jm-a-top{
 position:absolute!important;
 top:max(7px,var(--jm-safe-t))!important;
 left:max(8px,var(--jm-safe-l))!important;
 right:max(8px,var(--jm-safe-r))!important;
 z-index:40!important;
 display:flex!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;
 pointer-events:none!important;
}
.jul-mobile-native.jm-act-game .jm-a-pill{
 display:flex!important;flex-direction:column!important;justify-content:center!important;gap:2px!important;
 background:var(--jm-act-surface)!important;
 border:1px solid rgba(255,245,222,.26)!important;
 border-radius:14px!important;padding:6px 11px!important;
 box-shadow:0 6px 18px rgba(0,0,0,.32)!important;
 min-width:0!important;max-width:65%!important;pointer-events:none!important;
}
.jul-mobile-native.jm-act-game .jm-a-row1{
 display:flex!important;align-items:center!important;gap:6px!important;min-width:0!important;
}
.jul-mobile-native.jm-act-game .jm-a-brand{
 font:850 11px/1 system-ui,-apple-system,sans-serif!important;letter-spacing:.05em!important;
 color:var(--jm-act-accent)!important;white-space:nowrap!important;
}
.jul-mobile-native.jm-act-game .jm-a-badge{
 font:800 10.5px/1.1 system-ui,-apple-system,sans-serif!important;color:#172522!important;
 background:var(--jm-act-accent)!important;border-radius:999px!important;padding:2px 7px!important;
 white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
}
.jul-mobile-native.jm-act-game .jm-a-badge:empty{display:none!important}
.jul-mobile-native.jm-act-game .jm-a-row2{
 display:flex!important;align-items:center!important;gap:7px!important;min-width:0!important;
}
.jul-mobile-native.jm-act-game .jm-a-count{
 font:850 14px/1.15 system-ui,-apple-system,sans-serif!important;color:#fff9ec!important;
 font-variant-numeric:tabular-nums!important;white-space:nowrap!important;
}
.jul-mobile-native.jm-act-game .jm-a-bar{
 flex:0 1 46px!important;min-width:26px!important;height:5px!important;border-radius:999px!important;
 background:rgba(255,255,255,.22)!important;overflow:hidden!important;
}
.jul-mobile-native.jm-act-game .jm-a-bar > i{
 display:block!important;height:100%!important;width:0%;border-radius:999px!important;
 background:var(--jm-act-bar)!important;transition:width .18s ease!important;
}
.jul-mobile-native.jm-act-game .jm-a-bar.is-warn > i{
 background:linear-gradient(90deg,#f0a24a,#e24d3b)!important;
}
.jul-mobile-native.jm-act-game .jm-a-extra{
 font:800 13px/1.1 system-ui,-apple-system,sans-serif!important;color:#ffe7a8!important;
 white-space:nowrap!important;flex-shrink:0!important;
}
.jul-mobile-native.jm-act-game .jm-a-extra:empty{display:none!important}

.jul-mobile-native.jm-act-game .jm-a-actions{
 display:flex!important;align-items:center!important;gap:5px!important;flex-shrink:0!important;
 pointer-events:auto!important;
}
.jul-mobile-native.jm-act-game .jm-a-actions .jm-icon-btn{
 min-width:40px!important;min-height:42px!important;padding:0 8px!important;
 border-radius:11px!important;font-size:15px!important;
}
.jul-mobile-native.jm-act-game .jm-a-exit{
 pointer-events:auto!important;appearance:none!important;cursor:pointer!important;
 touch-action:manipulation!important;
 min-height:42px!important;min-width:54px!important;padding:0 11px!important;
 border-radius:11px!important;border:1px solid rgba(255,245,222,.32)!important;
 background:var(--jm-act-exit)!important;color:#fffaf0!important;
 font:800 13.5px/1 system-ui,-apple-system,sans-serif!important;
 box-shadow:0 4px 12px rgba(0,0,0,.3)!important;
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 white-space:nowrap!important;
}
.jul-mobile-native.jm-act-game .jm-a-exit:active{transform:scale(.95)!important}

/* --- Floating Contextual Bottom Prompt & Primary CTA --- */
.jul-mobile-native.jm-act-game .jm-a-bottom{
 position:absolute!important;
 left:max(10px,var(--jm-safe-l))!important;
 right:max(10px,var(--jm-safe-r))!important;
 bottom:max(10px,var(--jm-safe-b))!important;
 z-index:35!important;
 display:flex!important;flex-direction:column!important;align-items:center!important;gap:7px!important;
 pointer-events:none!important;
}
.jul-mobile-native.jm-act-game .jm-a-prompt{
 background:var(--jm-act-surface)!important;color:#fff9ec!important;
 border:1.5px solid var(--jm-act-accent)!important;
 border-radius:15px!important;padding:8px 15px!important;
 font:700 14.5px/1.28 system-ui,-apple-system,sans-serif!important;
 text-align:center!important;max-width:min(94vw,460px)!important;
 box-shadow:0 8px 22px rgba(0,0,0,.35)!important;
 backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;
}
.jul-mobile-native.jm-act-game .jm-a-prompt strong{
 display:block!important;font-size:15px!important;color:var(--jm-act-accent)!important;margin-bottom:1px!important;
}
.jul-mobile-native.jm-act-game .jm-a-prompt:empty{display:none!important}
.jul-mobile-native.jm-act-game .jm-a-cta{
 pointer-events:auto!important;appearance:none!important;cursor:pointer!important;
 touch-action:manipulation!important;
 min-height:48px!important;min-width:200px!important;padding:0 22px!important;
 border-radius:14px!important;border:1.5px solid #fff0c4!important;
 background:linear-gradient(180deg,#efc76d,#ce9838)!important;color:#1b2920!important;
 font:850 15.5px/1 system-ui,-apple-system,sans-serif!important;
 box-shadow:0 6px 20px rgba(0,0,0,.38)!important;
}
.jul-mobile-native.jm-act-game .jm-a-cta[hidden]{display:none!important}
.jul-mobile-native.jm-act-game .jm-a-cta:active{transform:scale(.96)!important}

/* --- Landscape compactness for shared top/bottom HUD --- */
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-top{
 top:max(5px,var(--jm-safe-t))!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-pill{
 flex-direction:row!important;align-items:center!important;gap:9px!important;
 padding:5px 11px!important;border-radius:12px!important;max-width:68%!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-actions .jm-icon-btn,
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-exit{
 min-height:36px!important;font-size:13px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-bottom{
 bottom:max(6px,var(--jm-safe-b))!important;flex-direction:row!important;justify-content:center!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-prompt{
 padding:6px 14px!important;font-size:13px!important;border-radius:999px!important;max-width:74vw!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-prompt strong{
 display:inline!important;margin-right:6px!important;font-size:13.5px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-game .jm-a-cta{
 min-height:42px!important;min-width:165px!important;font-size:14px!important;
}

/* Orientation notice toast */
.jul-mobile-native.jm-act-game .jm-a-notice{
 position:absolute!important;left:50%!important;top:max(56px,calc(var(--jm-safe-t) + 52px))!important;
 transform:translateX(-50%)!important;z-index:45!important;pointer-events:none!important;
 background:rgba(15,31,36,.95)!important;color:#fff8e6!important;
 border:1px solid rgba(243,207,128,.55)!important;border-radius:12px!important;
 padding:7px 14px!important;font:700 13px/1.25 system-ui,-apple-system,sans-serif!important;
 max-width:86vw!important;text-align:center!important;box-shadow:0 6px 18px rgba(0,0,0,.38)!important;
}
.jul-mobile-native.jm-act-game .jm-a-notice[hidden]{display:none!important}

/* ==================== 1. ALFTASKOLAN (school) ==================== */
.jul-mobile-native.jm-act-school .school-legacy-hud{display:none!important}
.jul-mobile-native.jm-act-school .school-touch{
 bottom:max(14px,var(--jm-safe-b))!important;
 left:max(12px,var(--jm-safe-l))!important;
 right:max(12px,var(--jm-safe-r))!important;
 align-items:flex-end!important;z-index:30!important;
}
.jul-mobile-native.jm-act-school .school-touch > div{gap:9px!important}
.jul-mobile-native.jm-act-school .school-touch button{
 min-width:64px!important;min-height:62px!important;border-radius:16px!important;
 background:rgba(19,52,61,.90)!important;border:1.5px solid rgba(240,201,126,.72)!important;
 color:#fff8e6!important;font:850 16px/1 system-ui,-apple-system,sans-serif!important;
 box-shadow:0 6px 18px rgba(0,0,0,.34)!important;padding:0 14px!important;
}
.jul-mobile-native.jm-act-school .school-touch button[data-move="up"]{
 background:linear-gradient(180deg,rgba(235,190,94,.92),rgba(196,143,48,.92))!important;
 color:#1a2b2f!important;border-color:#fff0c2!important;min-width:76px!important;
}
.jul-mobile-native.jm-act-school .school-touch button[data-move="down"]{
 background:linear-gradient(180deg,rgba(46,108,118,.90),rgba(26,72,82,.90))!important;
 color:#fff9ec!important;border-color:#98dce6!important;min-width:72px!important;
}
.jul-mobile-native.jm-act-school .school-touch button:active{transform:scale(.93)!important}
.jul-mobile-native.jul-mobile-landscape.jm-act-school .school-touch{
 bottom:max(8px,var(--jm-safe-b))!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-school .school-touch button{
 min-width:58px!important;min-height:54px!important;font-size:15px!important;
}
.jul-mobile-native.jm-act-school .jul-dialog{
 width:min(92vw,420px)!important;bottom:max(18px,var(--jm-safe-b))!important;
 padding:16px 18px!important;z-index:42!important;
}
.jul-mobile-native.jm-act-school .jul-dialog .jul-controls{display:none!important}
.jul-mobile-native.jul-mobile-landscape.jm-act-school .jul-dialog{
 padding:12px 16px!important;bottom:max(10px,var(--jm-safe-b))!important;
}

/* ==================== 2. ALFTA SPORTHALL (sport) ==================== */
.jul-mobile-native.jm-act-sport .sh-head{display:none!important}
.jul-mobile-native.jm-act-sport .sh-inner{
 flex:1 1 0!important;min-height:0!important;margin:0!important;
 padding-top:max(54px,calc(var(--jm-safe-t) + 48px))!important;
}
.jul-mobile-native.jm-act-sport .sh-bottom{
 background:#132f44!important;border-top:2px solid #e8c15e!important;
 padding:8px max(12px,var(--jm-safe-r)) max(10px,var(--jm-safe-b)) max(12px,var(--jm-safe-l))!important;
 justify-content:space-between!important;align-items:center!important;gap:10px!important;
 min-height:108px!important;position:static!important;
}
.jul-mobile-native.jm-act-sport .sh-help{display:none!important}
.jul-mobile-native.jm-act-sport .sh-touch{display:flex!important}
.jul-mobile-native.jm-act-sport .sh-stick{
 width:90px!important;height:90px!important;border-color:#9fc5dc!important;
}
.jul-mobile-native.jm-act-sport .sh-right{
 flex-direction:row!important;align-items:center!important;gap:8px!important;
}
.jul-mobile-native.jm-act-sport .sh-fine{display:flex!important;gap:5px!important}
.jul-mobile-native.jm-act-sport .sh-fine button{
 min-width:44px!important;min-height:54px!important;border-radius:12px!important;font-size:20px!important;
}
.jul-mobile-native.jm-act-sport .sh-side-label{display:none!important}
.jul-mobile-native.jm-act-sport .sh-shoot{
 min-width:96px!important;min-height:58px!important;border-radius:14px!important;
 font-size:17px!important;font-weight:900!important;
 background:linear-gradient(180deg,#f5d272,#d6a139)!important;color:#1b2c3b!important;
 border:1.5px solid #fff2c2!important;box-shadow:0 5px 16px rgba(0,0,0,.32)!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-inner{
 padding-top:0!important;margin:0!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-bottom{
 position:absolute!important;inset:auto 0 0 0!important;background:transparent!important;
 border:0!important;min-height:0!important;pointer-events:none!important;
 padding:0 max(10px,var(--jm-safe-r)) max(8px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
 align-items:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-touch,
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-right{pointer-events:auto!important}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-stick{
 width:82px!important;height:82px!important;opacity:.92!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-right{
 flex-direction:column!important;gap:6px!important;align-items:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-fine button{
 min-width:40px!important;min-height:40px!important;font-size:18px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-sport .sh-shoot{
 min-width:88px!important;min-height:54px!important;font-size:16px!important;
}

/* ==================== 3. OKQ8 (okq8) ==================== */
.jul-mobile-native.jm-act-okq8 .ok-head{display:none!important}
.jul-mobile-native.jm-act-okq8 .ok-main{
 flex:1 1 0!important;min-height:0!important;margin:0!important;
 padding-top:max(54px,calc(var(--jm-safe-t) + 48px))!important;
}
.jul-mobile-native.jm-act-okq8 .ok-footer{
 background:#10324e!important;border-top:2px solid #e8bd59!important;
 padding:8px max(12px,var(--jm-safe-r)) max(10px,var(--jm-safe-b)) max(12px,var(--jm-safe-l))!important;
 justify-content:space-between!important;align-items:center!important;gap:8px!important;
 min-height:112px!important;position:static!important;
}
.jul-mobile-native.jm-act-okq8 .ok-help{display:none!important}
.jul-mobile-native.jm-act-okq8 .ok-touch{display:block!important}
.jul-mobile-native.jm-act-okq8 .ok-touch .ok-stick{width:92px!important;height:92px!important}
.jul-mobile-native.jm-act-okq8 .ok-right{
 flex-direction:row!important;align-items:center!important;gap:10px!important;
}
.jul-mobile-native.jm-act-okq8 .ok-aimpad{display:block!important}
.jul-mobile-native.jm-act-okq8 .ok-aimpad .ok-stick{width:76px!important;height:76px!important}
.jul-mobile-native.jm-act-okq8 .ok-throw{
 min-width:86px!important;min-height:60px!important;border-radius:14px!important;
 font-size:17px!important;font-weight:900!important;
 background:linear-gradient(180deg,#f5d072,#d89d38)!important;color:#1b2c38!important;
 border:1.5px solid #fff2c2!important;box-shadow:0 5px 16px rgba(0,0,0,.32)!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-main{
 padding-top:0!important;margin:0!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-footer{
 position:absolute!important;inset:auto 0 0 0!important;background:transparent!important;
 border:0!important;min-height:0!important;pointer-events:none!important;
 padding:0 max(10px,var(--jm-safe-r)) max(8px,var(--jm-safe-b)) max(10px,var(--jm-safe-l))!important;
 align-items:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-touch,
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-right{pointer-events:auto!important}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-touch .ok-stick{
 width:82px!important;height:82px!important;opacity:.9!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-right{
 flex-direction:column!important;gap:6px!important;align-items:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-aimpad .ok-stick{
 width:68px!important;height:68px!important;opacity:.9!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-throw{
 min-width:82px!important;min-height:52px!important;font-size:16px!important;
}

/* ==================== 4. WOXNADALENS BILSERVICE (wash) ==================== */
#washUI.jul-mobile-native.jm-act-wash > div:first-of-type,
#washUI.jul-mobile-native.jm-act-wash #washInstructions{display:none!important}
#washUI.jul-mobile-native.jm-act-wash #washControls{
 bottom:max(14px,var(--jm-safe-b))!important;
 left:max(14px,var(--jm-safe-l))!important;
 right:max(14px,var(--jm-safe-r))!important;
 display:flex!important;justify-content:space-between!important;align-items:flex-end!important;
 background:none!important;box-shadow:none!important;padding:0!important;
}
#washUI.jul-mobile-native.jm-act-wash #washMove{visibility:visible!important}
#washUI.jul-mobile-native.jm-act-wash #washStick{
 width:94px!important;height:94px!important;
 background:rgba(24,58,52,.62)!important;border:2px solid rgba(154,230,192,.78)!important;
 backdrop-filter:blur(4px)!important;-webkit-backdrop-filter:blur(4px)!important;
}
#washUI.jul-mobile-native.jm-act-wash #washSpray{
 min-width:86px!important;min-height:66px!important;border-radius:18px!important;
 padding:0 16px!important;font:900 16px/1 system-ui,-apple-system,sans-serif!important;
 background:linear-gradient(180deg,rgba(45,107,95,.92),rgba(26,71,63,.92))!important;
 border:2px solid #9be6c0!important;box-shadow:0 6px 20px rgba(0,0,0,.35)!important;
}
#washUI.jul-mobile-native.jm-act-wash #washSpray.jul-pressed{
 background:linear-gradient(180deg,#8bf0b8,#4ab87d)!important;color:#112e24!important;
 border-color:#e9fff2!important;
}
#washUI.jul-mobile-native.jul-mobile-landscape.jm-act-wash #washStick{
 width:82px!important;height:82px!important;
}
#washUI.jul-mobile-native.jul-mobile-landscape.jm-act-wash #washSpray{
 min-width:82px!important;min-height:54px!important;font-size:15px!important;
}

/* ==================== 5. PERMIA (permia) ==================== */
.jul-mobile-native.jm-act-permia .permia-head,
.jul-mobile-native.jm-act-permia .permia-progress,
.jul-mobile-native.jm-act-permia .permia-guide,
.jul-mobile-native.jm-act-permia .permia-footer{display:none!important}
.jul-mobile-native.jm-act-permia .permia-stage{flex:1 1 0!important;height:100%!important}
.jul-mobile-native.jm-act-permia .permia-step-tag{
 min-width:25px!important;height:25px!important;font-size:12.5px!important;font-weight:850!important;
}
.jul-mobile-native.jm-act-permia .permia-feedback{
 bottom:max(76px,calc(var(--jm-safe-b) + 70px))!important;font-size:13.5px!important;z-index:38!important;
}

/* ==================== 6. PIZZERIA NAPOLI (napoli) ==================== */
.jul-mobile-native.jm-act-napoli .napoli-head,
.jul-mobile-native.jm-act-napoli .napoli-status,
.jul-mobile-native.jm-act-napoli .napoli-guide,
.jul-mobile-native.jm-act-napoli .napoli-footer{display:none!important}
.jul-mobile-native.jm-act-napoli .napoli-stage{flex:1 1 0!important;height:100%!important}
.jul-mobile-native.jm-act-napoli .napoli-toast{
 bottom:max(76px,calc(var(--jm-safe-b) + 70px))!important;font-size:13.5px!important;z-index:38!important;
}

/* ==================== 7. BOBO & GNUTTARNA (gnutt) ==================== */
.jul-mobile-native.jm-act-gnutt .gj-head,
.jul-mobile-native.jm-act-gnutt .gj-stage-tip,
.jul-mobile-native.jm-act-gnutt .gj-footer{display:none!important}
.jul-mobile-native.jm-act-gnutt .gj-stage{flex:1 1 0!important;height:100%!important}
.jul-mobile-native.jm-act-gnutt .gj-toast{
 bottom:max(106px,calc(var(--jm-safe-b) + 98px))!important;z-index:38!important;
}
.jul-mobile-native.jm-act-gnutt .gj-marker{
 width:56px!important;height:56px!important;font-size:32px!important;
 pointer-events:auto!important;
}
.jul-mobile-native.jm-act-gnutt .gj-mob-card{
 pointer-events:auto!important;appearance:none!important;cursor:pointer!important;
 touch-action:none!important;
 width:min(94vw,400px)!important;min-height:66px!important;padding:8px 14px!important;
 border-radius:16px!important;border:2px solid var(--gj-card-col,#e8c77d)!important;
 background:rgba(24,54,48,.94)!important;color:#fff8e6!important;
 box-shadow:0 8px 24px rgba(0,0,0,.38)!important;
 backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;
 display:flex!important;align-items:center!important;gap:12px!important;text-align:left!important;
}
.jul-mobile-native.jm-act-gnutt .gj-mob-card:active{transform:scale(.97)!important}
.jul-mobile-native.jm-act-gnutt .gj-mob-dot{
 width:44px!important;height:44px!important;border-radius:12px!important;flex-shrink:0!important;
 background:var(--gj-card-col,#e8c77d)!important;color:#192c26!important;
 display:flex!important;align-items:center!important;justify-content:center!important;
 font-size:22px!important;font-weight:900!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)!important;
}
.jul-mobile-native.jm-act-gnutt .gj-mob-copy{flex:1 1 auto!important;min-width:0!important}
.jul-mobile-native.jm-act-gnutt .gj-mob-copy strong{
 display:block!important;font:850 16px/1.15 system-ui,-apple-system,sans-serif!important;color:#fff9ec!important;
}
.jul-mobile-native.jm-act-gnutt .gj-mob-copy span{
 display:block!important;font:650 12.5px/1.25 system-ui,-apple-system,sans-serif!important;color:#dce6d8!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-gnutt .jm-a-bottom{
 align-items:flex-end!important;justify-content:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-gnutt .gj-mob-card{
 width:min(48vw,340px)!important;min-height:52px!important;padding:6px 12px!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-gnutt .gj-mob-dot{
 width:36px!important;height:36px!important;font-size:18px!important;
}

/* ==================== 8. HEMKÖP (hemkop) ==================== */
.jul-mobile-native.jm-act-hemkop .hem-head,
.jul-mobile-native.jm-act-hemkop .hem-card,
.jul-mobile-native.jm-act-hemkop .hem-guide,
.jul-mobile-native.jm-act-hemkop .hem-footer{display:none!important}
.jul-mobile-native.jm-act-hemkop .hem-stage{flex:1 1 0!important;height:100%!important}
.jul-mobile-native.jm-act-hemkop .hem-toast{
 bottom:max(78px,calc(var(--jm-safe-b) + 72px))!important;z-index:38!important;
}
.jul-mobile-native.jm-act-hemkop .hem-mob-stick{
 position:absolute!important;
 left:max(12px,var(--jm-safe-l))!important;
 bottom:max(14px,var(--jm-safe-b))!important;
 z-index:36!important;
 width:88px!important;height:88px!important;border-radius:50%!important;
 border:2px solid rgba(255,232,205,.72)!important;
 background:rgba(32,52,52,.64)!important;
 backdrop-filter:blur(4px)!important;-webkit-backdrop-filter:blur(4px)!important;
 touch-action:none!important;pointer-events:auto!important;
 box-shadow:0 6px 18px rgba(0,0,0,.32)!important;
}
.jul-mobile-native.jm-act-hemkop .hem-mob-stick:before{content:'';position:absolute;inset:-8px;border-radius:50%}
.jul-mobile-native.jm-act-hemkop .hem-mob-knob{
 position:absolute!important;left:50%!important;top:50%!important;
 width:36px!important;height:36px!important;margin:-18px!important;border-radius:50%!important;
 background:linear-gradient(145deg,#fff0dc,#d68f88)!important;
 border:2px solid #fff!important;pointer-events:none!important;
}
.jul-mobile-native.jm-act-hemkop .jm-a-bottom{
 left:max(108px,calc(var(--jm-safe-l) + 100px))!important;
 align-items:flex-end!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-hemkop .hem-mob-stick{
 width:78px!important;height:78px!important;bottom:max(8px,var(--jm-safe-b))!important;
}
.jul-mobile-native.jul-mobile-landscape.jm-act-hemkop .jm-a-bottom{
 left:max(98px,calc(var(--jm-safe-l) + 90px))!important;
}
`;
 document.head.appendChild(st);
}

/**
 * Mounts the shared v3.90 native mobile HUD onto one of the 8 activity roots.
 * Desktop stays 100% untouched whenever !shell.isMobile().
 */
export function attachActivityMobileUI(root, {
 id = 'school',
 orientationTarget = null,
 onExit = () => {},
 onReset = null,
 resetLabel = 'Återställ',
 onLayoutChange = () => {},
 showBottom = true,
} = {}) {
 if (typeof document === 'undefined' || typeof document.getElementById !== 'function' || typeof root?.querySelector !== 'function') {
  return { isMobile: () => false, top: null, bottom: null, update() {}, sync() {}, dispose() {} };
 }
 ensureActivityMobileCss();
 const theme = THEMES[id] || THEMES.school;
 root.classList.add('jm-act-game', `jm-act-${id}`);
 root.style.setProperty('--jm-act-accent', theme.accent);
 root.style.setProperty('--jm-act-surface', theme.surface);
 root.style.setProperty('--jm-act-exit', theme.exitGrad);
 root.style.setProperty('--jm-act-bar', theme.barGrad);

 const top = document.createElement('div');
 top.className = 'jm-a-top jm-mobile-only';
 top.innerHTML = `
  <div class="jm-a-pill">
   <div class="jm-a-row1"><span class="jm-a-brand">${theme.brand}</span><span class="jm-a-badge"></span></div>
   <div class="jm-a-row2"><span class="jm-a-count"></span><span class="jm-a-bar"><i></i></span><span class="jm-a-extra"></span></div>
  </div>
  <div class="jm-a-actions">
   ${onReset ? `<button type="button" class="jm-icon-btn jm-a-reset" aria-label="${resetLabel}" title="${resetLabel}">↺</button>` : ''}
   <button type="button" class="jm-icon-btn jm-a-fs" aria-label="Helskärm">⛶</button>
   <button type="button" class="jm-icon-btn jm-a-rot" aria-label="Byt skärmläge">▭</button>
   <button type="button" class="jm-a-exit">Gå ut</button>
  </div>`;

 let bottom = null, promptEl = null, ctaBtn = null;
 if (showBottom) {
  bottom = document.createElement('div');
  bottom.className = 'jm-a-bottom jm-mobile-only';
  bottom.innerHTML = `<div class="jm-a-prompt" role="status" aria-live="polite"></div><button type="button" class="jm-a-cta" hidden></button>`;
  promptEl = bottom.querySelector('.jm-a-prompt');
  ctaBtn = bottom.querySelector('.jm-a-cta');
 }

 const notice = document.createElement('div');
 notice.className = 'jm-a-notice jm-mobile-only';
 notice.setAttribute('role', 'status');
 notice.hidden = true;

 root.append(top);
 if (bottom) root.append(bottom);
 root.append(notice);

 const badgeEl = top.querySelector('.jm-a-badge');
 const countEl = top.querySelector('.jm-a-count');
 const barEl = top.querySelector('.jm-a-bar');
 const barFill = top.querySelector('.jm-a-bar > i');
 const extraEl = top.querySelector('.jm-a-extra');
 const resetBtn = top.querySelector('.jm-a-reset');
 const fsBtn = top.querySelector('.jm-a-fs');
 const rotBtn = top.querySelector('.jm-a-rot');
 const exitBtn = top.querySelector('.jm-a-exit');

 let ctaHandler = null;
 ctaBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (ctaHandler) ctaHandler();
 });
 exitBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  onExit();
 });
 resetBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  onReset();
 });

 const syncRotIcon = () => {
  const wide = (orientationTarget && orientationTarget.classList.contains('jul-wide-forced'))
   || window.matchMedia('(orientation: landscape)').matches;
  rotBtn.textContent = wide ? '▯' : '▭';
 };

 const shell = attachMobileShell(root, {
  fullscreenButton: fsBtn,
  rotateButton: rotBtn,
  orientationTarget,
  notice,
  onLayoutChange: (info) => {
   syncRotIcon();
   onLayoutChange(info);
  },
 });
 syncRotIcon();

 let prevBadge = null, prevCount = null, prevPct = -1, prevWarn = null, prevExtra = null;
 let prevPrompt = null, prevCta = null, prevHideBar = null;

 return {
  isMobile: () => shell.isMobile(),
  top,
  bottom,
  update({
   badge = '',
   count = '',
   pct = 0,
   hideBar = false,
   warn = false,
   extra = '',
   extraColor = '',
   promptTitle = '',
   promptText = '',
   cta = null,
  } = {}) {
   if (badge !== prevBadge) { prevBadge = badge; badgeEl.textContent = badge; }
   if (count !== prevCount) { prevCount = count; countEl.textContent = count; }
   if (hideBar !== prevHideBar) {
    prevHideBar = hideBar;
    barEl.style.display = hideBar ? 'none' : '';
   }
   const clamped = Math.max(0, Math.min(100, Math.round(pct)));
   if (clamped !== prevPct) { prevPct = clamped; barFill.style.width = clamped + '%'; }
   if (warn !== prevWarn) { prevWarn = warn; barEl.classList.toggle('is-warn', !!warn); }
   if (extra !== prevExtra) {
    prevExtra = extra;
    extraEl.textContent = extra;
    if (extraColor) extraEl.style.color = extraColor;
   }
   if (promptEl) {
    const key = promptTitle + '|' + promptText;
    if (key !== prevPrompt) {
     prevPrompt = key;
     if (!promptTitle && !promptText) {
      promptEl.textContent = '';
     } else if (promptTitle) {
      promptEl.innerHTML = '';
      const s = document.createElement('strong');
      s.textContent = promptTitle;
      promptEl.append(s);
      if (promptText) promptEl.append(document.createTextNode(promptText));
     } else {
      promptEl.textContent = promptText;
     }
    }
   }
   if (ctaBtn) {
    const ctaKey = cta ? cta.label : '';
    if (ctaKey !== prevCta) {
     prevCta = ctaKey;
     ctaHandler = cta?.onClick || null;
     ctaBtn.textContent = ctaKey;
     ctaBtn.hidden = !cta;
    }
   }
  },
  sync: () => { shell.sync(); syncRotIcon(); },
  dispose() {
   shell.dispose();
   top.remove();
   bottom?.remove();
   notice.remove();
  },
 };
}
