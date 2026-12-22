/* Juljakten i Alfta — v3.80 Personalized Digital Diploma Builder & Renderer.
   Lazy-loaded on demand; pure browser-native Canvas2D + @media print (A4 landscape).
   Supports multiple siblings, Swedish & international characters, dynamic name scaling,
   preview & spelling correction before saving, stable local reference IDs,
   PNG download, browser print / Save-as-PDF, and isolated TESTDIPLOM preview mode. */

import {
 DIPLOMA_CONFIG,
 DIPLOMA_TEXT,
 generateDiplomaRef,
 generateTelemetrySlotId,
 loadDiplomas,
 saveDiplomas,
 normalizeNameParts,
 sanitizeFilename,
} from './diploma-data-v2.js';

const CSS = `
#julDiplomaModal{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(ellipse at 50% 28%,rgba(20,44,37,.94),rgba(5,10,9,.97));color:#f7f2e6;font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));overflow:auto;touch-action:manipulation}
#julDiplomaModal .jd-card{width:min(960px,100%);max-height:94dvh;overflow:auto;background:linear-gradient(180deg,#15302a 0%,#0d201c 60%,#0a1815 100%);border:1px solid rgba(224,191,116,.58);border-radius:18px;padding:clamp(16px,3vw,28px);box-shadow:0 28px 80px rgba(0,0,0,.72),inset 0 1px 0 rgba(246,225,168,.18);display:flex;flex-direction:column;gap:16px}
#julDiplomaModal .jd-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(224,191,116,.22);padding-bottom:12px}
#julDiplomaModal h2{margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:clamp(22px,4vw,32px);color:#fff7e3;letter-spacing:.6px}
#julDiplomaModal .jd-sub{margin:5px 0 0;font-size:13.5px;line-height:1.48;color:#cdd8d4}
#julDiplomaModal .jd-test-badge{display:inline-block;padding:3px 10px;border-radius:999px;background:#a91f28;color:#fff;font-size:11px;font-weight:700;letter-spacing:.9px;margin-left:8px;vertical-align:middle}
#julDiplomaModal button{appearance:none;cursor:pointer;min-height:42px;padding:9px 18px;border-radius:999px;border:1px solid rgba(224,191,116,.48);background:rgba(24,56,48,.92);color:#f8f2e4;font:600 14px/1.15 system-ui,-apple-system,sans-serif;letter-spacing:.2px;touch-action:manipulation;transition:background .15s,border-color .15s,transform .12s}
#julDiplomaModal button:hover{background:#214e44;border-color:#edd088}
#julDiplomaModal button.jd-primary{background:linear-gradient(180deg,#b8313a,#841b23);border-color:#f0c97e;color:#fff9ec;box-shadow:0 4px 14px rgba(0,0,0,.35)}
#julDiplomaModal button.jd-primary:hover{background:linear-gradient(180deg,#c93b44,#96212a)}
#julDiplomaModal button.jd-ghost{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.22)}
#julDiplomaModal .jd-rows{display:flex;flex-direction:column;gap:10px}
#julDiplomaModal .jd-row{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:center}
#julDiplomaModal input{width:100%;box-sizing:border-box;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid rgba(224,191,116,.40);background:#091512;color:#fff8ea;font:500 15px/1.2 system-ui,-apple-system,sans-serif}
#julDiplomaModal input:focus{outline:2px solid #e6c271;outline-offset:1px}
#julDiplomaModal .jd-actions{display:flex;flex-wrap:wrap;gap:9px;align-items:center}
#julDiplomaModal .jd-err{color:#fca5a5;font-size:13px;font-weight:600;margin:0;min-height:18px}
#julDiplomaModal .jd-note{font-size:12px;line-height:1.45;color:#9eb3ae;margin:0}
#julDiplomaModal .jd-preview-list{display:flex;flex-direction:column;gap:20px}
#julDiplomaModal .jd-item{background:linear-gradient(180deg,#0b1916,#081210);border:1px solid rgba(224,191,116,.38);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:12px;box-shadow:0 14px 36px rgba(0,0,0,.48)}
#julDiplomaModal .jd-item canvas{width:100%;height:auto;display:block;border-radius:8px;background:#f8f0df;box-shadow:0 10px 28px rgba(0,0,0,.45)}
#julDiplomaModal .jd-item-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:2px 4px 0}
#julDiplomaModal .jd-item-name{font-family:Georgia,'Times New Roman',serif;font-weight:700;color:#fff4dc;font-size:17px;letter-spacing:.3px}
#julDiplomaModal .jd-item-ref{font:500 12px/1.2 ui-monospace,monospace;color:#b8c9c4;margin-top:2px}
@media(max-width:560px){
 #julDiplomaModal .jd-row{grid-template-columns:1fr}
 #julDiplomaModal .jd-row button{justify-self:end}
}
@media print{
 @page{size:A4 landscape;margin:0}
 body > *:not(#julDiplomaPrintRoot){display:none!important}
 #julDiplomaPrintRoot{display:block!important;position:static!important;margin:0!important;padding:0!important;width:297mm!important;height:210mm!important;background:#fff!important}
 #julDiplomaPrintRoot img{display:block!important;width:297mm!important;height:210mm!important;object-fit:contain!important;page-break-inside:avoid!important}
}
`;

