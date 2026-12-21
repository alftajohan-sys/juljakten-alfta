/* Juljakten i Alfta — v3.88 Dedicated Native Mobile-Game UI for Full-Canvas Mini-Games
 * (Rekonomerna, Apoteket, Linbageriet, Interflora).
 *
 * Strictly active under .jul-mobile-native — desktop remains 100% untouched.
 * Replaces tiny canvas-drawn headers/exit boxes with real 44-48px native HTML controls,
 * crisp progress/stage badges, contextual bottom prompt pill, and optional primary CTA button,
 * while maximizing the unobstructed drag-and-drop canvas workspace in portrait & landscape.
 */
import { attachMobileShell } from './mobile-shell-v2.js';

const THEMES = {
 apotek: {
  brand: 'APOTEKET',
  accent: '#a6d9a8',
  surface: 'rgba(26,61,48,.92)',
  exitGrad: 'linear-gradient(180deg,#338756,#22623d)',
 },
 rek: {
  brand: 'REKONOMERNA',
  accent: '#d6e2b4',
  surface: 'rgba(42,60,51,.92)',
  exitGrad: 'linear-gradient(180deg,#4e6e5d,#364d42)',
 },
 lin: {
  brand: 'LINBAGERIET',
  accent: '#f2ca8c',
  surface: 'rgba(58,39,30,.92)',
  exitGrad: 'linear-gradient(180deg,#8c5534,#663b22)',
 },
 flora: {
  brand: 'INTERFLORA',
  accent: '#e8c984',
  surface: 'rgba(25,52,39,.92)',
  exitGrad: 'linear-gradient(180deg,#3b6b50,#254835)',
 },
};

