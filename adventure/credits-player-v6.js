/* Juljakten i Alfta — v3.79 Cinematic End Credits Player.
   Three acts:
     Act 1: Traditional scrolling credits (~78 s comfortable reading speed)
     Act 2: "Ett budskap till Alfta" slow cinematic fades (~82 s)
     Act 3: Family photograph holding until player leaves
   Lightweight CSS animations only; lazy-loads assets strictly on open.
   Fully respects global mute (window.__julAudio), visibilitychange pause, and clean exit. */

import {
 CREDITS_AUDIO,
 CREDITS_TITLE,
 CREDITS_COMPANIES,
 CREDITS_EXTRA_SECTIONS,
 CREDITS_MESSAGE_HEADING,
 CREDITS_MESSAGE_GROUPS,
 CREDITS_FAMILY_PHOTO,
} from './credits-data-v5.js';

const CSS = `
#julCredits{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(ellipse at 50% 35%,#11151d 0%,#06080c 72%,#030407 100%);color:#f5efe2;font-family:Georgia,'Times New Roman',serif;overflow:hidden;touch-action:manipulation;opacity:0;transition:opacity .65s ease}
#julCredits.jc-open{opacity:1}
#julCredits .jc-snow{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#julCredits .jc-flake{position:absolute;top:-14px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;background:#fff;opacity:var(--o);animation:jcFall var(--d) linear var(--dl) infinite}
@keyframes jcFall{0%{transform:translate3d(0,0,0)}100%{transform:translate3d(var(--dr),112vh,0)}}
#julCredits.jc-paused .jc-flake,#julCredits.jc-paused .jc-roll{animation-play-state:paused!important}
#julCredits .jc-bar{position:absolute;top:0;left:0;right:0;z-index:4;display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:max(12px,env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) 10px max(14px,env(safe-area-inset-left,0px));background:linear-gradient(180deg,rgba(4,6,10,.78),transparent);pointer-events:none}
#julCredits .jc-bar button{pointer-events:auto;appearance:none;cursor:pointer;min-height:40px;padding:7px 14px;border-radius:999px;border:1px solid rgba(217,183,108,.48);background:rgba(12,16,24,.78);color:#f5efe2;font:600 13px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.2px;transition:background .2s,border-color .2s}
#julCredits .jc-bar button:hover{background:rgba(28,35,48,.92);border-color:#e8c77b}
#julCredits .jc-bar button:focus-visible{outline:2px solid #f0d28b;outline-offset:2px}
#julCredits .jc-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:64px 20px 28px}
#julCredits .jc-act{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity 1.1s ease}
#julCredits .jc-act.jc-active{opacity:1;pointer-events:auto}
#julCredits .jc-scroll-wrap{overflow:hidden;mask-image:linear-gradient(180deg,transparent 0%,#000 12%,#000 88%,transparent 100%);-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 12%,#000 88%,transparent 100%)}
#julCredits .jc-roll{position:absolute;left:50%;top:100%;width:min(680px,calc(100vw - 36px));transform:translate(-50%,0);text-align:center;will-change:transform}
#julCredits .jc-title{font-size:clamp(34px,6vw,58px);font-weight:400;letter-spacing:1.4px;color:#fff8e8;margin:0 0 10px;text-shadow:0 0 28px rgba(217,178,96,.28)}
#julCredits .jc-sub{font-size:clamp(18px,2.8vw,24px);font-style:italic;color:#dec180;margin:0 0 64px;letter-spacing:.6px}
#julCredits .jc-rule{width:min(210px,46vw);height:1px;margin:52px auto;background:linear-gradient(90deg,transparent,rgba(222,193,128,.75),transparent)}
#julCredits .jc-role{font:600 12px/1.4 system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:2.4px;color:#d6b66f;margin:0 0 10px}
#julCredits .jc-person{font-size:clamp(26px,4.2vw,36px);color:#f7f1e3;margin:0 0 18px}
#julCredits .jc-section-h{font:600 13px/1.4 system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:2.6px;color:#dec180;margin:58px 0 36px}
#julCredits .jc-company{margin:0 auto 54px;max-width:460px;padding:0 10px}
#julCredits .jc-logo-box{width:min(240px,64vw);height:88px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center}
#julCredits .jc-logo-box.jc-plate-light{background:#f7f3ea;border-radius:12px;padding:10px 18px;box-shadow:0 6px 20px rgba(0,0,0,.38),inset 0 0 0 1px rgba(217,183,108,.28)}
#julCredits .jc-logo-box img{max-width:100%;max-height:70px;width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 2px 8px rgba(0,0,0,.22))}
#julCredits .jc-company[data-credit-id="napoli"] .jc-logo-box{height:104px}
#julCredits .jc-company[data-credit-id="napoli"] .jc-logo-box img{max-height:100px;border-radius:6px;box-shadow:0 6px 22px rgba(0,0,0,.46)}
#julCredits .jc-company[data-credit-id="rek"] .jc-logo-box img{max-height:58px}
#julCredits .jc-company[data-credit-id="maxim"] .jc-logo-box img{max-height:74px}
#julCredits .jc-company[data-credit-id="projektbanken"] .jc-logo-box{width:136px;height:106px;padding:8px 14px}
#julCredits .jc-company[data-credit-id="projektbanken"] .jc-logo-box img{max-height:90px}
#julCredits .jc-company[data-credit-id="smastadsliv"] .jc-logo-box{width:min(264px,70vw);height:78px;padding:9px 15px}
#julCredits .jc-company[data-credit-id="smastadsliv"] .jc-logo-box img{max-height:60px}
#julCredits .jc-logo-box.jc-plate-light img{filter:none}
#julCredits .jc-wordmark{font-size:clamp(22px,3.6vw,30px);letter-spacing:.8px;color:#fff7e6;font-weight:400;line-height:1.2}
#julCredits .jc-cname{font:600 13px/1.3 system-ui,-apple-system,sans-serif;letter-spacing:1.2px;text-transform:uppercase;color:#dcc082;margin:0 0 8px}
#julCredits .jc-cthanks{font-size:clamp(15px,2.3vw,18px);line-height:1.62;color:#e6dfd0;margin:0}
#julCredits .jc-extra-item{font-size:clamp(17px,2.6vw,21px);line-height:1.6;color:#f1eadc;margin:0 0 10px}
#julCredits .jc-msg-act{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:74px 24px 48px;text-align:center}
#julCredits .jc-msg-h{font:600 12px/1.4 system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:2.8px;color:#d9bc79;margin:0 0 28px}
#julCredits .jc-msg-group{max-width:min(680px,calc(100vw - 44px));opacity:0;transform:translateY(12px);transition:opacity 1.6s ease,transform 1.6s ease}
#julCredits .jc-msg-group.jc-show{opacity:1;transform:translateY(0)}
#julCredits .jc-msg-group p{font-size:clamp(19px,3vw,28px);line-height:1.62;color:#f7f1e3;margin:0 0 22px;text-wrap:balance}
#julCredits .jc-msg-group p:last-child{margin-bottom:0}
#julCredits .jc-photo-act{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:70px 20px max(28px,env(safe-area-inset-bottom,0px));text-align:center;gap:18px;overflow:auto}
#julCredits .jc-photo-frame{position:relative;max-width:min(760px,calc(100vw - 36px));max-height:54dvh;padding:8px;border-radius:12px;border:1px solid rgba(217,183,108,.48);background:rgba(15,19,27,.85);box-shadow:0 22px 60px rgba(0,0,0,.68);opacity:0;transform:translateY(10px) scale(.985);transition:opacity 1.4s ease,transform 1.6s ease}
#julCredits .jc-photo-act.jc-active .jc-photo-frame{opacity:1;transform:none}
#julCredits .jc-photo-frame img{display:block;width:auto;height:auto;max-width:min(680px,calc(100vw - 56px));max-height:calc(54dvh - 18px);object-fit:contain;border-radius:7px;margin:0 auto}
#julCredits .jc-caption{max-width:560px}
#julCredits .jc-caption .jc-wish{font-size:clamp(26px,4.4vw,40px);color:#fff7e3;margin:0 0 10px;letter-spacing:.6px}
#julCredits .jc-caption .jc-love{font-size:clamp(17px,2.7vw,22px);font-style:italic;color:#dec180;margin:0 0 8px}
#julCredits .jc-caption .jc-family{font-size:clamp(18px,2.8vw,24px);color:#f3ebdb;letter-spacing:.8px;margin:0}
#julCredits .jc-end-btn{margin-top:6px;appearance:none;cursor:pointer;min-height:44px;padding:11px 28px;border-radius:999px;border:1px solid #e0be70;background:linear-gradient(180deg,rgba(205,163,76,.28),rgba(130,98,38,.28));color:#fff7e6;font:600 15px/1.1 system-ui,-apple-system,sans-serif;letter-spacing:.4px}
#julCredits .jc-end-btn:hover{background:linear-gradient(180deg,rgba(222,182,92,.4),rgba(148,112,44,.4))}
@media (max-height:480px) and (orientation:landscape){
 #julCredits .jc-photo-act{flex-direction:row;gap:24px;text-align:left;padding-top:58px}
 #julCredits .jc-photo-frame{max-height:72dvh;max-width:50vw}
 #julCredits .jc-photo-frame img{max-width:calc(50vw - 18px);max-height:calc(72dvh - 18px)}
 #julCredits .jc-caption .jc-wish{font-size:clamp(22px,3.3vw,30px);text-wrap:balance}
}
@media (prefers-reduced-motion:reduce){
 #julCredits .jc-flake{animation:none;display:none}
 #julCredits .jc-msg-group{transition-duration:.25s}
 #julCredits .jc-photo-frame{transition-duration:.25s;transform:none}
}
`;