let bgImgCache = null;
function loadBgImage() {
 if (bgImgCache) return bgImgCache;
 bgImgCache = new Promise((resolve, reject) => {
  const im = new Image();
  im.onload = () => resolve(im);
  im.onerror = () => reject(new Error('Kunde inte ladda diplombakgrund.'));
  im.src = DIPLOMA_CONFIG.backgroundSrc;
 });
 return bgImgCache;
}

function wrapText(ctx, text, maxWidth) {
 const words = text.split(' ');
 const lines = [];
 let cur = '';
 for (const w of words) {
  const test = cur ? `${cur} ${w}` : w;
  if (ctx.measureText(test).width > maxWidth && cur) {
   lines.push(cur);
   cur = w;
  } else {
   cur = test;
  }
 }
 if (cur) lines.push(cur);
 return lines;
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
 ctx.beginPath();
 for (let i = 0; i < spikes * 2; i++) {
  const r = i % 2 === 0 ? outerR : innerR;
  const a = -Math.PI / 2 + (i * Math.PI) / spikes;
  const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
  if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
 }
 ctx.closePath();
}

function drawCornerOrnament(ctx, x, y, sx, sy) {
 ctx.save();
 ctx.translate(x, y);
 ctx.scale(sx, sy);
 // Subtle antique-gold filigree bracket & Nordic 8-point star
 ctx.strokeStyle = 'rgba(196, 152, 64, 0.92)';
 ctx.lineWidth = 4;
 ctx.beginPath();
 ctx.moveTo(0, 86); ctx.lineTo(0, 18); ctx.quadraticCurveTo(0, 0, 18, 0); ctx.lineTo(86, 0);
 ctx.stroke();
 ctx.lineWidth = 2;
 ctx.strokeStyle = 'rgba(22, 58, 48, 0.55)';
 ctx.beginPath();
 ctx.moveTo(14, 70); ctx.lineTo(14, 24); ctx.quadraticCurveTo(14, 14, 24, 14); ctx.lineTo(70, 14);
 ctx.stroke();
 ctx.fillStyle = '#d3a84f';
 drawStar(ctx, 26, 26, 4, 13, 4.5);
 ctx.fill();
 ctx.fillStyle = '#184237';
 ctx.beginPath(); ctx.arc(26, 26, 2.8, 0, Math.PI * 2); ctx.fill();
 ctx.restore();
}