function ensureCanvasMobileCss() {
 if (typeof document === 'undefined' || document.getElementById('julCanvasMobileCss')) return;
 const st = document.createElement('style');
 st.id = 'julCanvasMobileCss';
 st.textContent = `
/* ============================================================================
   DEDICATED NATIVE MOBILE-GAME UI FOR CANVAS WORKSPACES
   (Apoteket, Rekonomerna, Linbageriet, Interflora)
   Active ONLY under .jul-mobile-native.jm-canvas-game. Desktop untouched.
   ============================================================================ */
.jul-mobile-native.jm-canvas-game,.jul-mobile-native.jm-canvas-game *{box-sizing:border-box}
/* Hide legacy floating rotate button & generic v3 canvas-hud pill when native mobile HUD is active */
.jul-mobile-native.jm-canvas-game .jul-rotate-local:not(.jm-icon-btn){display:none!important}
.jul-mobile-native.jm-canvas-game ~ .jul-canvas-hud-mobile,
body.jm-canvas-active .jul-canvas-hud-mobile{display:none!important}

/* --- Floating Native Mobile Top Bar --- */
.jul-mobile-native.jm-canvas-game .jm-c-top{
 position:absolute;
 top:max(8px,var(--jm-safe-t));
 left:max(8px,var(--jm-safe-l));
 right:max(8px,var(--jm-safe-r));
 z-index:20;
 display:flex;align-items:center;justify-content:space-between;gap:6px;
 pointer-events:none;
}
.jul-mobile-native.jm-canvas-game .jm-c-pill{
 display:flex;flex-direction:column;justify-content:center;gap:2px;
 background:var(--jm-cv-surface);
 border:1px solid rgba(255,245,222,.24);
 border-radius:14px;padding:6px 12px;
 box-shadow:0 6px 18px rgba(0,0,0,.32);
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
 min-width:0;max-width:64%;
}
.jul-mobile-native.jm-canvas-game .jm-c-brand-row{
 display:flex;align-items:center;gap:7px;min-width:0;
}
.jul-mobile-native.jm-canvas-game .jm-c-brand{
 font-size:11px;font-weight:850;letter-spacing:.05em;
 color:var(--jm-cv-accent);white-space:nowrap;
}
.jul-mobile-native.jm-canvas-game .jm-c-stage{
 font-size:11px;font-weight:800;color:#1b2c25;
 background:var(--jm-cv-accent);border-radius:999px;padding:1px 7px;
 white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.jul-mobile-native.jm-canvas-game .jm-c-stage:empty{display:none}
.jul-mobile-native.jm-canvas-game .jm-c-prog-row{
 display:flex;align-items:center;gap:8px;
}
.jul-mobile-native.jm-canvas-game .jm-c-count{
 font-size:15px;font-weight:850;color:#fff9ec;
 font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1.15;
}
.jul-mobile-native.jm-canvas-game .jm-c-bar{
 flex:1 1 56px;min-width:44px;height:5px;border-radius:999px;
 background:rgba(255,255,255,.22);overflow:hidden;
}
.jul-mobile-native.jm-canvas-game .jm-c-bar > i{
 display:block;height:100%;width:0%;border-radius:999px;
 background:linear-gradient(90deg,#e9c675,#fff0be);
 transition:width .2s ease;
}
/* Optional color chips row (Apoteket jars) */
.jul-mobile-native.jm-canvas-game .jm-c-chips{
 display:flex;align-items:center;gap:6px;margin-top:2px;
}
.jul-mobile-native.jm-canvas-game .jm-c-chips:empty{display:none}
.jul-mobile-native.jm-canvas-game .jm-c-chip{
 font-size:11.5px;font-weight:800;color:#fff9ec;
 background:rgba(0,0,0,.25);border-radius:999px;padding:1px 7px;
 display:inline-flex;align-items:center;gap:3px;font-variant-numeric:tabular-nums;
}

.jul-mobile-native.jm-canvas-game .jm-c-actions{
 display:flex;align-items:center;gap:5px;flex-shrink:0;pointer-events:auto;
}
.jul-mobile-native.jm-canvas-game .jm-c-exit{
 pointer-events:auto;appearance:none;cursor:pointer;touch-action:manipulation;
 min-height:44px;min-width:58px;padding:0 12px;border-radius:12px;
 border:1px solid rgba(255,245,222,.3);
 background:var(--jm-cv-exit);color:#fffaf0;
 font:800 14px/1 system-ui,-apple-system,sans-serif;
 box-shadow:0 4px 12px rgba(0,0,0,.3);
 display:inline-flex;align-items:center;justify-content:center;
}
.jul-mobile-native.jm-canvas-game .jm-c-exit:active{transform:scale(.95)}

/* --- Floating Contextual Bottom Prompt & Optional Primary CTA --- */
.jul-mobile-native.jm-canvas-game .jm-c-bottom{
 position:absolute;
 left:max(10px,var(--jm-safe-l));
 right:max(10px,var(--jm-safe-r));
 bottom:max(12px,var(--jm-safe-b));
 z-index:20;
 display:flex;flex-direction:column;align-items:center;gap:8px;
 pointer-events:none;
}
.jul-mobile-native.jm-canvas-game .jm-c-prompt{
 background:var(--jm-cv-surface);
 color:#fff9ec;
 border:1.5px solid var(--jm-cv-accent);
 border-radius:16px;padding:10px 16px;
 font:750 15.5px/1.28 system-ui,-apple-system,sans-serif;
 text-align:center;max-width:min(94vw,480px);
 box-shadow:0 8px 24px rgba(0,0,0,.36);
 backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
}
.jul-mobile-native.jm-canvas-game .jm-c-prompt:empty{display:none}
.jul-mobile-native.jm-canvas-game .jm-c-cta{
 pointer-events:auto;appearance:none;cursor:pointer;touch-action:manipulation;
 min-height:48px;min-width:210px;padding:0 22px;border-radius:14px;
 border:1.5px solid #fff0c4;
 background:linear-gradient(180deg,#e8c474,#c89c45);
 color:#1d2e24;font:850 16px/1 system-ui,-apple-system,sans-serif;
 box-shadow:0 6px 20px rgba(0,0,0,.36);
}
.jul-mobile-native.jm-canvas-game .jm-c-cta[hidden]{display:none!important}
.jul-mobile-native.jm-canvas-game .jm-c-cta:active{transform:scale(.96)}

/* --- Landscape & Forced-Landscape Compactness (maximize vertical workspace!) --- */
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-top{
 top:max(5px,var(--jm-safe-t));left:max(8px,var(--jm-safe-l));right:max(8px,var(--jm-safe-r));
}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-pill{
 flex-direction:row;align-items:center;gap:10px;padding:5px 11px;border-radius:12px;max-width:74%;
}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-chips{margin-top:0}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-count{font-size:14px}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-bottom{
 bottom:max(6px,var(--jm-safe-b));flex-direction:row;justify-content:center;
}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-prompt{
 padding:6px 14px;font-size:14px;border-radius:999px;max-width:76vw;
}
.jul-mobile-native.jul-mobile-landscape.jm-canvas-game .jm-c-cta{
 min-height:44px;min-width:170px;padding:0 16px;font-size:14.5px;
}
/* Interflora has its interactive material tray along the bottom edge of the 16:9 canvas:
   in landscape, float the prompt/CTA pill over the dark upper wreath area so the tray stays 100% unobstructed. */
.jul-mobile-native.jul-mobile-landscape.jm-cv-flora .jm-c-bottom{
 bottom:auto;top:max(50px,calc(var(--jm-safe-t) + 46px));
}
.jul-mobile-native.jul-mobile-landscape.jm-cv-flora .jm-c-prompt{
 max-width:min(54vw,430px);padding:5px 13px;font-size:13.5px;
}

/* Friendly orientation tip */
.jul-mobile-native.jm-canvas-game .jm-c-notice{
 position:absolute;left:50%;top:max(60px,calc(var(--jm-safe-t) + 54px));
 transform:translateX(-50%);z-index:25;pointer-events:none;
 background:rgba(15,31,36,.95);color:#fff8e6;border:1px solid rgba(243,207,128,.55);
 border-radius:12px;padding:7px 14px;font:700 13.5px/1.25 system-ui,-apple-system,sans-serif;
 max-width:86vw;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.38);
}
.jul-mobile-native.jm-canvas-game .jm-c-notice[hidden]{display:none!important}
`;
 document.head.appendChild(st);
}

