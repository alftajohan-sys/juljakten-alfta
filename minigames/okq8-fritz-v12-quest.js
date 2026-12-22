import {attachActivityMobileUI} from './activity-mobile-ui-v1.js';
import {floatingStick,instantPress,isTouch} from './input-comfort-v2.js';
import {attachOrientation,gamePoint} from './mobile-orientation-v2.js';
import {styleInstructions,drawInstruction} from './instruction-ui-v3.js';
// Original pixel-art stealth comedy for Juljakten i Alfta.
export const TARGET_HITS=5;
export const OBSTACLES=[
{x:25,y:62,w:174,h:50,type:'counter'},
{x:216,y:50,w:173,h:38,type:'cooler'},
{x:398,y:50,w:217,h:38,type:'wallrack'},
{x:142,y:131,w:62,h:117,type:'shelf',label:'GODIS'},
{x:287,y:131,w:62,h:117,type:'shelf',label:'SNACKS'},
{x:432,y:131,w:62,h:117,type:'shelf',label:'BILTILLBEHÖR'},
{x:24,y:216,w:74,h:70,type:'fruit'},
{x:557,y:131,w:56,h:117,type:'cooler'},
{x:515,y:294,w:83,h:29,type:'display'}
];
const CLAMP=(x,a,b)=>Math.max(a,Math.min(b,x));
export function blocked(x,y,r=7){return x<19+r||x>621-r||y<46+r||y>334-r||OBSTACLES.some(o=>x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h)}
// Segment/rectangle clipping: shelves block both vision and thrown fruit.
export function clearLine(x,y,u,v){for(const o of OBSTACLES){let a=0,b=1,dx=u-x,dy=v-y;for(const [p,q] of [[-dx,x-o.x],[dx,o.x+o.w-x],[-dy,y-o.y],[dy,o.y+o.h-y]]){if(p===0){if(q<0){a=2;break}}else{let t=q/p;if(p<0)a=Math.max(a,t);else b=Math.min(b,t)}}if(a<=b&&a<=1&&b>=0)return false}return true}
export function sees(n,p,range=105,halfAngle=.82){let dx=p.x-n.x,dy=p.y-n.y,d=Math.hypot(dx,dy);return d<range&&d>0&&(dx*Math.cos(n.dir)+dy*Math.sin(n.dir))/d>Math.cos(halfAngle)&&clearLine(n.x,n.y,p.x,p.y)}
export function createScore(){let hits=0,caught=0;return {get hits(){return hits},get caught(){return caught},get done(){return hits===TARGET_HITS},hit(){if(hits<TARGET_HITS){hits++;return true}return false},catch(){caught++}}}
const targetRoute=[[241,112],[241,281],[374,281],[374,108],[518,108],[518,276],[374,276],[241,276],[112,276],[112,124],[241,124]];
const guardRoute=[[406,107],[271,107],[271,122],[112,122],[112,195],[112,302],[389,302],[518,276],[518,107]];
const FRUIT=['apple','orange','pear'];
export const THROW_SPEED=260,THROW_RANGE=165;
export function advanceFruit(shot,target,dt){let distance=Math.min(shot.remaining,THROW_SPEED*dt);while(distance>0){const step=Math.min(2,distance),x=shot.x+shot.dx*step,y=shot.y+shot.dy*step;if(blocked(x,y,0))return 'blocked';shot.x=x;shot.y=y;shot.remaining-=step;distance-=step;if(target&&Math.hypot(x-target.x,y-target.y)<=10)return 'hit'}return shot.remaining<=.001?'miss':'flying'}
export const OBJECTIVE_BADGE={w:96,h:30,minX:20,maxX:620-96,minY:36,maxY:336-30};
function overlapArea(ax,ay,aw,ah,bx,by,bw,bh){const ox=Math.min(ax+aw,bx+bw)-Math.max(ax,bx),oy=Math.min(ay+ah,by+bh)-Math.max(ay,by);return ox>0&&oy>0?ox*oy:0}
export function computeObjectiveBadgeRect(player,target,guard,aim=null,shot=null,isMobile=false,prevAnchor=-1){
 const {w,h,minX,maxX,minY,maxY}=OBJECTIVE_BADGE;
 const anchors=[
  [player.x-w/2,player.y-38-h-6],
  [player.x+18,player.y-28],
  [player.x-18-w,player.y-28],
  [player.x-w/2,player.y+18],
  [player.x+16,player.y-38-h-2],
  [player.x-16-w,player.y-38-h-2],
  [player.x+16,player.y+12],
  [player.x-16-w,player.y+12],
 ];
 const keepOut=[
  {x:player.x-16,y:player.y-38,w:32,h:54,wt:12000},
  {x:target.x-22,y:target.y-46,w:44,h:62,wt:10000},
  {x:guard.x-16,y:guard.y-38,w:32,h:46,wt:9000},
  {x:24,y:216,w:74,h:70,wt:2400},
  {x:25,y:62,w:174,h:50,wt:2200},
 ];
 if(shot)keepOut.push({x:shot.x-12,y:shot.y-24,w:24,h:24,wt:3600});
 if(!isMobile&&aim)keepOut.push({x:aim.x-14,y:aim.y-26,w:28,h:28,wt:4200});
 const los=Math.hypot(target.x-player.x,target.y-player.y)<220&&clearLine(player.x,player.y,target.x,target.y);
 if(los){for(const t of [.35,.65])keepOut.push({x:player.x+(target.x-player.x)*t-12,y:player.y+(target.y-player.y)*t-22,w:24,h:24,wt:3200})}
 let best={x:CLAMP(anchors[0][0],minX,maxX),y:CLAMP(anchors[0][1],minY,maxY),w,h,anchor:0,score:Infinity};
 for(let i=0;i<anchors.length;i++){
  const x=CLAMP(anchors[i][0],minX,maxX),y=CLAMP(anchors[i][1],minY,maxY);
  let pen=i*18+(i===prevAnchor?-220:0);
  pen+=Math.hypot(x-anchors[i][0],y-anchors[i][1])*6;
  for(const k of keepOut){const a=overlapArea(x,y,w,h,k.x,k.y,k.w,k.h);if(a>0)pen+=k.wt+a*2}
  for(const o of OBSTACLES){if(o.type==='shelf'){const a=overlapArea(x,y,w,h,o.x,o.y,o.w,o.h);if(a>0)pen+=320+a*.25}}
  if(pen<best.score)best={x,y,w,h,anchor:i,score:pen};
 }
 return best;
}
export function startOKQ8(onExit){
 const root=document.createElement('div');root.className='ok-screen';root.innerHTML=`<style>
 .ok-screen{position:fixed;inset:0;z-index:220;display:flex;flex-direction:column;background:#182837;color:#fff4db;font-family:system-ui,sans-serif;user-select:none;touch-action:none;overscroll-behavior:none}.ok-screen *{box-sizing:border-box}.ok-head{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#103962;border-bottom:3px solid #d8463e;padding:9px 16px;min-height:60px}.ok-brand{background:#fffcf0;padding:5px 13px;border:2px solid #cdd9da;font:900 clamp(20px,3vw,31px)/1 Arial;letter-spacing:-.08em;color:#d73635;transform:skew(-4deg);white-space:nowrap}.ok-brand span{color:#174a86}.ok-brand i{display:inline-block;width:12px;height:20px;margin-left:4px;background:repeating-linear-gradient(0deg,#ed913e 0 4px,#f9c74f 4px 7px,#e54e33 7px 10px);border-radius:65% 30% 65% 40%;vertical-align:middle}.ok-title{text-align:center;font-size:clamp(15px,2.4vw,25px);font-weight:900;letter-spacing:.04em;line-height:1.05}.ok-title small{display:block;color:#c1ddea;font-size:11px;font-weight:600;letter-spacing:.04em;margin-top:5px}.ok-btn{background:#244a6b;border:1px solid #819eaf;border-radius:4px;padding:10px 14px;font-weight:800;color:#fff5d9;cursor:pointer;touch-action:none;white-space:nowrap}.ok-btn:active{background:#5686a1}.ok-main{flex:1;min-height:0;display:grid;place-items:center;position:relative;overflow:hidden;background:#142938}.ok-canvas{display:block;image-rendering:pixelated;max-width:100%;max-height:100%;touch-action:none;outline:none}.ok-footer{display:flex;align-items:center;justify-content:center;gap:13px;background:#123653;border-top:2px solid #7295ab;min-height:66px;padding:7px 14px}.ok-help{margin:0;text-align:center;max-width:550px;font-size:13px;color:#e3edf2;line-height:1.4}.ok-throw{background:#e8bd59;color:#203744;border:1px solid #ffdb86;min-width:105px;font-size:15px}.ok-touch{display:none;flex:none}.ok-stick{position:relative;width:104px;height:104px;border:2px solid #7295ab;border-radius:50%;background:radial-gradient(circle,#254e6e 0 25%,#16354f 26% 62%,#234c6a 63%);touch-action:none;box-shadow:inset 0 2px 8px #0005}.ok-knob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:linear-gradient(145deg,#b7d6e5,#527c99);border:2px solid #d6e9f2;box-shadow:0 3px 6px #0005;pointer-events:none}.ok-stick:after{content:'✥';position:absolute;inset:0;display:grid;place-items:center;color:#fff4;pointer-events:none;font-size:26px}.ok-done{display:none;position:absolute;inset:0;background:#102331c9;align-items:center;justify-content:center}.ok-done>div{background:#173d59;border:3px solid #edc36a;box-shadow:6px 6px #0f202c;padding:22px 33px;text-align:center}.ok-done h2{color:#ffdc75;font-size:30px;margin:0 0 12px}.ok-done p{margin:12px 0 18px}.ok-done button{background:#e7c365;color:#18324a}.ok-mobilehelp{display:none}@media(any-pointer:coarse),(max-width:760px){.ok-touch{display:block}.ok-desktophelp{display:none}.ok-mobilehelp{display:block}.ok-footer{justify-content:space-between;gap:8px;padding:8px 14px max(8px,env(safe-area-inset-bottom));flex-shrink:0}.ok-help{font-size:12px;flex:1;max-width:240px}.ok-throw{min-width:78px;min-height:62px;font-size:18px;border-radius:14px;box-shadow:0 4px 0 #9c7537}.ok-exit{min-height:44px}.ok-head{flex-shrink:0}.ok-mobilehelp .jul-control{display:block}}@media(max-width:600px){.ok-head{min-height:52px;padding:6px 8px;gap:5px}.ok-btn{padding:8px}.ok-footer{gap:6px}.ok-help{font-size:11px}}
 .jul-rotate-local{min-height:44px;min-width:44px;white-space:nowrap;touch-action:manipulation;padding:6px 9px!important;font:700 12px system-ui!important}.jul-rotate-local[hidden],.jul-rotate-tip[hidden]{display:none!important}.jul-rotate-tip{position:absolute;top:48px;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;background:#203743ee;border-radius:6px;padding:6px 12px;text-align:center;font-size:12px;max-width:90%}

 .ok-actions{display:flex;align-items:center;gap:6px}.ok-aimpad{display:none}.ok-aimpad .ok-stick{width:80px;height:80px}.ok-aimpad .ok-knob{width:34px;height:34px;margin:-17px}.ok-side-label{font-size:10px;font-weight:800;letter-spacing:.04em;text-align:center;display:block;margin-bottom:3px}.ok-right{display:flex;flex-direction:column;align-items:center;gap:5px}
 .ok-screen.jul-wide .ok-head{min-height:40px;padding:3px 8px;gap:7px;flex-shrink:0}.ok-screen.jul-wide .ok-brand{font-size:20px;padding:3px 6px}.ok-screen.jul-wide .ok-title{font-size:16px}.ok-screen.jul-wide .ok-title small{font-size:10px;margin-top:3px}.ok-screen.jul-wide .ok-main{margin:0 92px;flex:1;min-height:0}.ok-screen.jul-wide .ok-footer{position:absolute;inset:49px 0 0;background:transparent;border:0;pointer-events:none;justify-content:space-between;padding:0 5px 8px;align-items:flex-end}.ok-screen.jul-wide .ok-touch,.ok-screen.jul-wide .ok-right{pointer-events:auto}.ok-screen.jul-wide .ok-stick{width:82px;height:82px;touch-action:none}.ok-stick:before{content:'';position:absolute;inset:-8px;border-radius:20px}.ok-stick.jul-stick-active{border-color:#f8df98;box-shadow:0 0 0 3px #f8df9833}.ok-screen.jul-wide .ok-aimpad{display:block}.ok-screen.jul-wide .ok-help{display:none}.ok-screen.jul-wide .ok-throw{min-width:82px;min-height:60px;padding:8px}.ok-screen.jul-wide .ok-right{justify-content:flex-end}.ok-screen.jul-wide .ok-done>div{max-width:95%;padding:12px}


 .ok-screen.jul-mobile-native.jm-act-okq8 .ok-right,
 .ok-screen.jul-mobile-native.jm-act-okq8 .ok-aimpad,
 .ok-screen.jul-mobile-native.jm-act-okq8 .ok-throw{display:none!important}
 .ok-screen.jul-mobile-native.jm-act-okq8 .ok-footer{justify-content:flex-start!important;gap:12px!important;min-height:110px!important}
 .ok-screen.jul-mobile-native.jm-act-okq8 .ok-v391-tip{
  display:flex!important;align-items:center!important;flex:1 1 auto!important;min-width:0!important;
  background:rgba(13,38,62,.88)!important;border:1.5px solid rgba(242,195,94,.55)!important;
  border-radius:14px!important;padding:10px 14px!important;
  color:#fff8e6!important;font:700 14.5px/1.3 system-ui,-apple-system,sans-serif!important;
  pointer-events:none!important;
 }
 .ok-screen.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-footer{
  justify-content:space-between!important;align-items:flex-end!important;min-height:0!important;
  padding:0 max(12px,var(--jm-safe-r)) max(8px,var(--jm-safe-b)) max(12px,var(--jm-safe-l))!important;
 }
 .ok-screen.jul-mobile-native.jul-mobile-landscape.jm-act-okq8 .ok-v391-tip{
  flex:0 1 auto!important;max-width:min(54vw,340px)!important;
  padding:6px 13px!important;border-radius:999px!important;font-size:13px!important;
  background:rgba(13,38,62,.84)!important;box-shadow:0 4px 14px rgba(0,0,0,.32)!important;
 }
 </style><header class="ok-head"><div class="ok-brand">OK<span>Q8</span><i></i></div><div class="ok-title">FRITZ PÅ MACKEN<small>Julbus: träffa kollegan 5 gånger!</small></div><div class="ok-actions"><button class="ok-btn jul-rotate-local" hidden>▭ Liggande</button><button class="ok-btn ok-exit">Gå ut</button></div></header><div class="jul-rotate-tip" hidden role="status"></div><main class="ok-main"><canvas class="ok-canvas" width="640" height="360" tabindex="0" aria-label="Smyg mellan hyllorna och busa med kollegan"></canvas><div class="ok-done"><div><h2>BUS UPPDRAG KLART!</h2><p>Fem fullträffar. Kollegan får en extra fruktstund!</p><button class="ok-btn ok-exit">Tillbaka till Alfta</button></div></div></main><footer class="ok-footer"><div class="ok-touch"><div class="ok-stick" role="group" aria-label="Styr Fritz"><div class="ok-knob"></div></div></div><p class="ok-help ok-desktophelp"><span class="jul-control"><kbd>WASD</kbd> / pilar: smyg</span><span class="jul-control">Sikta med musen</span><span class="jul-control">Klicka / <kbd>Mellanslag</kbd>: kasta frukt (5 träffar)</span></p><p class="ok-help ok-mobilehelp"><span class="jul-control">Styr med joysticken</span><span class="jul-control">Tryck där du vill kasta (5 träffar)</span></p><div class="ok-v391-tip jm-mobile-only" role="status">Styr med joysticken. Tryck där du vill kasta.</div><div class="ok-right"><div class="ok-aimpad"><span class="ok-side-label">SIKTA</span><div class="ok-stick" role="group" aria-label="Sikta med höger tumme"><div class="ok-knob"></div></div></div><button class="ok-btn ok-throw">KASTA</button></div></footer>`;document.body.append(root);styleInstructions(root,{"accent":"#edbb55","controls":".ok-help","exit":".ok-head .ok-exit"});
 const hudNotice=root.querySelector('.ok-title small');const canvas=root.querySelector('canvas'),inner=root.querySelector('.ok-main'),ctx=canvas.getContext('2d',{alpha:false}),score=createScore(),keys=new Set(),stick={x:0,y:0,id:null},bg=document.createElement('canvas');bg.width=640;bg.height=360;const b=bg.getContext('2d');
 let closed=false,raf=0,prev=performance.now(),time=0,phase='play',phaseAge=0,fruitIndex=0,alert=0,notice='Kasta frukt (5 träffar)!',noticeT=4.5,shot=null,particles=[],audio=null,aim={x:125,y:170},aiming=null,stun=0,aimVector=null,aimPadId=null,hitAnim=0;
 const player={x:125,y:304,dir:-Math.PI/2,moving:false},target={x:241,y:112,dir:Math.PI/2,i:1,route:targetRoute,aw:0,kind:'target'},guard={x:406,y:107,dir:Math.PI,i:1,route:guardRoute,aw:0,kind:'guard'};
 let badgeState=computeObjectiveBadgeRect(player,target,guard,aim,null,false,-1),badgePos={x:badgeState.x,y:badgeState.y};
 const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
 function line(c,x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(u)+.5,Math.round(v)+.5);c.stroke()}
 function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);c.fill()}
 function txt(c,s,x,y,color='#fff5dd',size=10,align='left',shadow=true){c.font=`bold ${size}px monospace`;c.textAlign=align;c.textBaseline='top';if(shadow){c.fillStyle='#192e42';c.fillText(s,x+1,y+1)}c.fillStyle=color;c.fillText(s,x,y)}
 function seed(n){return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}const rand=seed(4182);
 function logo(c,x,y,w,h){rect(c,x,y,w,h,'#fff9e8');c.font=`900 ${Math.round(h*.72)}px Arial`;c.textAlign='left';c.textBaseline='middle';c.fillStyle='#d53535';c.fillText('OK',x+w*.06,y+h*.51);c.fillStyle='#174e8b';c.fillText('Q8',x+w*.43,y+h*.51);let a=x+w*.87,ww=w*.09;poly(c,[[a,y+h*.18],[a+ww,y+h*.37],[a+ww*.8,y+h*.75],[a+ww*.2,y+h*.84],[a-ww*.1,y+h*.55]],'#e35f39');rect(c,a,y+h*.40,ww,h*.12,'#ffc450');rect(c,a,y+h*.58,ww,h*.10,'#ffc450')}
 function pack(c,x,y,w,h,col,kind=0){rect(c,x,y,w,h,'#243745');rect(c,x+1,y+1,w-2,h-2,col);rect(c,x+1,y+1,w-2,1,'#ffffff60');if(kind===0){rect(c,x+2,y+Math.round(h*.4),w-4,2,'#efe0b0');rect(c,x+2,y+h-3,w-4,1,'#ffffff55')}else if(kind===1){rect(c,x+2,y+1,w-4,2,'#e7e5d7');rect(c,x+2,y+Math.round(h*.5),w-4,2,'#e5e0d3')}else {rect(c,x+1,y+Math.round(h*.5),w-2,3,'#e1e3cc')}}
 function fruit(c,x,y,type,r=4){x=Math.round(x);y=Math.round(y);const colors=type==='apple'?['#912c31','#d3453d','#f17252']:type==='orange'?['#b3622b','#e79a39','#ffd273']:['#53783f','#9ab74b','#d5d779'];rect(c,x-r+1,y-r,r*2-2,r*2,colors[0]);rect(c,x-r,y-r+1,r*2,r*2-2,colors[0]);rect(c,x-r+1,y-r+1,r*2-2,r*2-2,colors[1]);rect(c,x-r+1,y-r+1,2,2,colors[2]);rect(c,x,y-r-1,1,2,'#5e4930');rect(c,x+1,y-r-1,2,1,'#63874d')}
 function shelf(o,idx){let {x,y,w,h}=o;rect(b,x+3,y+5,w,h,'#364c5450');rect(b,x,y,w,h,'#3f505c');rect(b,x+2,y+1,w-4,h-2,'#abb7b5');rect(b,x+3,y+2,w-6,9,'#285783');rect(b,x+3,y+2,w-6,2,'#d74440');txt(b,o.label,x+w/2,y+4,'#f3ead4',o.label.length>8?6:8,'center');
 let pal=idx===0?['#a9333f','#ca8342','#5a8b7b','#cfb746','#436c9d','#85578e']:idx===1?['#e1b641','#b44b39','#4e8092','#cfb469','#577b52']:['#b7bcb8','#3a709a','#a94336','#d2b35e','#4c7480'];
 for(let yy=y+15;yy<y+h-9;yy+=20){rect(b,x+4,yy-2,w-8,17,'#485c65');for(let xx=x+5;xx<x+w-7;xx+=9){let col=pal[Math.floor(rand()*pal.length)];pack(b,xx,yy,8,14,col,(idx+Math.floor(rand()*2))%3)}rect(b,x+3,yy+15,w-6,3,'#d7d9d4');for(let xx=x+6;xx<x+w-6;xx+=10)rect(b,xx,yy+16,4,1,'#6e746f')}
 rect(b,x+3,y+h-5,w-6,3,'#d4d7cc');rect(b,x,y+h-1,w,2,'#687b81')}
 function background(){// Typical convenience store: coffee/food counter, drinks wall, groceries, car supplies.
 rect(b,0,0,640,360,'#213d54');rect(b,0,32,640,328,'#9babae');rect(b,12,44,616,296,'#c2cac8');
 for(let y=45;y<340;y+=20)for(let x=14;x<629;x+=20){let q=rand();rect(b,x,y,19,19,q<.33?'#bec7c5':q<.66?'#c5cecb':'#b8c2bf');rect(b,x,y,19,1,'#d5d9d1')}
 rect(b,12,42,616,5,'#42657c');rect(b,12,42,616,2,'#d9423b');rect(b,12,45,5,294,'#e5e7db');rect(b,623,45,5,294,'#e5e7db');rect(b,12,339,616,7,'#3e5e73');
 // Front glazed entrance, snow and pump-island silhouettes outside.
 for(let x=20;x<620;x+=67){rect(b,x,340,65,14,'#688eaa');rect(b,x+2,342,61,10,'#b4d2df');rect(b,x+5,349,55,3,'#e9edef');rect(b,x+3,340,2,14,'#244657')}rect(b,260,338,120,18,'#8eb6cb');rect(b,262,340,57,14,'#c3dce2');rect(b,321,340,57,14,'#c3dce2');rect(b,319,338,2,18,'#31536d');rect(b,265,347,111,3,'#d74c42');rect(b,279,323,81,12,'#5e7380');line(b,281,326,356,326,'#8ba4aa');line(b,281,330,356,330,'#8ba4aa');
 rect(b,0,0,640,32,'#133b61');rect(b,0,30,640,2,'#d84940');logo(b,259,3,121,25);
 txt(b,'FRITZ',15,9,'#ffe09a',10);txt(b,'BENSIN • MAT • KAFFE',625,10,'#d2e4ec',10,'right');
 // Cash register and cafe counter.
 rect(b,28,66,174,50,'#344e5b55');rect(b,25,62,174,50,'#53636a');rect(b,27,64,170,37,'#e2d7bf');rect(b,27,101,170,10,'#a2b1ab');rect(b,27,102,170,3,'#d7443e');rect(b,27,106,170,4,'#225784');
 rect(b,31,67,61,28,'#394950');rect(b,33,69,57,24,'#919fa4');for(let xx=35;xx<88;xx+=7){rect(b,xx,71,5,20,'#b9c3c0');rect(b,xx,75,5,11,'#aa6340');rect(b,xx,76,5,2,'#d8915a')}txt(b,'KORV',61,91,'#f1e7ca',7,'center');
 rect(b,100,66,32,26,'#2d414b');rect(b,103,69,26,10,'#485b63');rect(b,106,72,8,4,'#c8d4c6');rect(b,117,72,8,4,'#d9aa6a');rect(b,106,81,20,7,'#121f2b');for(let i=0;i<3;i++){rect(b,136+i*6,69,5,10,'#ecdbba');rect(b,136+i*6,69,5,2,'#f9eee2')}rect(b,134,83,20,10,'#9d876f');txt(b,'KAFFE',143,96,'#3e4c4a',7,'center',false);
 rect(b,166,68,23,16,'#253744');rect(b,169,70,17,10,'#8eaeb9');rect(b,171,72,10,5,'#e5f0d7');rect(b,173,84,10,6,'#465b63');rect(b,161,88,10,10,'#33464d');rect(b,163,90,6,3,'#bde0bf');rect(b,162,94,8,2,'#8b9b9d');
 // Refrigerated drinks and car-accessory shelves along wall.
 rect(b,216,49,173,40,'#3c5664');for(let x=219;x<386;x+=42){rect(b,x,52,40,34,'#c1d5d6');rect(b,x+2,55,36,23,'#577587');for(let xx=x+4;xx<x+36;xx+=8){pack(b,xx,57,6,9,['#d64539','#65a063','#e7c463','#4979a4'][Math.floor(rand()*4)],1);pack(b,xx,68,6,9,['#d64539','#65a063','#e7c463','#4979a4'][Math.floor(rand()*4)],1)}rect(b,x+2,78,36,2,'#dfe5dc');rect(b,x+2,81,36,4,'#506676');line(b,x+7,53,x+4,77,'#dce8df',1)}
 rect(b,398,49,217,40,'#536b75');rect(b,400,51,213,8,'#255987');txt(b,'BILVÅRD   •   SPOLARVÄTSKA',506,52,'#f0e9ce',8,'center');for(let x=402;x<609;x+=17){pack(b,x,62,15,20,['#4977a1','#b2b9ba','#d35639','#647e91','#d7bd75'][Math.floor(rand()*5)],2);rect(b,x+3,60,8,3,'#344d5d')}rect(b,400,83,213,4,'#d8dbd0');
 // Middle aisles; shelf fixtures are genuine navigation cover.
 OBSTACLES.filter(o=>o.type==='shelf').forEach((o,i)=>shelf(o,i));
 // Tall upright refrigerated display.
 rect(b,557,131,56,117,'#405966');rect(b,559,133,52,15,'#2b5b84');txt(b,'DRYCK',585,136,'#eef5e5',9,'center');for(let yy=150;yy<242;yy+=23){rect(b,561,yy,48,20,'#9bb2b4');for(let xx=563;xx<607;xx+=8)pack(b,xx,yy+2,6,14,['#b75447','#83a85b','#467d9a','#db9c45'][Math.floor(rand()*4)],1);rect(b,562,yy+17,47,2,'#e1e6db');line(b,566,yy+1,563,yy+16,'#d5e0d8')}
 // Wooden fruit crate by the front, distinct source for the prank.
 rect(b,27,220,74,70,'#42595b55');rect(b,24,216,74,70,'#73573d');rect(b,26,218,70,11,'#dfbe7e');txt(b,'FRUKT',61,220,'#563c2d',9,'center',false);for(let j=0;j<3;j++){let y=230+j*17;rect(b,28,y,66,15,'#94724a');for(let x=34;x<92;x+=10)fruit(b,x,y+7,FRUIT[j],4);rect(b,28,y+14,66,2,'#c49b62')}rect(b,26,283,70,3,'#bb915b');
 rect(b,518,298,83,29,'#42595b55');rect(b,515,294,83,29,'#466778');rect(b,517,296,79,5,'#d84b3f');txt(b,'ERBJUDANDE',557,297,'#fff4cf',7,'center');for(let x=519;x<594;x+=10)pack(b,x,306,9,13,'#cba54e',2);
 // Floor directional details, paper stands and clean checkout lane.
 rect(b,22,125,14,57,'#95a8a8');rect(b,24,127,10,53,'#344d59');for(let y=129;y<180;y+=10){rect(b,25,y,8,7,'#e5dfc8');rect(b,26,y+1,6,2,'#a35345')}
 }
 background();
 function sprite(n,kind){let x=Math.round(n.x),y=Math.round(n.y),a=n.dir,side=Math.cos(a),front=Math.sin(a),isP=kind==='player',isT=kind==='target',moving=isP?n.moving:stun<=0||!isT,step=moving?Math.round(Math.sin(time*(isP?17:10))*2):0;
 ell(ctx,x,y+2,11,4,'#415b5e66');let navy='#173b60',blue=isP?'#2a608e':'#244e78',hi='#5984a3',trouser='#a7916b',skin=isP?'#e1b58c':'#d7a47f',hair=isP?'#a57b43':isT?'#584539':'#80634a';
 // Khaki work trousers, navy polo, tan trim, tiny red-and-white station logo.
 rect(ctx,x-6,y-7+step,5,8,'#514f45');rect(ctx,x+1,y-7-step,5,8,'#514f45');rect(ctx,x-5,y-7+step,4,6,trouser);rect(ctx,x+1,y-7-step,4,6,trouser);rect(ctx,x-7,y+step,6,3,'#24333c');rect(ctx,x+1,y-step,7,3,'#24333c');
 poly(ctx,[[x-7,y-23],[x+7,y-23],[x+10,y-18],[x+6,y-8],[x-6,y-8],[x-10,y-18]],navy);rect(ctx,x-6,y-21,12,12,blue);rect(ctx,x-6,y-21,2,10,hi);rect(ctx,x-5,y-22,10,2,'#b8a47f');let armX=Math.round(side*2);rect(ctx,x-10+armX,y-18,3,6,blue);rect(ctx,x+7+armX,y-18,3,6,blue);rect(ctx,x-10+armX,y-13,3,3,skin);rect(ctx,x+7+armX,y-13,3,3,skin);rect(ctx,x+2,y-18,4,2,'#fff4df');rect(ctx,x+2,y-18,2,1,'#d84c48');
 rect(ctx,x-6,y-33,12,12,'#39424a');rect(ctx,x-5,y-32,10,10,skin);rect(ctx,x-6,y-34,12,5,hair);rect(ctx,x-5,y-34,8,2,'#c1a17b');if(front>-.45){rect(ctx,x-3+Math.round(side*2),y-27,1,1,'#35424a');rect(ctx,x+2+Math.round(side*2),y-27,1,1,'#35424a');rect(ctx,x-1,y-24,3,1,'#a67b61')}else rect(ctx,x-5,y-31,10,6,hair);
 if(isP){rect(ctx,x-2,y-36,4,2,'#f6d681');txt(ctx,'FRITZ',x,y+5,'#fff1c0',8,'center')}if(isT){txt(ctx,'KOLLEGA',x,y+5,'#fff1c0',8,'center');poly(ctx,[[x-4,y-42],[x+4,y-42],[x,y-38]],'#edd069')}if(isT&&stun>0)txt(ctx,'!?',x+12,y-36,'#ffec82',13);
 }
 function vision(n){if(n===target&&stun>.72)return;let range=n===target?96+score.hits*5:82+score.hits*3,angle=.73,points=[[n.x,n.y]];for(let i=0;i<=22;i++){let a=n.dir-angle+2*angle*i/22,x=n.x,y=n.y;for(let t=4;t<=range;t+=4){let u=n.x+Math.cos(a)*t,v=n.y+Math.sin(a)*t;if(blocked(u,v,0))break;x=u;y=v}points.push([x,y])}poly(ctx,points,n.aw>.45?'#e066504f':n===target?'#e5bd5740':'#6b9db53a')}
 function say(s,t=2){notice=s;noticeT=t}
 function sound(type){const sx=window.__julSfx;if(sx){sx.play(type==='hit'?'fruit-throw':type==='caught'?'boing-wink':type==='pickup'?'item-thump':type==='win'?'success-chime':'ui-tap');return;}if(window.__julAudio?.isMuted?.())return;}
 function canThrow(){return phase==='play'&&!shot}
 function aimDir(){if(aimVector)return aimVector;let dx=aim.x-player.x,dy=aim.y-player.y,d=Math.hypot(dx,dy);return d>2?{dx:dx/d,dy:dy/d}:{dx:Math.cos(player.dir),dy:Math.sin(player.dir)}}
 function throwFruit(){if(!canThrow())return;let d=aimDir();player.dir=Math.atan2(d.dy,d.dx);shot={x:player.x,y:player.y,fromX:player.x,fromY:player.y,dx:d.dx,dy:d.dy,remaining:THROW_RANGE,type:FRUIT[fruitIndex++%3]};sound('throw')}
 function reset(){phase='play';phaseAge=0;player.x=125;player.y=304;player.dir=-Math.PI/2;target.x=241;target.y=112;target.i=1;target.dir=Math.PI/2;guard.x=406;guard.y=107;guard.i=1;guard.dir=Math.PI;target.aw=guard.aw=alert=0;stun=0;shot=null;aim={x:125,y:170};aimVector=null;keys.clear();resetStick();aiming=null;badgeState=computeObjectiveBadgeRect(player,target,guard,aim,null,!!orientation?.isMobile(),-1);badgePos={x:badgeState.x,y:badgeState.y};say('Försök igen – håll dig bakom hyllorna!',2.5)}
 function hit(){score.hit();hitAnim=.65;stun=1.22;target.dir=Math.atan2(shot.fromY-target.y,shot.fromX-target.x);target.aw=0;alert=Math.min(alert,.2);let type=shot.type;for(let i=0;i<15;i++)particles.push({x:target.x,y:target.y-18,vx:(rand()-.5)*95,vy:-15-rand()*54,t:.6+rand()*.45,color:i%3===0?'#ffe383':type==='apple'?'#d95544':type==='pear'?'#b0c75b':'#f1a44c'});shot=null;sound('hit');say(['Oj då!','Fullträff!','Vilket bus!','En till!','Fem fullträffar!'][score.hits-1],1.7);if(score.done){phase='win';phaseAge=0;window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'ok'}}));}}
 function patrol(n,dt){if(n===target&&stun>0)return;let [x,y]=n.route[n.i],dx=x-n.x,dy=y-n.y,len=Math.hypot(dx,dy),speed=n===target?54+score.hits*4.5:45+score.hits*3.5;if(len<2){n.i=(n.i+1)%n.route.length;return}n.dir=Math.atan2(dy,dx);let d=Math.min(len,speed*dt),nx=n.x+Math.cos(n.dir)*d,ny=n.y+Math.sin(n.dir)*d;if(!blocked(nx,ny,6)){n.x=nx;n.y=ny}else{n.i=(n.i+1)%n.route.length}}
 function update(dt){time+=dt;phaseAge+=dt;noticeT=Math.max(0,noticeT-dt);stun=Math.max(0,stun-dt);hitAnim=Math.max(0,hitAnim-dt);
 if(phase==='caught'){if(phaseAge>1.3)reset()}else if(phase==='win'){if(phaseAge>1.1){phase='done';root.querySelector('.ok-done').style.display='flex'}}else if(phase==='play'){
 let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+stick.x,dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+stick.y;
 let len=Math.hypot(dx,dy);player.moving=len>.03;if(player.moving){let ux=dx/len,uy=dy/len;player.dir=Math.atan2(uy,ux);let speed=102*Math.min(len,1);if(!blocked(player.x+ux*speed*dt,player.y))player.x+=ux*speed*dt;if(!blocked(player.x,player.y+uy*speed*dt))player.y+=uy*speed*dt}
 patrol(target,dt);patrol(guard,dt);
 if(shot){let outcome=advanceFruit(shot,stun<=0?target:null,dt);if(outcome==='hit')hit();else if(outcome!=='flying'){let type=shot.type;for(let i=0;i<5;i++)particles.push({x:shot.x,y:shot.y-9,vx:(rand()-.5)*35,vy:-15-rand()*25,t:.3+rand()*.2,color:type==='apple'?'#d95544':type==='pear'?'#b0c75b':'#f1a44c'});shot=null;say(outcome==='blocked'?'Frukten träffade hyllan!':'Miss! Sikta framför kollegan.',1.2)}}

 for(let n of [target,guard]){let visible=(n!==target||stun<=.72)&&(Math.hypot(n.x-player.x,n.y-player.y)<15||sees(n,player,n===target?96+score.hits*5:82+score.hits*3,.73));n.aw=CLAMP(n.aw+(visible?(1.05+score.hits*.15):-1.9)*dt,0,1)}alert=Math.max(target.aw,guard.aw);if(alert>=1&&phase==='play'){phase='caught';phaseAge=0;score.catch();sound('caught');shot=null;say('UPPTÄCKT!',1.3)}
 }
 for(let p of particles){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=95*dt}particles=particles.filter(p=>p.t>0);
 badgeState=computeObjectiveBadgeRect(player,target,guard,aim,shot,!!orientation?.isMobile(),badgeState.anchor);
 const follow=1-Math.exp(-16*dt);
 badgePos.x=CLAMP(badgePos.x+(badgeState.x-badgePos.x)*follow,OBJECTIVE_BADGE.minX,OBJECTIVE_BADGE.maxX);
 badgePos.y=CLAMP(badgePos.y+(badgeState.y-badgePos.y)*follow,OBJECTIVE_BADGE.minY,OBJECTIVE_BADGE.maxY);
 }
 function drawObjectiveBadge(){
  const bx=Math.round(badgePos.x),by=Math.round(badgePos.y),{w,h}=OBJECTIVE_BADGE,animP=hitAnim/.65,flash=hitAnim>0;
  rect(ctx,bx+2,by+2,w,h,'#0b1a2880');
  rect(ctx,bx,by,w,h,flash?'#ffdf7a':'#7295ab');
  rect(ctx,bx+1,by+1,w-2,h-2,'#12304df0');
  rect(ctx,bx+1,by+1,w-2,1,flash?'#fff4c2':'#e9bd56');
  txt(ctx,`Träffar: ${score.hits}/${TARGET_HITS}`,bx+w/2,by+4,flash?'#ffec99':'#fff5dd',11,'center');
  const startX=bx+10,py=by+18;
  for(let i=0;i<TARGET_HITS;i++){
   const px=startX+i*16,filled=i<score.hits,pop=flash&&i===score.hits-1;
   const lift=pop?Math.round(Math.sin(animP*Math.PI)*3):0;
   if(pop)rect(ctx,px-1,py-1-lift,14,9,'#fff5c4');
   rect(ctx,px,py-lift,12,7,'#0d2236');
   if(filled){
    rect(ctx,px+1,py+1-lift,10,5,'#e9bd56');
    rect(ctx,px+1,py+1-lift,10,1,'#fff2b8');
    rect(ctx,px+1,py+5-lift,10,1,'#c48e2d');
   }else{
    rect(ctx,px+1,py+1-lift,10,5,'#2d4f69');
    rect(ctx,px+1,py+1-lift,10,1,'#203c52');
   }
   if(pop&&animP>.12)txt(ctx,'+1',px+6,Math.max(34,by-11-Math.round((1-animP)*7)),'#ffef9e',9,'center');
  }
 }
 function render(){ctx.drawImage(bg,0,0);vision(target);vision(guard);
 // Occlusion: redraw static fixtures over cones, then depth-sort sprites and fixtures for natural hiding.
 for(let o of OBSTACLES)ctx.drawImage(bg,o.x,o.y,o.w,o.h,o.x,o.y,o.w,o.h);
 const layers=[{n:player,k:'player',depth:player.y},{n:target,k:'target',depth:target.y},{n:guard,k:'guard',depth:guard.y},...OBSTACLES.map(o=>({o,depth:o.y+o.h}))].sort((a,b)=>a.depth-b.depth);for(let s of layers){if(s.o){let o=s.o;ctx.drawImage(bg,o.x,o.y,o.w,o.h,o.x,o.y,o.w,o.h)}else sprite(s.n,s.k)}
 if(canThrow()&&!orientation?.isMobile()){let {dx,dy}=aimDir();let end=0;for(let d=5;d<=THROW_RANGE;d+=3){let x=player.x+dx*d,y=player.y+dy*d;if(blocked(x,y,0))break;end=d;if(d%9===5)rect(ctx,x,y-12,2,2,'#fcf3c7')}let x=player.x+dx*end,y=player.y+dy*end-12;line(ctx,x-4,y,x+4,y,'#ffec9b');line(ctx,x,y-4,x,y+4,'#ffec9b');let ax=aimVector?player.x+aimVector.dx*end:aim.x,ay=(aimVector?player.y+aimVector.dy*end:aim.y)-12;line(ctx,ax-5,ay,ax-2,ay,'#fff5ce');line(ctx,ax+2,ay,ax+5,ay,'#fff5ce');line(ctx,ax,ay-5,ax,ay-2,'#fff5ce');line(ctx,ax,ay+2,ax,ay+5,'#fff5ce')}
 if(shot){let k=1-shot.remaining/THROW_RANGE;ell(ctx,shot.x,shot.y,4,2,'#52676b');fruit(ctx,shot.x,shot.y-12-Math.sin(k*Math.PI)*9,shot.type,4)}for(let p of particles)rect(ctx,p.x,p.y,2,2,p.color);
 if(phase!=='done')drawObjectiveBadge();
 // Stealth awareness bar on top-right wall; objective counter follows Fritz compactly in-world.
 rect(ctx,400,4,228,24,'#12304d');txt(ctx,'UPPTÄCKT',406,8,'#c8d9e3',9);rect(ctx,468,9,104,8,'#304f65');rect(ctx,468,9,Math.round(alert*104),8,alert>.6?'#de6756':'#edc167');txt(ctx,'FRITZ',623,8,'#e9d5a5',9,'right');
 {const nextNotice=noticeT>0?notice:'Julbus: träffa kollegan 5 gånger!';if(hudNotice.textContent!==nextNotice)hudNotice.textContent=nextNotice;hudNotice.style.color=phase==='caught'?'#ffb3a5':'#e6edf2';orientation?.update({badge:phase==='caught'?'UPPTÄCKT!':noticeT>0?notice:'Smyg & kasta',count:'',pct:alert*100,warn:alert>.55,extra:alert>.55?'SEDD!':'Smyger',extraColor:alert>.55?'#ffa394':'#b6e8c0'});}
 if(phase==='caught'){rect(ctx,0,32,640,328,'#a8483933');rect(ctx,211,149,218,42,'#213d51');txt(ctx,'UPPTÄCKT!',320,158,'#ffd1b3',19,'center')}
 }
 function loop(now){if(closed)return;let dt=Math.min(.10,(now-prev)/1000);prev=now;while(dt>0){let step=Math.min(.02,dt);update(step);dt-=step}render();raf=requestAnimationFrame(loop)}
 function point(e){let p=gamePoint(root,canvas,e.clientX,e.clientY);return{x:p.x*640,y:p.y*360}}
 function pointAim(e){aimVector=null;let p=point(e);aim={x:CLAMP(p.x,18,622),y:CLAMP(p.y+12,46,334)};if(isTouch(e)&&Math.hypot(p.x-target.x,p.y-(target.y-12))<14&&clearLine(player.x,player.y,target.x,target.y)){aim.x=target.x;aim.y=target.y}}
 function down(e){if(phase!=='play')return;if(e.target!==canvas||e.pointerId===movement.id)return;if(orientation?.isMobile()&&e.pointerType!=='mouse'){e.preventDefault();pointAim(e);throwFruit();return;}if(aiming!==null)return;pointAim(e);if(e.pointerType==='mouse'){throwFruit()}else{aiming=e.pointerId;canvas.setPointerCapture(e.pointerId)}e.preventDefault()}
 function move(e){if(e.pointerId===movement.id)return;if(e.pointerType==='mouse'||aiming===e.pointerId)pointAim(e)}
 function up(e){if(aiming===e.pointerId){pointAim(e);aiming=null}}
 function cancel(e){if(aiming===e.pointerId)aiming=null}
 function keydown(e){let k=e.key.toLowerCase();if(k==='escape'){exit();return}if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','enter'].includes(k)){e.preventDefault();e.stopPropagation();keys.add(k);if((k===' '||k==='enter')&&!e.repeat)throwFruit()}}
 function keyup(e){keys.delete(e.key.toLowerCase())}
 const clear=()=>{keys.clear();resetStick();resetAimPad();aiming=null};
 function size(){let w=inner.clientWidth,h=inner.clientHeight;if(!w||!h)return;let s=Math.min(w/640,h/360);canvas.style.width=Math.floor(640*s)+'px';canvas.style.height=Math.floor(360*s)+'px'}
 let ro=new ResizeObserver(size);ro.observe(inner);size();canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);window.addEventListener('keydown',keydown,true);window.addEventListener('keyup',keyup,true);window.addEventListener('blur',clear);const stickEl=root.querySelector('.ok-touch .ok-stick'),knob=root.querySelector('.ok-touch .ok-knob'),aimPad=root.querySelector('.ok-aimpad .ok-stick'),aimKnob=root.querySelector('.ok-aimpad .ok-knob');
 const movement=floatingStick({zone:stickEl,knob,root,radius:26,dead:3,enabled:()=>phase==='play',value:(x,y)=>{stick.x=x;stick.y=y}});
 const aimingStick=floatingStick({zone:aimPad,knob:aimKnob,root,radius:23,dead:2,enabled:()=>phase==='play',value:(x,y)=>{const d=Math.hypot(x,y);if(d>.04)aimVector={dx:x/d,dy:y/d}}});
 function resetStick(){movement.release()}
 function resetAimPad(){aimingStick.release()}
 const orientation=attachActivityMobileUI(root,{id:'okq8',orientationTarget:root,showBottom:false,onExit:exit,onLayoutChange:()=>{clear();size()}});
 canvas.addEventListener('lostpointercapture',cancel);instantPress(root.querySelector('.ok-throw'),throwFruit);root.querySelectorAll('.ok-exit').forEach(el=>el.onclick=exit);
 function exit(){if(closed)return;closed=true;orientation.dispose();cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',keydown,true);window.removeEventListener('keyup',keyup,true);window.removeEventListener('blur',clear);audio?.close().catch(()=>{});root.remove();onExit?.()}
 canvas.focus();raf=requestAnimationFrame(loop);return {exit};
}