function drawAchievementSeal(ctx, cx, cy) {
 ctx.save();
 // Subtle ribbon tails behind medallion
 ctx.fillStyle = '#14382f';
 ctx.strokeStyle = '#d4aa50';
 ctx.lineWidth = 3;
 for (const dir of [-1, 1]) {
  ctx.beginPath();
  ctx.moveTo(cx + dir * 24, cy + 56);
  ctx.lineTo(cx + dir * 92, cy + 128);
  ctx.lineTo(cx + dir * 64, cy + 122);
  ctx.lineTo(cx + dir * 50, cy + 148);
  ctx.lineTo(cx + dir * 6, cy + 72);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
 }

 // Scalloped antique-gold outer burst
 const teeth = 36, outerR = 122, innerR = 111;
 const goldGrad = ctx.createRadialGradient(cx - 32, cy - 38, 12, cx, cy, outerR);
 goldGrad.addColorStop(0, '#fae4a2');
 goldGrad.addColorStop(0.45, '#d7aa4d');
 goldGrad.addColorStop(0.85, '#aa7d28');
 goldGrad.addColorStop(1, '#7a5514');
 ctx.save();
 ctx.shadowColor = 'rgba(0,0,0,0.34)';
 ctx.shadowBlur = 22;
 ctx.shadowOffsetY = 8;
 ctx.beginPath();
 for (let i = 0; i < teeth * 2; i++) {
  const r = i % 2 === 0 ? outerR : innerR;
  const a = (i * Math.PI) / teeth;
  const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
  if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
 }
 ctx.closePath();
 ctx.fillStyle = goldGrad;
 ctx.fill();
 ctx.restore();

 // Deep forest-green enamel center
 const greenGrad = ctx.createRadialGradient(cx - 24, cy - 28, 10, cx, cy, 98);
 greenGrad.addColorStop(0, '#22594a');
 greenGrad.addColorStop(0.65, '#153b31');
 greenGrad.addColorStop(1, '#0d2620');
 ctx.beginPath();
 ctx.arc(cx, cy, 95, 0, Math.PI * 2);
 ctx.fillStyle = greenGrad;
 ctx.fill();
 ctx.lineWidth = 3.5;
 ctx.strokeStyle = '#f2d486';
 ctx.stroke();

 // Fine inner beaded ring
 ctx.save();
 ctx.setLineDash([4, 9]);
 ctx.lineWidth = 2.2;
 ctx.strokeStyle = 'rgba(244, 214, 138, 0.72)';
 ctx.beginPath(); ctx.arc(cx, cy, 84, 0, Math.PI * 2); ctx.stroke();
 ctx.restore();

 // Top Nordic star + crisp achievement typography
 ctx.fillStyle = '#f6d884';
 drawStar(ctx, cx, cy - 52, 5, 16, 6.5);
 ctx.fill();
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillStyle = '#fff6de';
 ctx.font = 'bold 42px Georgia, "Times New Roman", serif';
 ctx.fillText('16 av 16', cx, cy - 4);
 ctx.font = 'bold 25px system-ui, -apple-system, sans-serif';
 ctx.fillStyle = '#f0cf7b';
 ctx.fillText('UPPDRAG', cx, cy + 30);
 ctx.fillText('SLUTFÖRDA', cx, cy + 56);
 ctx.restore();
}