/**
 * Mounts the dedicated native mobile-game HUD onto a full-canvas mini-game root.
 * Desktop layout remains 100% untouched whenever !isMobilePresentation().
 */
export function attachCanvasMobileUI(root, {
 id = 'apotek',
 onExit = () => {},
 onOrientationChange = () => {},
} = {}) {
 ensureCanvasMobileCss();
 const theme = THEMES[id] || THEMES.apotek;
 root.classList.add('jm-canvas-game', `jm-cv-${id}`);
 root.style.setProperty('--jm-cv-accent', theme.accent);
 root.style.setProperty('--jm-cv-surface', theme.surface);
 root.style.setProperty('--jm-cv-exit', theme.exitGrad);

 const top = document.createElement('div');
 top.className = 'jm-c-top jm-mobile-only';
 top.innerHTML = `
  <div class="jm-c-pill">
   <div class="jm-c-brand-row"><span class="jm-c-brand">${theme.brand}</span><span class="jm-c-stage"></span></div>
   <div class="jm-c-prog-row"><span class="jm-c-count"></span><span class="jm-c-bar"><i></i></span></div>
   <div class="jm-c-chips"></div>
  </div>
  <div class="jm-c-actions">
   <button type="button" class="jm-icon-btn jm-c-fs" aria-label="Helskärm">⛶</button>
   <button type="button" class="jm-icon-btn jm-c-rot" aria-label="Byt skärmläge">▭</button>
   <button type="button" class="jm-c-exit">Gå ut</button>
  </div>`;

 const bottom = document.createElement('div');
 bottom.className = 'jm-c-bottom jm-mobile-only';
 bottom.innerHTML = `<div class="jm-c-prompt" role="status" aria-live="polite"></div><button type="button" class="jm-c-cta" hidden></button>`;

 const notice = document.createElement('div');
 notice.className = 'jm-c-notice jm-mobile-only';
 notice.setAttribute('role', 'status');
 notice.hidden = true;

 root.append(top, bottom, notice);

 const stageEl = top.querySelector('.jm-c-stage');
 const countEl = top.querySelector('.jm-c-count');
 const barFill = top.querySelector('.jm-c-bar > i');
 const chipsEl = top.querySelector('.jm-c-chips');
 const fsBtn = top.querySelector('.jm-c-fs');
 const rotBtn = top.querySelector('.jm-c-rot');
 const exitBtn = top.querySelector('.jm-c-exit');
 const promptEl = bottom.querySelector('.jm-c-prompt');
 const ctaBtn = bottom.querySelector('.jm-c-cta');

 let ctaHandler = null;
 ctaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (ctaHandler) ctaHandler();
 });
 exitBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  onExit();
 });

 const syncRotIcon = () => {
  const wide = root.classList.contains('jul-wide-forced') || window.matchMedia('(orientation: landscape)').matches;
  rotBtn.textContent = wide ? '▯' : '▭';
 };

 const shell = attachMobileShell(root, {
  fullscreenButton: fsBtn,
  rotateButton: rotBtn,
  orientationTarget: root,
  notice,
  onLayoutChange: (info) => {
   document.body.classList.toggle('jm-canvas-active', info.mobile);
   syncRotIcon();
   onOrientationChange(info);
  },
 });
 syncRotIcon();

 let prevStage = null, prevCount = null, prevPct = null, prevPrompt = null, prevChips = null, prevCta = null;

 return {
  isMobile: () => shell.isMobile(),
  update({ stage = '', count = '', pct = 0, prompt = '', chips = '', cta = null } = {}) {
   if (stage !== prevStage) { prevStage = stage; stageEl.textContent = stage; }
   if (count !== prevCount) { prevCount = count; countEl.textContent = count; }
   const clamped = Math.max(0, Math.min(100, Math.round(pct)));
   if (clamped !== prevPct) { prevPct = clamped; barFill.style.width = clamped + '%'; }
   if (prompt !== prevPrompt) { prevPrompt = prompt; promptEl.textContent = prompt; }
   if (chips !== prevChips) { prevChips = chips; chipsEl.innerHTML = chips; }
   const ctaKey = cta ? cta.label : '';
   if (ctaKey !== prevCta) {
    prevCta = ctaKey;
    ctaHandler = cta?.onClick || null;
    ctaBtn.textContent = ctaKey;
    ctaBtn.hidden = !cta;
   }
  },
  dispose() {
   document.body.classList.remove('jm-canvas-active');
   shell.dispose();
   top.remove();
   bottom.remove();
   notice.remove();
  },
 };
}
