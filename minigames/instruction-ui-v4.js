// Contextual instruction layout (v3.85): preserves desktop presentation exactly
// while delivering crisp 15-18px responsive HTML typography, 44px+ touch targets,
// safe-area spacing, and HTML overlays for canvas-drawn instructions on mobile.
const MOBILE_INST_MAP = new WeakMap(); // canvas ctx -> { el, lastMsg }

export function styleInstructions(root,{accent='#e5c27b',guide='',progress='',controls='',ticket='',dialog='',exit='',mode='',mount='',tone='light'}={}){
 root.classList.add('jul-integrated-v2','jul-mobile-v3');
 root.style.setProperty('--jul-guide-accent',accent);
 const find=s=>s?root.querySelector(s):null;
 for(const [selector,cls] of [[guide,'jul-guide'],[progress,'jul-progress'],[controls,'jul-controls'],[ticket,'jul-ticket'],[dialog,'jul-dialog'],[exit,'jul-exit']]){
  if(selector)root.querySelectorAll(selector).forEach(el=>el.classList.add(cls));
 }
 const info=find(guide);
 if(mode==='footer'&&info){
  const rail=find(mount);if(rail){rail.classList.add('jul-existing-rail',tone==='dark'?'jul-rail-dark':'jul-rail-light');info.classList.add('jul-inline-guide');rail.append(info);}
 }else if(mode==='ticket'&&info){
  const order=find(ticket);if(order){const docket=document.createElement('div');docket.className='jul-order-docket';order.parentElement.insertBefore(docket,order);docket.append(order,info);info.classList.add('jul-ticket-guide');}
 }else if(mode==='checkout'&&info){
  const rail=document.createElement('div');rail.className='jul-checkout-rail';const title=info.querySelector('.status'),sub=info.querySelector('.sub');if(title)rail.append(title);if(sub)rail.append(sub);root.append(rail);root.classList.add('jul-checkout');info.classList.remove('jul-guide');
 }else if(mode==='wash'&&info){
  const rail=find(mount);if(rail){rail.classList.add('jul-wash-rail');info.classList.add('jul-inline-guide');}
 }
 const style=document.createElement('style');style.textContent=`
 .jul-integrated-v2 .jul-controls{font-family:system-ui,sans-serif;font-size:clamp(11px,.95vw,14px)!important;line-height:1.35!important;font-weight:600!important}
 .jul-integrated-v2 .jul-control{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:2px 6px;white-space:nowrap}
 .jul-integrated-v2 kbd{font:700 11px/1.1 system-ui,sans-serif;color:#f8f6e8;background:#2c4144;border:1px solid #ffffff52;border-bottom-width:2px;border-radius:5px;padding:4px 6px;white-space:nowrap}
 .jul-integrated-v2 .jul-exit{border-radius:8px!important;letter-spacing:.01em;font-weight:700!important}
 .jul-integrated-v2 button:focus-visible{outline:2px solid var(--jul-guide-accent)!important;outline-offset:3px}
 /* A task becomes a section of the workbench footer; keep the scene itself clear. */
 .jul-integrated-v2 .jul-existing-rail{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 18px!important}
 .jul-integrated-v2 .jul-inline-guide{position:static!important;inset:auto!important;transform:none!important;max-width:none!important;min-width:0!important;flex:1 1 270px;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:4px 12px!important;font:550 clamp(12px,1vw,15px)/1.35 system-ui!important;text-align:left!important;color:inherit!important;pointer-events:none}
 .jul-integrated-v2 .jul-inline-guide>strong,.jul-integrated-v2 .jul-inline-guide>b{display:block;font:760 clamp(14px,1.3vw,19px)/1.2 system-ui!important;letter-spacing:-.02em;margin:0 0 3px!important;color:inherit!important}
 .jul-integrated-v2 .jul-inline-guide>span,.jul-integrated-v2 .jul-inline-guide>small,.jul-integrated-v2 .jul-inline-guide>.hint{display:block;font:500 clamp(11px,.94vw,14px)/1.35 system-ui!important;margin:0!important;color:inherit!important;opacity:.86}
 .jul-integrated-v2 .jul-rail-light .jul-inline-guide{color:#2c3b35!important;border-left:2px solid #aeb9a8!important}
 .jul-integrated-v2 .jul-rail-dark .jul-inline-guide{color:#fff7e2!important;border-left:2px solid var(--jul-guide-accent)!important}
 .jul-integrated-v2 .permia-footer{flex-direction:row!important;justify-content:space-between!important;gap:6px 12px!important}.jul-integrated-v2 .permia-footer .permia-tools,.jul-integrated-v2 .permia-footer .permia-done{flex:1 1 auto;min-height:0!important}.jul-integrated-v2 .permia-footer .jul-inline-guide{order:-1}
 .jul-integrated-v2 .napoli-footer .jul-inline-guide,.jul-integrated-v2 .hem-footer .jul-inline-guide,.jul-integrated-v2 .gj-footer .jul-inline-guide{order:-1}
 .jul-integrated-v2 .napoli-footer>span,.jul-integrated-v2 .hem-footer>p{max-width:37%;font-size:clamp(11px,.95vw,13px)!important}
 .jul-integrated-v2 .gj-footer .gj-instruction{max-width:220px!important}.jul-integrated-v2 .gj-footer .gj-legend{flex:0 1 auto}
 /* Cooking instructions are printed as the last line of the order docket. */
 .jul-integrated-v2 .jul-order-docket{position:absolute;right:2%;top:3%;width:29%;max-height:94%;overflow:auto;background:#fff5df;color:#392d25;border:1px solid #c8b99a;border-radius:12px;box-shadow:0 5px 16px #0005;padding:0;overscroll-behavior:contain}
 #grillGame .jul-order-docket{width:clamp(195px,29%,430px);background:#fff6e2}
 #grillGame .jul-order-docket>#grillTicket,.jul-integrated-v2 .jul-order-docket>.jul-ticket{position:static!important;inset:auto!important;width:100%!important;max-height:none!important;overflow:visible!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important}
 .jul-integrated-v2 .jul-ticket-guide{position:static!important;inset:auto!important;max-width:none!important;width:auto!important;margin:0 12px 10px!important;padding:10px 0 2px!important;border:0!important;border-top:1px dashed #bba985!important;background:transparent!important;border-radius:0!important;box-shadow:none!important;color:#305443!important;font:650 clamp(12px,1.03vw,15px)/1.38 system-ui!important;text-align:left!important}
 /* The cash-register interaction occupies a single full-width HUD rail. */
 .jul-integrated-v2 .jul-checkout-rail{position:absolute;left:0;right:0;bottom:0;min-height:66px;background:linear-gradient(0deg,#172e35fa,#172e35e8);border-top:1px solid #ffffff38;padding:10px 18px;color:#f8f6ec;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:3px;text-align:center;pointer-events:none}
 .jul-integrated-v2 .jul-checkout-rail .status{font:760 clamp(16px,1.3vw,20px)/1.2 system-ui;color:#fff8e6;letter-spacing:-.015em}
 .jul-integrated-v2 .jul-checkout-rail .sub{font:500 clamp(12px,1vw,15px)/1.25 system-ui!important;color:#d9e7e6!important;margin:0!important}
 .jul-integrated-v2 .jul-checkout-rail .sub:empty{display:none}
 .jul-integrated-v2.jul-checkout:not(.paying) .bottom{display:none!important}.jul-integrated-v2.jul-checkout.paying .bottom{bottom:79px!important}
 .jul-integrated-v2.jul-checkout .bottom>.panel{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}
 .jul-integrated-v2.jul-checkout .finish{z-index:5}
 /* Powerwash controls use the same full-width HUD rail without a message card. */
 #washUI .jul-wash-rail{left:0!important;right:0!important;bottom:0!important;padding:12px 18px;background:linear-gradient(0deg,#142c34f2,#142c3400);align-items:end!important}
 #washUI .jul-wash-rail .jul-inline-guide{justify-self:center;align-self:end;text-align:center!important;color:white!important}
 /* Dialogue is an edge-to-edge cinematic subtitle treatment rather than a modal. */
 .jul-integrated-v2 .jul-dialog{position:absolute!important;left:0!important;right:0!important;bottom:0!important;transform:none!important;width:100%!important;max-width:none!important;border:0!important;border-radius:0!important;background:linear-gradient(0deg,#142c38fc 0%,#142c38ef 65%,#142c3800 100%)!important;color:#fff7e5!important;padding:35px 20px 20px!important;box-shadow:none!important;text-align:center!important}
 .jul-integrated-v2 .jul-dialog h2{color:#fff5dc;font-size:clamp(22px,2.4vw,31px);margin:0 0 7px;letter-spacing:-.03em}
 .jul-integrated-v2 .jul-dialog p{max-width:650px;margin:0 auto 10px;font:500 clamp(13px,1.3vw,16px)/1.45 system-ui;color:#f1eee5}
 .jul-integrated-v2 .jul-dialog .jul-controls{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:0 auto 12px}
 .jul-integrated-v2 .jul-dialog button{display:inline-block;width:min(280px,90%)!important;border:0!important;border-radius:9px!important;min-height:44px;background:#a5323e!important}

 /* HTML instruction overlay for canvas-drawn mini-games (hidden on desktop) */
 .jul-canvas-hud-mobile{display:none}

 /* =========================================================================
    v3.85 MOBILE READABILITY & TOUCH ERGONOMICS (desktop completely untouched)
    ========================================================================= */
 @media(max-width:760px){
  /* Shared readable typography (16-18px primary, 14-15px secondary) */
  .jul-mobile-v3 .jul-existing-rail{gap:6px 10px!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))!important}
  .jul-mobile-v3 .jul-inline-guide{flex-basis:100%;padding:4px 8px!important;text-align:center!important;border:0!important;border-left:0!important}
  .jul-mobile-v3.jul-rail-light .jul-inline-guide,.jul-mobile-v3.jul-rail-dark .jul-inline-guide,.jul-mobile-v3 .jul-rail-light .jul-inline-guide,.jul-mobile-v3 .jul-rail-dark .jul-inline-guide{border:0!important;border-left:0!important}
  .jul-mobile-v3 .jul-inline-guide>strong,.jul-mobile-v3 .jul-inline-guide>b{font-size:16px!important;line-height:1.25!important;margin-bottom:2px!important}
  .jul-mobile-v3 .jul-inline-guide>span,.jul-mobile-v3 .jul-inline-guide>small,.jul-mobile-v3 .jul-inline-guide>.hint{font-size:14px!important;line-height:1.35!important;opacity:.95!important}
  .jul-mobile-v3 .jul-controls{font-size:14px!important;line-height:1.35!important}
  .jul-mobile-v3 .jul-exit{min-height:44px!important;min-width:64px!important;font-size:14px!important;padding:8px 12px!important}
  .jul-mobile-v3 kbd{font-size:12px!important;padding:3px 6px!important}

  /* Checkout (ICA & Ekmans): readable totals, big keypad, comfortable touch targets */
  .jul-mobile-v3.jul-checkout .top{top:max(6px,env(safe-area-inset-top,0px))!important;left:6px!important;right:6px!important;gap:6px!important;flex-wrap:wrap!important}
  .jul-mobile-v3.jul-checkout .top .panel{padding:7px 10px!important;flex:1 1 auto!important;min-width:0!important;background:linear-gradient(145deg,rgba(26,52,56,.88),rgba(20,42,48,.84))!important;backdrop-filter:blur(6px)!important}
  .jul-mobile-v3.jul-checkout .top .panel b{font-size:14px!important}
  .jul-mobile-v3.jul-checkout .top .panel>div{font-size:13px!important;line-height:1.25!important}
  .jul-mobile-v3.jul-checkout .top .progress{font-size:14px!important}
  .jul-mobile-v3.jul-checkout .top .total{font-size:26px!important;line-height:1.1!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px))!important;min-height:66px!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail .status{font-size:17px!important;line-height:1.22!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail .sub{font-size:14px!important;line-height:1.3!important}
  .jul-mobile-v3.jul-checkout.paying .bottom{left:50%!important;right:auto!important;transform:translateX(-50%)!important;bottom:calc(74px + env(safe-area-inset-bottom,0px))!important;width:min(94vw,350px)!important}
  .jul-mobile-v3.jul-checkout .terminal{max-width:100%!important;padding:12px!important}
  .jul-mobile-v3.jul-checkout .terminal .entry{font-size:28px!important;padding:10px!important}
  .jul-mobile-v3.jul-checkout .pad{gap:8px!important}
  .jul-mobile-v3.jul-checkout .pad button{min-height:48px!important;font-size:20px!important}
  .jul-mobile-v3.jul-checkout .cardconfirm{min-height:48px!important;font-size:16px!important}
  .jul-mobile-v3.jul-checkout .cashinfo{font-size:15px!important;font-weight:700!important}
  .jul-mobile-v3.jul-checkout .denoms button{min-height:46px!important;font-size:15px!important}

  /* Grillhuset & Alfta Restaurang & Pizzeria: legible order dockets & ingredient buttons */
  .jul-mobile-v3 .jul-order-docket,#grillGame.jul-mobile-v3 .jul-order-docket{width:min(238px,55vw)!important;max-height:76%!important}
  .jul-mobile-v3 .jul-ticket-guide{margin:0 8px 8px!important;padding:7px 0 2px!important;font-size:13.5px!important;line-height:1.32!important}
  #grillGame.jul-mobile-v3 #grillTicket canvas{width:30px!important;height:20px!important;flex-shrink:0!important}
  #grillGame.jul-mobile-v3 #grillTicket>div{font-size:13px!important;line-height:1.25!important;min-height:28px!important;padding:3px 4px!important;gap:5px!important}
  #grillGame.jul-mobile-v3 #grillTiles .grillTile{min-height:48px!important;padding:4px 2px!important}
  #grillGame.jul-mobile-v3 .grillTile span{font-size:10.5px!important;font-weight:700!important;letter-spacing:-.01em!important}
  #grillGame.jul-mobile-v3 .grillBtn{font-size:14px!important;min-height:44px!important}
  #pizzaGame.jul-mobile-v3 #pzTiles button{min-height:44px!important;font-size:12px!important}
  #pizzaGame.jul-mobile-v3 #pzTicket{font-size:13px!important;line-height:1.3!important}

  /* Hemköp, Permia, Napoli, Bobo & Gnuttarna: legible status cards & footer controls */
  .jul-mobile-v3 .hem-card,.jul-mobile-v3 .hem-guide{max-width:calc(52% - 10px)!important;padding:8px 10px!important}
  .jul-mobile-v3 .hem-card strong,.jul-mobile-v3 .hem-guide strong{font-size:15px!important;line-height:1.2!important}
  .jul-mobile-v3 .hem-card small,.jul-mobile-v3 .hem-guide span{font-size:13px!important;line-height:1.3!important}
  .jul-mobile-v3 .hem-marker{font-size:13px!important;padding:5px 9px!important}
  .jul-mobile-v3 .hem-footer p,.jul-mobile-v3 .napoli-footer>span{max-width:none!important;font-size:13px!important;line-height:1.35!important}
  .jul-mobile-v3 .hem-btn,.jul-mobile-v3 .permia-tools button,.jul-mobile-v3 .napoli-exit,.jul-mobile-v3 .gj-exit{min-height:44px!important;font-size:14px!important;padding:8px 12px!important}
  .jul-mobile-v3 .permia-progress strong,.jul-mobile-v3 .napoli-status strong{font-size:15px!important}
  .jul-mobile-v3 .permia-progress small,.jul-mobile-v3 .napoli-status small{font-size:13px!important}
  .jul-mobile-v3 .permia-tools .orient{font-size:13px!important}
  .jul-mobile-v3 .gj-legend{font-size:12px!important;gap:4px 10px!important}
  .jul-mobile-v3 .gj-footer .gj-instruction{max-width:100%!important;font-size:13px!important}

  /* Dialogs & victory screens */
  .jul-mobile-v3 .jul-dialog{padding:24px 14px calc(16px + env(safe-area-inset-bottom,0px))!important}
  .jul-mobile-v3 .jul-dialog p{font-size:15px!important;line-height:1.45!important}
  .jul-mobile-v3 .jul-dialog button{min-height:48px!important;font-size:16px!important}

  /* Show HTML instruction overlay for canvas-drawn mini-games */
  .jul-canvas-hud-mobile{
   display:flex!important;position:fixed;left:10px;right:10px;bottom:max(72px,calc(env(safe-area-inset-bottom,0px) + 64px));
   z-index:2147483640!important;pointer-events:none;align-items:center;justify-content:center;text-align:center;
   background:rgba(22,42,46,.95);color:#fff8e9;border:1.5px solid rgba(229,194,123,.75);
   border-radius:12px;padding:10px 14px;font:700 15px/1.3 system-ui,-apple-system,sans-serif;
   box-shadow:0 4px 18px rgba(0,0,0,.42);letter-spacing:-.01em;
  }
 }

 @media(max-height:520px) and (orientation:landscape){
  .jul-mobile-v3 .jul-inline-guide>strong,.jul-mobile-v3 .jul-inline-guide>b{font-size:15px!important;line-height:1.2!important}
  .jul-mobile-v3 .jul-inline-guide>span,.jul-mobile-v3 .jul-inline-guide>small,.jul-mobile-v3 .jul-inline-guide>.hint{font-size:13px!important;line-height:1.25!important}
  .jul-mobile-v3.jul-checkout .top{top:max(5px,env(safe-area-inset-top,0px))!important;left:max(8px,env(safe-area-inset-left,0px))!important;right:max(8px,env(safe-area-inset-right,0px))!important;gap:8px!important;flex-wrap:nowrap!important;align-items:flex-start!important}
  .jul-mobile-v3.jul-checkout .top .panel{padding:5px 10px!important;background:linear-gradient(145deg,rgba(26,52,56,.88),rgba(20,42,48,.84))!important;backdrop-filter:blur(6px)!important}
  .jul-mobile-v3.jul-checkout .top .panel b{font-size:13px!important;line-height:1.15!important}
  .jul-mobile-v3.jul-checkout .top .panel>div{font-size:12px!important;line-height:1.15!important}
  .jul-mobile-v3.jul-checkout .top .progress{font-size:12px!important;margin-top:2px!important}
  .jul-mobile-v3.jul-checkout .top .total{font-size:22px!important;line-height:1.05!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail{min-height:54px!important;padding:6px 12px!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail .status{font-size:16px!important}
  .jul-mobile-v3.jul-checkout .jul-checkout-rail .sub{font-size:13px!important}
  .jul-mobile-v3.jul-checkout.paying .bottom{left:auto!important;right:max(10px,env(safe-area-inset-right,0px))!important;transform:none!important;bottom:58px!important;width:min(44vw,290px)!important}
  .jul-mobile-v3.jul-checkout .terminal{padding:8px!important}
  .jul-mobile-v3.jul-checkout .terminal .entry{font-size:22px!important;padding:6px!important}
  .jul-mobile-v3.jul-checkout .pad{gap:5px!important;margin:6px 0!important}
  .jul-mobile-v3.jul-checkout .pad button{min-height:38px!important;font-size:17px!important}
  .jul-mobile-v3.jul-checkout .cardconfirm{min-height:40px!important;font-size:14px!important}
  .jul-mobile-v3 .jul-dialog{padding:18px 14px 10px!important}
  .jul-canvas-hud-mobile{
   display:flex!important;position:fixed;left:max(10px,env(safe-area-inset-left,0px));right:max(10px,env(safe-area-inset-right,0px));
   bottom:max(6px,env(safe-area-inset-bottom,0px));z-index:2147483640!important;pointer-events:none;
   align-items:center;justify-content:center;text-align:center;
   background:rgba(22,42,46,.94);color:#fff8e9;border:1.5px solid rgba(229,194,123,.72);
   border-radius:10px;padding:6px 12px;font:700 14px/1.25 system-ui,-apple-system,sans-serif;
  }
 }
 `;root.append(style);
}