export async function renderDiplomaToCanvas(diploma, { testMode = false } = {}) {
 const W = DIPLOMA_CONFIG.width, H = DIPLOMA_CONFIG.height;
 const cv = document.createElement('canvas');
 cv.width = W; cv.height = H;
 const ctx = cv.getContext('2d');

 // 1) Deep Nordic forest-green outer mat
 ctx.fillStyle = '#14332b';
 ctx.fillRect(0, 0, W, H);

 // Clip inner parchment card
 const padX = 46, padY = 46, cardW = W - padX * 2, cardH = H - padY * 2;
 ctx.save();
 ctx.beginPath();
 ctx.roundRect(padX, padY, cardW, cardH, 20);
 ctx.clip();

 // 2) Warm antique ivory parchment base
 const paperGrad = ctx.createLinearGradient(0, padY, 0, H - padY);
 paperGrad.addColorStop(0, '#fffdf7');
 paperGrad.addColorStop(0.45, '#f9f1e1');
 paperGrad.addColorStop(1, '#efe1c5');
 ctx.fillStyle = paperGrad;
 ctx.fillRect(padX, padY, cardW, cardH);

 // 3) Authentic Alfta sunrise vista anchored along the lower portion (aspect ratio preserved!)
 const bg = await loadBgImage();
 const drawW = cardW;
 const drawH = drawW * (bg.naturalHeight / bg.naturalWidth);
 // Position lower so recognizable Alfta buildings & Nabban slope sit cleanly below the text!
 const imgY = H - padY - drawH * 0.78;
 ctx.drawImage(bg, padX, imgY, drawW, drawH);

 // Seamless vertical mist feather blending sunrise sky upward into warm ivory parchment (zero hard edge!)
 const mist = ctx.createLinearGradient(0, imgY - 40, 0, imgY + drawH * 0.62);
 mist.addColorStop(0.0, 'rgba(249, 241, 225, 1.0)');
 mist.addColorStop(0.28, 'rgba(249, 241, 225, 0.96)');
 mist.addColorStop(0.52, 'rgba(249, 241, 225, 0.72)');
 mist.addColorStop(0.76, 'rgba(249, 241, 225, 0.24)');
 mist.addColorStop(1.0, 'rgba(249, 241, 225, 0.0)');
 ctx.fillStyle = mist;
 ctx.fillRect(padX, imgY - 40, drawW, drawH * 0.66 + 40);

 // Soft warm bottom scrim so footer closing text & discreet reference ID read effortlessly
 const botScrim = ctx.createLinearGradient(0, H - 300, 0, H - padY);
 botScrim.addColorStop(0.0, 'rgba(18, 36, 31, 0.0)');
 botScrim.addColorStop(0.58, 'rgba(16, 32, 27, 0.44)');
 botScrim.addColorStop(1.0, 'rgba(12, 25, 21, 0.76)');
 ctx.fillStyle = botScrim;
 ctx.fillRect(padX, H - 300, drawW, 300 - padY);

 // Subtle parchment edge vignette
 const vig = ctx.createRadialGradient(W / 2, H * 0.36, 360, W / 2, H / 2, W * 0.66);
 vig.addColorStop(0, 'rgba(255,255,255,0)');
 vig.addColorStop(1, 'rgba(92,70,38,0.12)');
 ctx.fillStyle = vig;
 ctx.fillRect(padX, padY, cardW, cardH);
 ctx.restore();

 // 4) Forest-green & antique-gold ornamental double border + corner filigree
 const goldBorder = ctx.createLinearGradient(padX, padY, W - padX, H - padY);
 goldBorder.addColorStop(0, '#b5872e');
 goldBorder.addColorStop(0.5, '#ebd082');
 goldBorder.addColorStop(1, '#9d7121');
 ctx.strokeStyle = goldBorder;
 ctx.lineWidth = 8;
 ctx.beginPath(); ctx.roundRect(78, 78, W - 156, H - 156, 14); ctx.stroke();

 ctx.strokeStyle = 'rgba(22, 58, 48, 0.46)';
 ctx.lineWidth = 2.5;
 ctx.beginPath(); ctx.roundRect(102, 102, W - 204, H - 204, 8); ctx.stroke();

 drawCornerOrnament(ctx, 118, 118, 1, 1);
 drawCornerOrnament(ctx, W - 118, 118, -1, 1);
 drawCornerOrnament(ctx, 118, H - 118, 1, -1);
 drawCornerOrnament(ctx, W - 118, H - 118, -1, -1);

 // 5) Balanced heirloom serif typography
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';

 // Subtle top eyebrow: ✦ JULEN 2026 ✦
 ctx.fillStyle = '#9c7224';
 ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
 ctx.fillText(`✦   ${DIPLOMA_TEXT.yearLabel.toUpperCase()}   ✦`, W / 2, 196);

 // Main title: JULHJÄLTEDIPLOM
 ctx.save();
 ctx.shadowColor = 'rgba(186, 142, 52, 0.24)';
 ctx.shadowBlur = 12;
 ctx.shadowOffsetY = 3;
 ctx.fillStyle = '#14382f';
 ctx.font = 'bold 124px Georgia, "Times New Roman", serif';
 ctx.fillText(DIPLOMA_TEXT.heading, W / 2, 304);
 ctx.restore();

 // Tapered antique-gold rule with central diamond
 const dg = ctx.createLinearGradient(W / 2 - 440, 0, W / 2 + 440, 0);
 dg.addColorStop(0, 'rgba(186,138,48,0)');
 dg.addColorStop(0.5, 'rgba(186,138,48,0.95)');
 dg.addColorStop(1, 'rgba(186,138,48,0)');
 ctx.strokeStyle = dg;
 ctx.lineWidth = 4;
 ctx.beginPath(); ctx.moveTo(W / 2 - 440, 386); ctx.lineTo(W / 2 + 440, 386); ctx.stroke();
 ctx.fillStyle = '#c89b42';
 drawStar(ctx, W / 2, 386, 4, 13, 5); ctx.fill();

 // Awarded-to label
 ctx.fillStyle = '#475752';
 ctx.font = 'italic 48px Georgia, "Times New Roman", serif';
 ctx.fillText(DIPLOMA_TEXT.awardedTo, W / 2, 470);

 // Child's personalized name — strongest visual focal point!
 const fullName = diploma.fullName || 'Julhjälte';
 let nameSize = 148;
 const maxNameWidth = W - 400;
 ctx.save();
 ctx.shadowColor = 'rgba(92, 22, 28, 0.14)';
 ctx.shadowBlur = 8;
 ctx.shadowOffsetY = 3;
 ctx.fillStyle = '#8b1c26';
 while (nameSize > 48) {
  ctx.font = `bold italic ${nameSize}px Georgia, "Times New Roman", serif`;
  if (ctx.measureText(fullName).width <= maxNameWidth) break;
  nameSize -= 4;
 }
 ctx.fillText(fullName, W / 2, 620, maxNameWidth);
 ctx.restore();

 // Fine gold name rule
 ctx.strokeStyle = 'rgba(186,138,48,0.65)';
 ctx.lineWidth = 3;
 ctx.beginPath(); ctx.moveTo(W / 2 - 490, 704); ctx.lineTo(W / 2 + 490, 704); ctx.stroke();

 // Approved achievement body (cleanly wrapped over bright parchment)
 ctx.fillStyle = '#20332e';
 ctx.font = '44px Georgia, "Times New Roman", serif';
 const bodyLines = wrapText(ctx, DIPLOMA_TEXT.body, W - 580);
 bodyLines.forEach((line, idx) => {
  ctx.fillText(line, W / 2, 782 + idx * 62);
 });

 // 6) Ornate Gold & Forest-Green Christmas Achievement Seal floating gracefully at the mist seam
 drawAchievementSeal(ctx, W / 2, 1020);

 // 7) Footer closing lines over gentle dark dusk scrim on lower Alfta sunrise vista
 ctx.save();
 ctx.shadowColor = 'rgba(0,0,0,0.65)';
 ctx.shadowBlur = 14;
 ctx.shadowOffsetY = 2;
 ctx.fillStyle = '#fff5dc';
 ctx.font = 'italic 54px Georgia, "Times New Roman", serif';
 ctx.fillText(DIPLOMA_TEXT.closing, W / 2, 1510);
 ctx.fillStyle = '#f2d385';
 ctx.font = 'bold 46px Georgia, "Times New Roman", serif';
 ctx.fillText(DIPLOMA_TEXT.brand, W / 2, 1578);
 ctx.restore();

 // Discreet but legible local reference identifier (not a prize redemption code)
 ctx.save();
 ctx.shadowColor = 'rgba(0,0,0,0.75)';
 ctx.shadowBlur = 8;
 ctx.fillStyle = 'rgba(245, 238, 222, 0.88)';
 ctx.font = '24px ui-monospace, SFMono-Regular, monospace';
 ctx.textAlign = 'left';
 ctx.fillText(`Lokal referens: ${diploma.ref}`, 152, 1624);
 ctx.textAlign = 'right';
 ctx.font = '23px system-ui, -apple-system, sans-serif';
 ctx.fillText(DIPLOMA_TEXT.yearLabel, W - 152, 1624);
 ctx.restore();

 // Developer preview watermark ONLY in developer mode
 if (testMode) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.34);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(185, 28, 28, 0.24)';
  ctx.font = 'bold 218px system-ui, -apple-system, sans-serif';
  ctx.fillText('TESTDIPLOM', 0, 0);
  ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(185, 28, 28, 0.48)';
  ctx.fillText('Förhandsvisning i utvecklarläge – sparas ej', 0, 140);
  ctx.restore();
 }

 return cv;
}

