// Juljakten instruction design system. Scoped to the active minigame only.
export function styleInstructions(root,{accent='#e5c27b',guide='',progress='',controls='',ticket='',dialog='',exit=''}={}){
 root.classList.add('jul-instructions-v1');root.style.setProperty('--jul-guide-accent',accent);
 for(const [selector,cls] of [[guide,'jul-guide'],[progress,'jul-progress'],[controls,'jul-controls'],[ticket,'jul-ticket'],[dialog,'jul-dialog'],[exit,'jul-exit']]){
  if(selector)root.querySelectorAll(selector).forEach(el=>el.classList.add(cls));
 }
 const style=document.createElement('style');style.textContent=`
 .jul-instructions-v1 .jul-guide{box-sizing:border-box;background:linear-gradient(110deg,#172d31f7,#213b3af7)!important;color:#f9f8ef!important;border:1px solid #ffffff36!important;border-left:3px solid var(--jul-guide-accent)!important;border-radius:12px!important;padding:clamp(8px,1vw,14px) clamp(10px,1.3vw,18px)!important;box-shadow:0 6px 20px #0e22243b!important;font-family:system-ui,sans-serif!important;font-size:clamp(12px,1.04vw,15px)!important;line-height:1.42!important;font-weight:600;overflow-wrap:break-word}
 .jul-instructions-v1 .jul-guide>strong,.jul-instructions-v1 .jul-guide>b,.jul-instructions-v1 .jul-guide .status{display:block;color:#fffbef!important;font-size:clamp(14px,1.24vw,18px)!important;font-weight:750!important;line-height:1.22!important;margin:0 0 5px!important;letter-spacing:-.02em}
 .jul-instructions-v1 .jul-guide>span:not(.jul-control),.jul-instructions-v1 .jul-guide>small,.jul-instructions-v1 .jul-guide>.sub,.jul-instructions-v1 .jul-guide>.hint{display:block;color:#d7e4df!important;font-size:clamp(11px,.94vw,14px)!important;line-height:1.4!important;margin:0!important;font-weight:500!important}
 .jul-instructions-v1 .jul-guide b:only-child,.jul-instructions-v1 .jul-guide strong:only-child{margin-bottom:0!important}
 .jul-instructions-v1 .jul-progress{border-radius:12px!important;box-shadow:0 4px 14px #0002!important;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
 .jul-instructions-v1 .jul-ticket{border-radius:13px!important;border:1px solid #bcae8c99!important;box-shadow:0 9px 24px #291b1536!important;line-height:1.35}
 .jul-instructions-v1 .jul-controls{font-family:system-ui,sans-serif;font-size:clamp(11px,.95vw,14px)!important;line-height:1.45!important;font-weight:600!important;letter-spacing:.005em;overflow-wrap:break-word}
 .jul-instructions-v1 .jul-control{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:2px 6px;white-space:nowrap}
 .jul-instructions-v1 kbd{font:700 11px/1.1 system-ui,sans-serif;color:#f8f6e8;background:#2c4144;border:1px solid #ffffff52;border-bottom-width:2px;border-radius:5px;padding:4px 6px;white-space:nowrap}
 .jul-instructions-v1 .jul-dialog{border:1px solid #e6d5b6!important;border-radius:20px!important;padding:clamp(15px,2vw,26px)!important;box-shadow:0 14px 40px #142b3744!important;line-height:1.5}
 .jul-instructions-v1 .jul-dialog h2{font-size:clamp(21px,2.1vw,28px);margin:0 0 8px;letter-spacing:-.035em;color:#253f3d}
 .jul-instructions-v1 .jul-dialog p{font-size:clamp(13px,1.3vw,16px);margin:0 0 14px;line-height:1.5}
 .jul-instructions-v1 .jul-dialog .jul-controls{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:0 0 16px}
 .jul-instructions-v1 .jul-dialog button{border-radius:10px!important;border:0!important;min-height:44px}
 .jul-instructions-v1 .jul-exit{border-radius:10px!important;letter-spacing:.01em;font-weight:700!important}
 .jul-instructions-v1 button:focus-visible{outline:2px solid var(--jul-guide-accent)!important;outline-offset:3px}
 @media(max-width:650px){.jul-instructions-v1 .jul-guide{padding:7px 9px!important;border-radius:9px!important}.jul-instructions-v1 .jul-guide>strong,.jul-instructions-v1 .jul-guide>b,.jul-instructions-v1 .jul-guide .status{font-size:13px!important;margin-bottom:3px!important}.jul-instructions-v1 .jul-guide>span:not(.jul-control),.jul-instructions-v1 .jul-guide>small,.jul-instructions-v1 .jul-guide>.sub,.jul-instructions-v1 .jul-guide>.hint{font-size:11px!important}.jul-instructions-v1 .jul-control{gap:3px;padding:2px 3px}.jul-instructions-v1 kbd{font-size:10px;padding:3px 4px}}
 @media(max-height:520px) and (orientation:landscape){.jul-instructions-v1 .jul-guide{padding:6px 9px!important;font-size:12px!important}.jul-instructions-v1 .jul-guide>strong,.jul-instructions-v1 .jul-guide>b{font-size:13px!important}.jul-instructions-v1 .jul-guide>small,.jul-instructions-v1 .jul-guide>span:not(.jul-control){font-size:11px!important}.jul-instructions-v1 .jul-dialog{padding:13px!important}}
 `;root.append(style);
}
// Canvas games share the same high-contrast, compact instruction strip.
// Coordinates stay in the game's original logical resolution; no hit areas move.
export function drawInstruction(g,message,{x=500,y=671,w=760,h=38,accent='#e5c27b',bg='#1c3335',fg='#fff8e9',size=17}={}){
 if(!message)return;g.save();let r=Math.min(10,h/3);g.font='650 '+size+'px system-ui';let width=Math.min(w,Math.max(190,g.measureText(message).width+65));
 const left=x-width/2,top=y-h/2;
 g.beginPath();g.roundRect(left,top,width,h,r);g.fillStyle=bg;g.fill();g.strokeStyle='#ffffff38';g.lineWidth=1;g.stroke();
 g.beginPath();g.roundRect(left+7,top+6,3,h-12,1.5);g.fillStyle=accent;g.fill();
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;g.fillText(message,x+3,y,width-30);g.restore();
}