// Canvas instructions are integrated edge-to-edge on desktop AND mirrored into a crisp
// 15-16px HTML bottom bar automatically on mobile (eliminating microscopic 6-8px canvas text).
export function drawInstruction(g,message,{x=500,y=671,w=760,h=38,accent='#e5c27b',bg='#1c3335',fg='#fff8e9',size=17,embedded=false}={}){
 if(!message)return;
 // Mirror text to a lightweight HTML overlay on mobile viewports
 try{
  const cv=g?.canvas;
  if(cv&&typeof document!=='undefined'){
   let rec=MOBILE_INST_MAP.get(g);
   if(!rec){
    const el=document.createElement('div');
    el.className='jul-canvas-hud-mobile';
    el.setAttribute('role','status');
    el.setAttribute('aria-live','polite');
    document.body.appendChild(el);
    if(!document.getElementById('julCanvasHudMobileCss')){
     const st=document.createElement('style');st.id='julCanvasHudMobileCss';
     st.textContent=`.jul-canvas-hud-mobile{display:none}@media(max-width:760px){.jul-canvas-hud-mobile{display:flex!important;position:fixed;left:10px;right:10px;bottom:max(72px,calc(env(safe-area-inset-bottom,0px) + 64px));z-index:2147483640!important;pointer-events:none;align-items:center;justify-content:center;text-align:center;background:rgba(22,42,46,.95);color:#fff8e9;border:1.5px solid rgba(229,194,123,.75);border-radius:12px;padding:10px 14px;font:700 15px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.42)}}@media(max-height:520px) and (orientation:landscape){.jul-canvas-hud-mobile{display:flex!important;position:fixed;left:10px;right:10px;bottom:max(6px,env(safe-area-inset-bottom,0px));z-index:2147483640!important;pointer-events:none;align-items:center;justify-content:center;text-align:center;background:rgba(22,42,46,.94);color:#fff8e9;border:1.5px solid rgba(229,194,123,.72);border-radius:10px;padding:6px 12px;font:700 14px/1.25 system-ui,-apple-system,sans-serif}}`;
     document.head.appendChild(st);
    }
    const timer=setInterval(()=>{if(!cv.isConnected){el.remove();clearInterval(timer);MOBILE_INST_MAP.delete(g);}},600);
    rec={el,lastMsg:'',timer};
    MOBILE_INST_MAP.set(g,rec);
   }
   if(rec.lastMsg!==message){
    rec.lastMsg=message;
    rec.el.textContent=message;
    rec.el.style.borderColor=accent;
   }
   // On mobile viewports, skip drawing the tiny scaled canvas strip when HTML bar is active
   const small=(typeof window!=='undefined')&&(window.innerWidth<=760||(window.innerHeight<=520&&window.innerWidth>window.innerHeight));
   if(small&&!embedded)return;
  }
 }catch{}
 g.save();let width=x*2;
 if(!embedded){let top=y-h/2, bottom=y+Math.max(h/2,29);g.fillStyle=bg;g.fillRect(0,top,width,bottom-top);g.fillStyle=accent;g.globalAlpha=.6;g.fillRect(0,top,width,1);g.globalAlpha=1;}
 g.font='650 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.fillText(message,x,y,Math.min(w,width-24));g.restore();
}