function downloadCanvasPng(canvas, diploma, testMode) {
 const url = canvas.toDataURL('image/png');
 const a = document.createElement('a');
 a.href = url;
 const prefix = testMode ? 'TESTDIPLOM-' : 'Julhjaltediplom-';
 a.download = `${prefix}${sanitizeFilename(diploma.fullName)}.png`;
 document.body.append(a);
 a.click();
 a.remove();
}

function printCanvas(canvas) {
 let holder = document.getElementById('julDiplomaPrintRoot');
 if (holder) holder.remove();
 holder = document.createElement('div');
 holder.id = 'julDiplomaPrintRoot';
 holder.style.display = 'none';
 const im = document.createElement('img');
 im.src = canvas.toDataURL('image/png');
 holder.append(im);
 document.body.append(holder);
 const cleanup = () => { holder.remove(); window.removeEventListener('afterprint', cleanup); };
 window.addEventListener('afterprint', cleanup);
 im.onload = () => { window.print(); setTimeout(cleanup, 1500); };
}

let activeModal = null;

export function openDiplomaModal({
 unlocked = false,
 testMode = false,
 storage = globalThis.localStorage,
 onClose = () => {},
} = {}) {
 if (typeof document === 'undefined') return null;
 if (!unlocked && !testMode) return null;
 if (activeModal) activeModal.remove();

 const existing = testMode ? [] : loadDiplomas(storage);
 // Draft rows keep stable ref IDs when editing existing diplomas.
 let rows = existing.length
  ? existing.map(d => ({ ...d, telemetrySlotId: d.telemetrySlotId || generateTelemetrySlotId() }))
  : [{ firstName: '', lastName: '', ref: null, telemetrySlotId: null, createdAt: null }];
 let mode = existing.length && !testMode ? 'preview' : 'form';
 let renderedEntries = [];

 const root = document.createElement('div');
 root.id = 'julDiplomaModal';
 root.setAttribute('role', 'dialog');
 root.setAttribute('aria-modal', 'true');
 root.setAttribute('aria-label', testMode ? 'Testdiplom – Förhandsvisning' : 'Hämta ditt julhjältediplom');
 document.body.append(root);
 activeModal = root;
 document.body.dataset.diplomaOpen = '1';
 window.dispatchEvent(new CustomEvent('juljakten:diploma-state', { detail: { open: true } }));

 // Isolate all keyboard/pointer/touch/wheel events inside the diploma modal so
 // underlying overworld controls (WASD, E, I, dev zoom, joystick) never trigger,
 // while preserving native text input (å, ä, ö, capitals, spaces, Backspace, clipboard).
 const stopBubble = (e) => { e.stopPropagation(); };
 const onModalKey = (e) => {
  if (e.key === 'Escape') {
   e.preventDefault();
   e.stopPropagation();
   e.stopImmediatePropagation?.();
   close();
   return;
  }
  e.stopPropagation();
 };
 const onWindowKeyCapture = (e) => {
  if (e.key === 'Escape') {
   e.preventDefault();
   e.stopPropagation();
   e.stopImmediatePropagation?.();
   close();
   return;
  }
  // If focus is outside the modal while open, block gameplay keys from firing.
  if (!root.contains(e.target)) {
   e.preventDefault();
   e.stopPropagation();
   e.stopImmediatePropagation?.();
  }
 };
 root.addEventListener('keydown', onModalKey);
 root.addEventListener('keyup', stopBubble);
 root.addEventListener('keypress', stopBubble);
 root.addEventListener('pointerdown', stopBubble);
 root.addEventListener('pointermove', stopBubble);
 root.addEventListener('pointerup', stopBubble);
 root.addEventListener('touchstart', stopBubble, { passive: true });
 root.addEventListener('touchmove', stopBubble, { passive: true });
 root.addEventListener('wheel', stopBubble, { passive: true });
 window.addEventListener('keydown', onWindowKeyCapture, true);
 window.addEventListener('keyup', onWindowKeyCapture, true);

 const close = () => {
  window.removeEventListener('keydown', onWindowKeyCapture, true);
  window.removeEventListener('keyup', onWindowKeyCapture, true);
  root.remove();
  if (activeModal === root) activeModal = null;
  delete document.body.dataset.diplomaOpen;
  window.dispatchEvent(new CustomEvent('juljakten:diploma-state', { detail: { open: false } }));
  onClose();
 };

 const renderForm = (errMsg = '') => {
  mode = 'form';
  const rowsHtml = rows.map((r, i) => `
   <div class="jd-row" data-idx="${i}">
    <input type="text" data-field="firstName" placeholder="Förnamn" maxlength="40" value="${escapeAttr(r.firstName)}" autocomplete="given-name" aria-label="Förnamn barn ${i + 1}">
    <input type="text" data-field="lastName" placeholder="Efternamn" maxlength="48" value="${escapeAttr(r.lastName)}" autocomplete="family-name" aria-label="Efternamn barn ${i + 1}">
    ${rows.length > 1 ? `<button type="button" class="jd-ghost" data-remove="${i}" aria-label="Ta bort rad ${i + 1}">Ta bort</button>` : '<span></span>'}
   </div>
  `).join('');

  root.innerHTML = `<style>${CSS}</style>
   <section class="jd-card">
    <div class="jd-head">
     <div>
      <h2>${testMode ? 'Förhandsvisa diplom' : 'Hämta ditt julhjältediplom'}${testMode ? '<span class="jd-test-badge">TESTDIPLOM</span>' : ''}</h2>
      <p class="jd-sub">Skriv in namn på barnet (och eventuella syskon som spelade tillsammans) för att skapa personliga diplom i liggande A4-format.</p>
     </div>
     <button type="button" class="jd-ghost" data-close>Stäng</button>
    </div>
    <div class="jd-rows">${rowsHtml}</div>
    <p class="jd-err">${errMsg}</p>
    <div class="jd-actions">
     <button type="button" data-add>+ Lägg till syskon</button>
     <button type="button" class="jd-primary" data-preview>Förhandsgranska</button>
    </div>
    <p class="jd-note">Namn och diplom sparas bara lokalt i din webbläsare och skickas aldrig vidare. Referensnumret är en lokal identifikator och inte en kod för prisinlösen.${DIPLOMA_CONFIG.isPlaceholder ? ' Bakgrunden är en tillfällig platshållare.' : ''}</p>
   </section>`;

  root.querySelector('[data-close]')?.addEventListener('click', close);
  root.querySelectorAll('input').forEach(inp => {
   inp.addEventListener('input', () => {
    const idx = Number(inp.closest('.jd-row').dataset.idx);
    rows[idx][inp.dataset.field] = inp.value;
   });
  });
  root.querySelectorAll('[data-remove]').forEach(btn => {
   btn.addEventListener('click', () => {
    rows.splice(Number(btn.dataset.remove), 1);
    renderForm();
   });
  });
  root.querySelector('[data-add]')?.addEventListener('click', () => {
   if (rows.length >= 12) return;
   rows.push({ firstName: '', lastName: rows[0]?.lastName || '', ref: null, telemetrySlotId: null, createdAt: null });
   renderForm();
  });
  root.querySelector('[data-preview]')?.addEventListener('click', () => {
   const valid = [];
   for (const r of rows) {
    const n = normalizeNameParts(r.firstName, r.lastName);
    if (!n.fullName) continue;
    valid.push({
     ...r,
     ...n,
     ref: r.ref || generateDiplomaRef(),
     telemetrySlotId: r.telemetrySlotId || generateTelemetrySlotId(),
     createdAt: r.createdAt || new Date().toISOString(),
    });
   }
   if (!valid.length) {
    renderForm('Fyll i minst ett förnamn för att skapa ett diplom.');
    return;
   }
   rows = valid;
   renderPreview({ canSave: !testMode, saved: false });
  });
 };

 const renderPreview = async ({ canSave = true, saved = true } = {}) => {
  mode = 'preview';
  root.innerHTML = `<style>${CSS}</style>
   <section class="jd-card">
    <div class="jd-head">
     <div>
      <h2>${saved && !testMode ? 'Dina sparade julhjältediplom' : 'Förhandsgranska diplom'}${testMode ? '<span class="jd-test-badge">TESTDIPLOM</span>' : ''}</h2>
      <p class="jd-sub">${saved && !testMode ? 'Kontrollera stavningen eller ladda ner och skriv ut varje diplom individuellt.' : 'Kontrollera att namnen är rättstavade innan du sparar.'}</p>
     </div>
     <button type="button" class="jd-ghost" data-close>Stäng</button>
    </div>
    <div class="jd-preview-list" data-list><p class="jd-sub">Skapar högupplösta diplom…</p></div>
    <div class="jd-actions">
     <button type="button" data-edit>Ändra stavning / namn</button>
     ${canSave && !saved ? `<button type="button" class="jd-primary" data-save>Spara diplom</button>` : ''}
    </div>
    <p class="jd-note">Lokal referens lagras endast på denna enhet (ej en säker prisinlösenkod).${DIPLOMA_CONFIG.isPlaceholder ? ' Bakgrund: lokal platshållare.' : ''}</p>
   </section>`;

  root.querySelector('[data-close]')?.addEventListener('click', close);
  root.querySelector('[data-edit]')?.addEventListener('click', () => renderForm());
  root.querySelector('[data-save]')?.addEventListener('click', () => {
   if (!testMode) {
    saveDiplomas(rows, storage);
    try {
     window.dispatchEvent(new CustomEvent('juljakten:diploma-saved', {
      detail: { slotIds: rows.map(r => r.telemetrySlotId).filter(Boolean) },
     }));
    } catch {}
   }
   renderPreview({ canSave: false, saved: true });
  });

  const listEl = root.querySelector('[data-list]');
  listEl.innerHTML = '';
  renderedEntries = [];
  for (const d of rows) {
   const card = document.createElement('article');
   card.className = 'jd-item';
   const cv = await renderDiplomaToCanvas(d, { testMode });
   const bar = document.createElement('div');
   bar.className = 'jd-item-bar';
   const meta = document.createElement('div');
   meta.innerHTML = `<div class="jd-item-name">${escapeHtml(d.fullName)}</div><div class="jd-item-ref">Ref: ${escapeHtml(d.ref)}</div>`;
   const btns = document.createElement('div');
   btns.className = 'jd-actions';
   const dlBtn = document.createElement('button');
   dlBtn.type = 'button'; dlBtn.className = 'jd-primary'; dlBtn.textContent = 'Ladda ner diplom';
   dlBtn.addEventListener('click', () => downloadCanvasPng(cv, d, testMode));
   const prBtn = document.createElement('button');
   prBtn.type = 'button'; prBtn.textContent = 'Skriv ut diplom';
   prBtn.addEventListener('click', () => printCanvas(cv));
   btns.append(dlBtn, prBtn);
   bar.append(meta, btns);
   card.append(cv, bar);
   listEl.append(card);
   renderedEntries.push({ diploma: d, canvas: cv });
  }
 };

 if (mode === 'preview') renderPreview({ canSave: false, saved: true });
 else renderForm();

 return {
  root, close,
  get mode() { return mode; },
  get entries() { return renderedEntries; },
 };
}

function escapeHtml(s) {
 return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escapeAttr(s) {
 return escapeHtml(s);
}