function esc(s) {
 return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function buildRollHtml() {
 const companiesHtml = CREDITS_COMPANIES.map(c => `
  <article class="jc-company" data-credit-id="${esc(c.id)}">
   <div class="jc-logo-box${c.logoPlate === 'light' ? ' jc-plate-light' : ''}">
    ${c.logo
     ? `<img src="${esc(c.logo)}" alt="${esc(c.logoAlt || c.name)}" decoding="async">`
     : `<span class="jc-wordmark">${esc(c.name)}</span>`}
   </div>
   ${c.logo ? `<p class="jc-cname">${esc(c.name)}</p>` : ''}
   <p class="jc-cthanks">${esc(c.thanks)}</p>
  </article>
 `).join('');

 // Automatically omit empty optional sections until Johan fills them in.
 // Supports both plain strings and full logo acknowledgement entries (matching company prominence).
 const renderCreditCard = c => `
  <article class="jc-company" data-credit-id="${esc(c.id)}">
   <div class="jc-logo-box${c.logoPlate === 'light' ? ' jc-plate-light' : ''}">
    ${c.logo
     ? `<img src="${esc(c.logo)}" alt="${esc(c.logoAlt || c.name)}" decoding="async">`
     : `<span class="jc-wordmark">${esc(c.name)}</span>`}
   </div>
   ${c.logo ? `<p class="jc-cname">${esc(c.name)}</p>` : ''}
   <p class="jc-cthanks">${esc(c.thanks)}</p>
  </article>
 `;
 const extrasHtml = CREDITS_EXTRA_SECTIONS
  .filter(sec => Array.isArray(sec.items) && sec.items.length > 0)
  .map(sec => `
   <div class="jc-rule"></div>
   <section class="jc-extra-section" data-credit-section="${esc(sec.id)}" aria-label="${esc(sec.heading)}">
    <h2 class="jc-section-h">${esc(sec.heading)}</h2>
    ${sec.items.map(it => (it && typeof it === 'object' && it.thanks)
     ? renderCreditCard(it)
     : `<p class="jc-extra-item">${esc(typeof it === 'string' ? it : it.label || it.name || '')}</p>`).join('')}
   </section>
  `).join('');

 return `
  <h1 class="jc-title">${esc(CREDITS_TITLE.heading)}</h1>
  <p class="jc-sub">${esc(CREDITS_TITLE.subtitle)}</p>
  <div class="jc-rule"></div>
  <p class="jc-role">${esc(CREDITS_TITLE.creatorRole)}</p>
  <p class="jc-person">${esc(CREDITS_TITLE.creatorName)}</p>
  <div class="jc-rule"></div>
  <h2 class="jc-section-h">${esc(CREDITS_TITLE.companiesHeading)}</h2>
  ${companiesHtml}
  ${extrasHtml}
  <div class="jc-rule"></div>
 `;
}

let activeInstance = null;

export function isCreditsOpen() {
 return !!activeInstance;
}

export function openEndCredits({ onClose = () => {}, startAct = 1, prevMainPlaying: prevMainOverride = null } = {}) {
 if (typeof document === 'undefined') return null;
 if (activeInstance) { activeInstance.close(); }

 // Authoritative credits lock: prevents overworld / menu unlock listeners from restarting background music.
 if (typeof window !== 'undefined') window.__julInCredits = true;

 const am = window.__julAudio;
 const mainEl = document.getElementById('mainTheme');
 const menuEl = document.getElementById('julMenuTheme');
 const prevMainPlaying = prevMainOverride !== null ? !!prevMainOverride : !!(mainEl && !mainEl.paused);
 const prevMainVol = mainEl && mainEl.volume > 0 ? mainEl.volume : 0.30;

 // Suspend overworld, main menu, and ambience audio cleanly while credits play
 if (mainEl) {
  if (am?.setMediaActive) am.setMediaActive(mainEl, false, 0);
  try { mainEl.pause?.(); } catch {}
 }
 if (menuEl) {
  if (am?.setMediaActive) am.setMediaActive(menuEl, false, 0);
  try { menuEl.pause?.(); } catch {}
 }
 try { window.__julSfx?.setAmbience?.(false); } catch {}

 // Lazy-create dedicated gentle credits soundtrack (only downloaded when credits open!)
 let creditsAudio = null;
 let unregisterCreditsAudio = null;
 let audioActive = true;
 let localMuted = am?.isMuted ? !!am.isMuted() : (()=>{try{return localStorage.getItem('juljakten.sound.muted.v1')==='1';}catch{return false;}})();
 const isMutedNow = () => (am?.isMuted ? !!am.isMuted() : localMuted);
 const startMusic = () => {
  if (creditsAudio || !audioActive) return;
  const a = document.createElement('audio');
  a.id = 'julCreditsTheme';
  a.loop = true;
  a.preload = 'auto';
  const canOgg = a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"');
  a.src = canOgg ? CREDITS_AUDIO.ogg : CREDITS_AUDIO.mp3;
  a.volume = 0;
  creditsAudio = a;
  if (am?.registerMedia) unregisterCreditsAudio = am.registerMedia(a, CREDITS_AUDIO.volume);
  // Always mark creditsAudio as the SOLE active track in audio-manager (even if currently muted),
  // so unmuting or returning from a hidden tab resumes ONLY creditsAudio.
  if (am?.setMediaActive) {
   am.setMediaActive(a, true, CREDITS_AUDIO.volume);
  } else if (!isMutedNow()) {
   a.volume = CREDITS_AUDIO.volume;
   a.play?.().catch(() => {});
  }
 };

 const root = document.createElement('div');
 root.id = 'julCredits';
 root.setAttribute('role', 'dialog');
 root.setAttribute('aria-modal', 'true');
 root.setAttribute('aria-label', 'Eftertexter – Juljakten i Alfta');

 const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let snowHtml = '';
 if (!reduced) {
  for (let i = 0; i < 28; i++) {
   const x = (Math.random() * 100).toFixed(1) + '%';
   const s = (1.5 + Math.random() * 2.6).toFixed(1) + 'px';
   const o = (0.16 + Math.random() * 0.32).toFixed(2);
   const d = (14 + Math.random() * 16).toFixed(1) + 's';
   const dl = (-Math.random() * 24).toFixed(1) + 's';
   const dr = (-36 + Math.random() * 72).toFixed(0) + 'px';
   snowHtml += `<i class="jc-flake" style="--x:${x};--s:${s};--o:${o};--d:${d};--dl:${dl};--dr:${dr}"></i>`;
  }
 }

 const cap = CREDITS_FAMILY_PHOTO.captionLines || [];
 root.innerHTML = `
  <style>${CSS}</style>
  <div class="jc-snow" aria-hidden="true">${snowHtml}</div>
  <div class="jc-bar">
   <button type="button" class="jc-mute" data-jc-mute>${am?.isMuted?.() ? 'Ljud av' : 'Ljud på'}</button>
   <button type="button" class="jc-skip" data-jc-skip>Hoppa till slutet</button>
   <button type="button" class="jc-close" data-jc-close>Stäng</button>
  </div>
  <section class="jc-act jc-scroll-wrap" data-jc-act="1" aria-label="Medverkande">
   <div class="jc-roll">${buildRollHtml()}</div>
  </section>
  <section class="jc-act jc-msg-act" data-jc-act="2" aria-label="Ett budskap till Alfta">
   <h2 class="jc-msg-h">${esc(CREDITS_MESSAGE_HEADING)}</h2>
   <div class="jc-msg-group" data-jc-msg></div>
  </section>
  <section class="jc-act jc-photo-act" data-jc-act="3" aria-label="God jul önskar Familjen Åslund">
   <div class="jc-photo-frame">
    <img src="${esc(CREDITS_FAMILY_PHOTO.src)}" alt="${esc(CREDITS_FAMILY_PHOTO.alt)}" loading="eager" decoding="async">
   </div>
   <div class="jc-caption">
    <p class="jc-wish">${esc(cap[0] || '')}</p>
    <p class="jc-love">${esc(cap[1] || '')}</p>
    <p class="jc-family">${esc(cap[2] || '')}</p>
    <button type="button" class="jc-end-btn" data-jc-close-end>Tillbaka</button>
   </div>
  </section>
 `;
 document.body.append(root);
 requestAnimationFrame(() => root.classList.add('jc-open'));

 const act1 = root.querySelector('[data-jc-act="1"]');
 const act2 = root.querySelector('[data-jc-act="2"]');
 const act3 = root.querySelector('[data-jc-act="3"]');
 const roll = root.querySelector('.jc-roll');
 const msgBox = root.querySelector('[data-jc-msg]');
 const skipBtn = root.querySelector('[data-jc-skip]');
 const muteBtn = root.querySelector('[data-jc-mute]');

 let act = 0;
 let rafId = 0;
 let closed = false;
 let paused = false;
 let rollOffset = 0;
 let rollTotalDist = 1;
 let rollSpeed = 38; // px/s, recomputed from measured height for ~78 s reading pace
 let msgIdx = 0;
 let msgTimer = 0;
 let lastNow = performance.now();

 const syncMuteLabel = () => {
  muteBtn.textContent = isMutedNow() ? 'Ljud av' : 'Ljud på';
 };

 const setAct = (n) => {
  act = n;
  act1.classList.toggle('jc-active', n === 1);
  act2.classList.toggle('jc-active', n === 2);
  act3.classList.toggle('jc-active', n === 3);
  skipBtn.hidden = (n === 3);
  if (n === 2) {
   msgIdx = 0;
   showNextMsgGroup();
  } else {
   clearTimeout(msgTimer);
  }
 };

 const showNextMsgGroup = () => {
  if (closed || act !== 2) return;
  if (msgIdx >= CREDITS_MESSAGE_GROUPS.length) {
   setAct(3);
   return;
  }
  const lines = CREDITS_MESSAGE_GROUPS[msgIdx++];
  msgBox.classList.remove('jc-show');
  msgTimer = setTimeout(() => {
   if (closed || act !== 2) return;
   msgBox.innerHTML = lines.map(t => `<p>${esc(t)}</p>`).join('');
   void msgBox.offsetWidth;
   msgBox.classList.add('jc-show');
   const wordCount = lines.join(' ').split(/\s+/).length;
   const holdMs = Math.max(7200, Math.min(14500, 4600 + wordCount * 215));
   msgTimer = setTimeout(() => {
    if (closed || act !== 2) return;
    msgBox.classList.remove('jc-show');
    msgTimer = setTimeout(showNextMsgGroup, 1250);
   }, holdMs);
  }, msgIdx === 1 ? 350 : 220);
 };

 const measureRoll = () => {
  const vh = root.clientHeight || window.innerHeight || 720;
  const rh = roll.scrollHeight || 2200;
  rollTotalDist = vh + rh + 60;
  // Scale Act 1 duration proportionally to extra entries so reading pace stays identical to the approved ~78 s base pace.
  const extraCount = CREDITS_EXTRA_SECTIONS.reduce((n, sec) => n + (Array.isArray(sec.items) ? sec.items.length : 0), 0);
  const targetSec = 78 * ((CREDITS_COMPANIES.length + extraCount) / Math.max(1, CREDITS_COMPANIES.length));
  rollSpeed = Math.max(26, Math.min(58, rollTotalDist / targetSec));
 };

 const tick = (now) => {
  if (closed) return;
  const dt = Math.min(0.08, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  if (!paused && act === 1) {
   rollOffset += rollSpeed * dt;
   roll.style.transform = `translate(-50%, ${(-rollOffset).toFixed(1)}px)`;
   if (rollOffset >= rollTotalDist) {
    setAct(2);
   }
  }
  rafId = requestAnimationFrame(tick);
 };

 const onVisChange = () => {
  paused = !!document.hidden;
  root.classList.toggle('jc-paused', paused);
  if (creditsAudio && !closed) {
   if (paused) {
    try { creditsAudio.pause?.(); } catch {}
   } else if (!isMutedNow() && audioActive) {
    // Re-enforce exclusivity through audio-manager so no other track can co-play on resume
    if (am?.setMediaActive) am.setMediaActive(creditsAudio, true, CREDITS_AUDIO.volume);
    else { creditsAudio.volume = CREDITS_AUDIO.volume; creditsAudio.play?.().catch(() => {}); }
   }
  }
  lastNow = performance.now();
 };

 const onKeyDown = (e) => {
  if (e.key === 'Escape') { e.preventDefault(); close(); }
 };

 const onGlobalMuteChange = () => {
  if (closed) return;
  localMuted = isMutedNow();
  if (creditsAudio) {
   if (isMutedNow()) {
    try { creditsAudio.pause?.(); } catch {}
   } else if (audioActive && !paused) {
    if (am?.setMediaActive) am.setMediaActive(creditsAudio, true, CREDITS_AUDIO.volume);
    else { creditsAudio.volume = CREDITS_AUDIO.volume; creditsAudio.play?.().catch(() => {}); }
   }
  }
  syncMuteLabel();
 };
 const unsubMute = am?.onChange ? am.onChange(onGlobalMuteChange) : null;

 const onMuteClick = () => {
  const nextMuted = !isMutedNow();
  if (am?.setMuted) {
   am.setMuted(nextMuted);
   localMuted = !!am.isMuted?.();
  } else if (am?.toggleMuted) {
   am.toggleMuted();
   localMuted = !!am.isMuted?.();
  } else if (am?.toggleMute) {
   am.toggleMute();
   localMuted = !!am.isMuted?.();
  } else {
   localMuted = nextMuted;
   try { localStorage.setItem('juljakten.sound.muted.v1', localMuted ? '1' : '0'); } catch {}
  }
  if (creditsAudio) {
   if (isMutedNow()) {
    try { creditsAudio.pause?.(); } catch {}
   } else if (audioActive && !paused) {
    if (am?.setMediaActive) am.setMediaActive(creditsAudio, true, CREDITS_AUDIO.volume);
    else { creditsAudio.volume = CREDITS_AUDIO.volume; creditsAudio.play?.().catch(() => {}); }
   }
  }
  syncMuteLabel();
 };

 const close = () => {
  if (closed) return;
  closed = true;
  audioActive = false;
  cancelAnimationFrame(rafId);
  clearTimeout(msgTimer);
  document.removeEventListener('visibilitychange', onVisChange);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('resize', measureRoll);
  window.removeEventListener('orientationchange', measureRoll);
  if (unsubMute) { try { unsubMute(); } catch {} }
  if (creditsAudio) {
   try {
    if (am?.setMediaActive) am.setMediaActive(creditsAudio, false, 0);
    creditsAudio.pause?.();
    creditsAudio.removeAttribute('src');
    creditsAudio.load?.();
   } catch {}
   if (unregisterCreditsAudio) { try { unregisterCreditsAudio(); } catch {} unregisterCreditsAudio = null; }
   creditsAudio = null;
  }
  if (typeof window !== 'undefined') window.__julInCredits = false;
  // Restore previous overworld audio ONLY if it was playing before credits opened and we are not muted/in minigame.
  // (Main menu restoration is handled by the caller's onClose callback via menuMusic.resume().)
  if (mainEl && prevMainPlaying && !isMutedNow() && !window.__julInMinigame) {
   if (am?.setMediaActive) am.setMediaActive(mainEl, true, prevMainVol);
   else { mainEl.volume = prevMainVol; mainEl.play?.().catch(() => {}); }
   try { window.__julSfx?.setAmbience?.(true); } catch {}
  }
  root.classList.remove('jc-open');
  setTimeout(() => root.remove(), 320);
  if (activeInstance?.root === root) activeInstance = null;
  onClose();
 };

 root.querySelector('[data-jc-close]')?.addEventListener('click', close);
 root.querySelector('[data-jc-close-end]')?.addEventListener('click', close);
 skipBtn?.addEventListener('click', () => setAct(3));
 muteBtn?.addEventListener('click', onMuteClick);
 document.addEventListener('visibilitychange', onVisChange);
 window.addEventListener('keydown', onKeyDown);
 window.addEventListener('resize', measureRoll);
 window.addEventListener('orientationchange', measureRoll);

 startMusic();
 measureRoll();
 setAct(startAct);
 rafId = requestAnimationFrame(tick);

 activeInstance = { root, close, setAct, get act() { return act; } };
 return activeInstance;
}
