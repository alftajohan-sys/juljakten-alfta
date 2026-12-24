import {attachCanvasMobileUI} from './canvas-mobile-ui-v1.js';
import {getAdaptivePixelRatio} from './display-quality-v1.js';
import {drawInstruction} from './instruction-ui-v3.js';
import {gamePoint} from './mobile-orientation-v2.js';

// v4.21: cache static desk/stamp/board graphics on offscreen canvases and render on demand.
export function startRekonomerna(T,renderer,onExit){
const root=document.createElement('div');
root.style.cssText='position:fixed;inset:0;z-index:110;background:#e1d8c8;touch-action:none;overflow:hidden';
document.body.append(root);
const cv=document.createElement('canvas');
cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';
root.append(cv);
const __julOriBtn=document.createElement('button');__julOriBtn.type='button';__julOriBtn.className='jul-rotate-local';__julOriBtn.hidden=true;__julOriBtn.textContent='▭ Liggande';__julOriBtn.style.cssText='position:absolute;right:12px;bottom:12px;z-index:5;min-width:44px;min-height:44px;padding:6px 11px;border:1px solid #c9d6ad;border-radius:10px;background:#394d43ee;color:#fff8e9;font:700 12px system-ui;white-space:nowrap;touch-action:manipulation;cursor:pointer';
const __julOriTip=document.createElement('div');__julOriTip.className='jul-rotate-tip';__julOriTip.setAttribute?.('role','status');__julOriTip.hidden=true;__julOriTip.style.cssText='position:absolute;bottom:62px;right:12px;z-index:5;max-width:80vw;padding:6px 10px;border-radius:8px;background:#394d43ee;color:#fff8e9;font:600 12px system-ui;pointer-events:none';
const __julOriCss=document.createElement('style');
__julOriCss.textContent='.jul-rotate-local[hidden],.jul-rotate-tip[hidden]{display:none!important}.jul-mobile-native.jm-cv-rek .jm-c-pill,.jul-mobile-native.jm-cv-rek .jm-c-prompt,.jul-mobile-native.jm-cv-rek .jm-icon-btn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
root.append(__julOriCss,__julOriBtn,__julOriTip);

const W=1000,H=700;
let activePointer=null,drag=null,hover=-1;
let invalidate=()=>{};
const __julOri=attachCanvasMobileUI(root,{id:'rek',onExit:()=>close(),onOrientationChange:()=>{activePointer=null;drag=null;hover=-1;invalidate(true)}});
const screen=cv.getContext('2d',{alpha:false});
const deskLayer=document.createElement('canvas'),deskCtx=deskLayer.getContext('2d',{alpha:false});
const boardLayer=document.createElement('canvas'),boardCtx=boardLayer.getContext('2d',{alpha:false});
const stampLayer=document.createElement('canvas'),stampCtx=stampLayer.getContext('2d');
let g=screen;

let stage=0,done=0,raf=0,closed=false,won=false,scale=1,ox=0,oy=0,stampDown=0,stamped=false,transition=0,audio=null,notice='',until=0;
let dirty=true,deskDirty=true,stampDirty=true,dpr=1,w=0,h=0;
let noticeTimer=0,noticeDeadline=0;
const timers=new Set();
const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!closed)fn()},ms);timers.add(id);return id};

const totals=[15,12,30],names=['Fakturor','Kvitton','Avtal'],colors=['#a64c4c','#477b72','#426a9b'],xs=[250,500,750];
const stageLabels=['1 Sortera','2 Stämpla','3 Gem'];
const stagePrompts=['Dra dokumenten till rätt mapp.','Dra stämpeln till dokumentet eller tryck på pappret för att granska.','Dra varje gem till behållaren med samma färg.'];
let items=[],drops=[],pressAt=0;

function reset(){
 done=0;drag=null;hover=-1;stamped=false;drops=[];pressAt=0;dirty=true;
 items=Array.from({length:totals[stage]},(_,i)=>({
  c:i%3,
  x:stage===0?300+i%5*100:260+i%10*53,
  y:stage===0?435+Math.floor(i/5)*65:435+Math.floor(i/10)*65,
  a:(Math.random()-.5)*.8,
  used:false
 }));
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i].c,items[j].c]=[items[j].c,items[i].c]}
}
reset();

function rr(x,y,rw,rh,r,c){g.beginPath();g.roundRect(x,y,rw,rh,r);g.fillStyle=c;g.fill()}
function grad(x,y,X,Y,a,b){const q=g.createLinearGradient(x,y,X,Y);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function text(t,x,y,size=16,c='#34423d',weight=600){g.font=weight+' '+size+'px system-ui';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
function shadow(fn){g.save();g.shadowColor='#39291f55';g.shadowBlur=9;g.shadowOffsetY=5;fn();g.restore()}
function line(x,y,X,Y,c,lw=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}

function paper(x,y,c,a=0,k=1,approved=false){
 g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
 shadow(()=>rr(-49,-65,98,130,3,'#fffdf5'));
 rr(-47,-63,94,126,2,grad(0,-65,0,65,'#fffef9','#eee9db'));
 g.beginPath();g.moveTo(20,-63);g.lineTo(47,-63);g.lineTo(47,-36);g.closePath();g.fillStyle=colors[c];g.fill();
 g.beginPath();g.moveTo(20,-63);g.lineTo(20,-36);g.lineTo(47,-36);g.closePath();g.fillStyle='#ffffff18';g.fill();
 text('REKONOMERNA',0,-49,7,'#6a5345',800);
 text(['FAKTURA','KVITTO','AVTAL'][c],0,-32,12,'#34423d',800);
 for(let j=0;j<6;j++)line(-34,-13+j*9,30-(j%3)*8,-13+j*9,'#aeb4ac');
 line(-34,47,10,47,'#77857b');
 if(approved){
  g.save();g.rotate(-.16);g.strokeStyle='#397957';g.lineWidth=3;g.strokeRect(-42,10,84,26);
  text('GRANSKAD',0,23,12,'#397957',900);g.restore();
 }
 g.restore();
}
function clip(x,y,c,a=0,k=1){
 g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
 g.beginPath();g.moveTo(9,12);g.lineTo(9,-13);g.quadraticCurveTo(9,-23,0,-23);g.quadraticCurveTo(-10,-23,-10,-13);
 g.lineTo(-10,16);g.quadraticCurveTo(-10,25,0,25);g.quadraticCurveTo(5,25,5,16);g.lineTo(5,-11);
 g.quadraticCurveTo(5,-16,0,-16);g.quadraticCurveTo(-4,-16,-4,-10);g.lineTo(-4,12);
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='#49372b55';g.lineWidth=6;g.stroke();
 g.strokeStyle=colors[c];g.lineWidth=4;g.stroke();g.strokeStyle='#ffffff55';g.lineWidth=1;g.stroke();
 g.restore();
}
function drawDeskGeometry(){
 g.fillStyle=grad(0,0,0,700,'#d7b58b','#a67d58');g.fillRect(0,0,1000,700);
 for(let i=0;i<55;i++){const y=65+i*12;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(280,y+Math.sin(i)*8,650,y-5,1000,y+3);g.strokeStyle=i%2?'#ffffff12':'#67452c16';g.stroke()}
 shadow(()=>rr(120,105,760,535,25,'#d9d8ca'));
 rr(127,112,746,521,21,grad(0,112,0,633,'#f1efe4','#d7ddd1'));
 rr(138,123,724,499,15,'#e7e8dd');
 shadow(()=>rr(17,135,86,170,8,'#3b4544'));
 rr(24,143,72,37,4,'#aabbb0');text('0.00',60,161,17);
 for(let i=0;i<20;i++)rr(27+i%4*17,190+Math.floor(i/4)*19,13,14,3,i===19?'#ad6553':'#77827d');
 shadow(()=>rr(898,180,66,125,10,'#7c5c43'));
 rr(905,187,52,111,6,'#e9dfc9');
 for(let i=0;i<7;i++)line(911,200+i*13,951,200+i*13,'#b8a88d');
 for(let i=0;i<18;i++){const a=i*Math.PI/9;g.beginPath();g.ellipse(933+Math.cos(a)*30,106+Math.sin(a)*23,12,5,a,0,7);g.fillStyle='#426b4c';g.fill()}
 for(let i=0;i<5;i++){g.beginPath();g.arc(918+i*8,105+Math.sin(i)*13,4,0,7);g.fillStyle='#b44943';g.fill()}
}
function drawStampGeometry(){
 shadow(()=>rr(-52,18,104,23,5,'#272d2a'));
 rr(-50,14,100,20,5,grad(0,14,0,34,'#555b54','#202722'));
 rr(-52,5,104,21,6,grad(0,5,0,26,'#d7ad77','#795033'));
 rr(-47,7,94,4,2,'#f1ce98');
 for(let i=0;i<5;i++)line(-44,13+i*2,44,13+i*2,'#67432933');
 g.beginPath();g.moveTo(-26,5);g.bezierCurveTo(-12,-7,-13,-23,-22,-34);g.bezierCurveTo(-40,-63,-24,-77,0,-77);g.bezierCurveTo(24,-77,40,-63,22,-34);g.bezierCurveTo(13,-23,12,-7,26,5);g.closePath();
 const wood=g.createLinearGradient(-34,0,34,0);
 for(const [p,c] of [[0,'#59331e'],[.22,'#ac7545'],[.43,'#e1b17a'],[.68,'#a46b3c'],[1,'#56321f']])wood.addColorStop(p,c);
 g.fillStyle=wood;g.fill();
 g.save();g.clip();
 for(let i=0;i<8;i++){g.beginPath();g.moveTo(-30+i*8,-80);g.bezierCurveTo(-38+i*9,-45,-8+i*3,-20,-25+i*7,8);g.strokeStyle='#58331d33';g.lineWidth=1;g.stroke()}
 g.restore();
 rr(-24,-4,48,8,3,grad(0,-4,0,4,'#e2c48a','#98713e'));
 g.beginPath();g.ellipse(-10,-61,14,5,-.35,0,7);g.fillStyle='#ffe0ad55';g.fill();
}
function stamp(x,y,k=1){
 g.save();g.translate(x,y);g.scale(k,k);
 g.drawImage(stampLayer,-72,-92,144,154);
 g.restore();
}
function folder(i){
 const x=xs[i],c=colors[i];
 shadow(()=>rr(x-100,167,200,155,10,'#b7a68a'));
 rr(x-96,145,85,35,7,c);
 rr(x-100,165,200,155,9,grad(0,165,0,320,'#e8d5ae','#c6a575'));
 rr(x-91,174,182,125,6,'#f4e4c4');
 let used=0;for(let k=0;k<items.length;k++)if(items[k].used&&items[k].c===i)used++;
 for(let j=0;j<Math.min(5,used);j++)rr(x-76+j*2,181+j*3,152,99,3,'#fffdf4');
 rr(x-100,226,200,94,8,grad(0,226,0,320,'#e0c599','#bfa077'));
 rr(x-64,250,128,38,5,'#fff8e9');text(names[i],x,269,17,c,800);
 if(hover===i){g.strokeStyle=c;g.lineWidth=4;g.strokeRect(x-100,145,200,175)}
}
function cupBack(i){
 const x=xs[i];
 shadow(()=>rr(x-82,172,164,151,20,'#9bada3'));
 rr(x-82,172,164,151,20,grad(x-82,0,x+82,0,'#e5e9e1','#a2b3a8'));
 g.beginPath();g.ellipse(x,175,82,22,0,0,7);g.fillStyle='#d9e3da';g.fill();
 g.beginPath();g.ellipse(x,175,72,15,0,0,7);g.fillStyle='#728a7d';g.fill();
}
function cupFront(i){
 const x=xs[i];
 g.beginPath();g.ellipse(x,175,78,20,0,0,Math.PI);g.strokeStyle='#e8eee5';g.lineWidth=7;g.stroke();
 rr(x-82,228,164,95,16,grad(x-82,0,x+82,0,'#f1f3eb','#b3c2b8'));
 rr(x-57,251,114,37,6,'#fffdf3');text(['Röda','Gröna','Blå'][i],x,270,17,colors[i],800);
 if(hover===i){g.strokeStyle=colors[i];g.lineWidth=4;g.strokeRect(x-82,151,164,172)}
}

function syncSize(){
 const nextW=cv.clientWidth,nextH=cv.clientHeight;
 if(!nextW||!nextH)return false;
 const nextDpr=getAdaptivePixelRatio({kind:'2d',maxDpr:__julOri.isMobile()?2:null});
 if(w!==nextW||h!==nextH||dpr!==nextDpr||cv.width!==Math.round(nextW*nextDpr)||cv.height!==Math.round(nextH*nextDpr)){
  w=nextW;h=nextH;dpr=nextDpr;
  if(cv.width!==Math.round(w*dpr))cv.width=Math.round(w*dpr);
  if(cv.height!==Math.round(h*dpr))cv.height=Math.round(h*dpr);
  scale=Math.min(w/W,h/H);ox=(w-W*scale)/2;oy=(h-H*scale)/2;
  const bw=Math.max(1,Math.round(W*scale*dpr)),bh=Math.max(1,Math.round(H*scale*dpr));
  if(deskLayer.width!==bw)deskLayer.width=bw;
  if(deskLayer.height!==bh)deskLayer.height=bh;
  if(boardLayer.width!==bw)boardLayer.width=bw;
  if(boardLayer.height!==bh)boardLayer.height=bh;
  const sw=Math.max(1,Math.round(144*scale*dpr)),sh=Math.max(1,Math.round(154*scale*dpr));
  if(stampLayer.width!==sw)stampLayer.width=sw;
  if(stampLayer.height!==sh)stampLayer.height=sh;
  deskDirty=true;stampDirty=true;dirty=true;
 }
 return true;
}
function renderDesk(){
 g=deskCtx;
 try{
  g.setTransform(deskLayer.width/W,0,0,deskLayer.height/H,0,0);
  drawDeskGeometry();
 }finally{g=screen}
 deskDirty=false;
}
function renderStamp(){
 g=stampCtx;
 try{
  g.setTransform(1,0,0,1,0,0);
  g.clearRect(0,0,stampLayer.width,stampLayer.height);
  g.setTransform(stampLayer.width/144,0,0,stampLayer.height/154,stampLayer.width*(72/144),stampLayer.height*(92/154));
  drawStampGeometry();
 }finally{g=screen}
 stampDirty=false;
}
function renderBoard(){
 if(deskDirty)renderDesk();
 if(stampDirty)renderStamp();
 g=boardCtx;
 try{
  g.setTransform(boardLayer.width/W,0,0,boardLayer.height/H,0,0);
  g.drawImage(deskLayer,0,0,W,H);
  if(stage===0||stage===2){
   for(let i=0;i<3;i++)if(stage===0)folder(i);else{cupBack(i);cupFront(i)}
   for(const p of items)if(!p.used&&p!==drag)(stage===0?paper:clip)(p.x,p.y,p.c,p.a,stage===0?.65:.85);
  }else{
   for(let j=0;j<Math.min(6,12-done);j++)paper(260+j*2,365-j*3,j%3,0,.9);
   for(let j=0;j<Math.min(6,done);j++)paper(755+j*2,365-j*3,j%3,0,.9,true);
   text('Att granska',260,480,16);text('Klara',755,480,16);
  }
 }finally{g=screen}
 dirty=false;
}

function syncNoticeTimer(){
 if(noticeDeadline===until)return;
 clearTimeout(noticeTimer);noticeTimer=0;noticeDeadline=until;
 if(until){
  noticeTimer=setTimeout(()=>{
   if(closed)return;
   notice='';until=0;noticeDeadline=0;noticeTimer=0;invalidate(false);
  },Math.max(0,until-performance.now()));
 }
}
function requestDraw(){
 if(closed||raf||document.hidden)return;
 raf=requestAnimationFrame(draw);
}
invalidate=(rebuild=false)=>{if(closed)return;if(rebuild)dirty=true;requestDraw()};

function draw(now){
 raf=0;if(closed||!syncSize())return;
 if(until&&now>=until){notice='';until=0;syncNoticeTimer()}
 if(dirty||deskDirty||stampDirty)renderBoard();

 g.setTransform(dpr,0,0,dpr,0,0);
 g.fillStyle='#d9d2c3';g.fillRect(0,0,w,h);
 g.translate(ox,oy);g.scale(scale,scale);
 g.drawImage(boardLayer,0,0,W,H);

 if(stage===2&&drops.length){
  drops=drops.filter(e=>now-e.t<360);
  for(const e of drops){
   const x=xs[e.c],f=Math.min(1,(now-e.t)/360);
   g.save();g.beginPath();g.rect(x-72,95,144,80);g.ellipse(x,175,72,15,0,0,Math.PI*2);g.clip();
   clip(x,125+f*f*100,e.c,e.a+f*1.8,.85);
   g.restore();
   cupFront(e.c);
  }
 }

 if(stage===0||stage===2){
  if(drag)(stage===0?paper:clip)(drag.dx,drag.dy,drag.c,drag.a,stage===0?.8:1.05);
 }else{
  if(done<12){
   const elapsed=pressAt?now-pressAt:0;
   const f=pressAt?Math.max(0,Math.min(1,(elapsed-300)/420)):0;
   const ease=f*f*(3-2*f);
   paper(500+255*ease,350+15*ease,done%3,0,1.65-.75*ease,stamped);
   if(f>.55&&done<11)paper(500-240*(1-ease),350,(done+1)%3,0,.9+.75*ease);
  }
  if(!drag){
   if(pressAt&&now-pressAt<300){
    const t=(now-pressAt)/300;
    stamp(500,270+65*Math.sin(t*Math.PI),1-.06*Math.sin(t*Math.PI));
   }else stamp(500,550);
  }else if(drag.kind==='stamp'){
   stamp(drag.dx,drag.dy,stampDown>now?.85:1);
  }else{
   paper(drag.dx,drag.dy,done%3,0,1.2,true);
  }
 }

 const isMob=__julOri.isMobile();
 if(!isMob){
  rr(0,0,1000,70,0,'#394d43');
  text('REKONOMERNA',126,22,20,'#fff8e9',800);
  text('Julens kontorskaos',126,48,13,'#e4e6d9');
  for(let i=0;i<3;i++){
   rr(285+i*142,16,132,38,8,i===stage?'#f4e4c4':i<stage?'#7b9b80':'#56695e');
   text(['1  Sortera','2  Stämpla','3  Gem'][i],351+i*142,35,14,i===stage?'#394d43':'#fff',700);
  }
  text(done+' / '+totals[stage],778,35,20,'#fff');
  rr(882,15,100,40,8,'#f5eddb');
  text('Gå ut',932,35);
 }
 const __rekMsg=now<until?notice:stagePrompts[stage];
 __julOri.update({stage:stageLabels[stage],count:done+' / '+totals[stage],pct:done/totals[stage]*100,prompt:__rekMsg});
 if(!isMob)drawInstruction(g,__rekMsg,{x:500,y:671,w:880,h:38,accent:'#c9d6ad',bg:'#293f36',size:16});

 if((drops.length||pressAt||dirty)&&!closed&&!document.hidden)raf=requestAnimationFrame(draw);
}

function point(e){
 syncSize();
 if(root?.classList?.contains?.('jul-wide-forced')){
  const p=gamePoint(root,cv,e.clientX,e.clientY);
  return [(p.x*cv.clientWidth-ox)/scale,(p.y*cv.clientHeight-oy)/scale];
 }
 const r=cv.getBoundingClientRect();
 return [(e.clientX-r.left-ox)/scale,(e.clientY-r.top-oy)/scale];
}
function target(x,y){return y>140&&y<335?xs.findIndex(v=>Math.abs(x-v)<105):-1}
function sound(ok=true){
 const sx=window.__julSfx;if(sx){sx.play(ok?'paper-slide':'ui-error');return}
 if(window.__julAudio?.isMuted?.())return;
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=ok?660:180;v.gain.setValueAtTime(.035,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+.13)}catch{}
}
function impact(metal=false){
 const sx=window.__julSfx;if(sx){sx.play(metal?'paperclip-tink':'stamp-thud');return}
}
function advance(){
 if(transition||done!==totals[stage])return;
 transition=1;
 later(()=>{
  if(stage<2){stage++;reset();transition=0;invalidate(true)}
  else win();
 },stage===2?420:350);
}
function press(){
 if(pressAt||stamped||transition)return;
 pressAt=performance.now();
 invalidate(false);
 later(()=>{stamped=true;impact(false);invalidate(false)},100);
 later(()=>{done++;stamped=false;pressAt=0;advance();invalidate(true)},740);
}

cv.onpointerdown=e=>{
 if(closed||transition||drag||pressAt||activePointer!==null)return;
 const [x,y]=point(e);
 if(x>882&&y<70){close();return}
 if(stage===1){
  if(!stamped&&Math.abs(x-500)<65&&Math.abs(y-550)<65)drag={kind:'stamp',dx:x,dy:y};
  else if(!stamped&&Math.abs(x-500)<90&&Math.abs(y-350)<110){press();return}
 }else{
  const pad=e.pointerType==='touch'?Math.min(28,10/Math.max(.15,scale)):0;
  for(let i=items.length-1;i>=0;i--){
   const p=items[i];
   if(!p.used&&Math.abs(x-p.x)<(stage===0?35:25)+pad&&Math.abs(y-p.y)<(stage===0?44:27)+pad){
    drag=p;drag.dx=x;drag.dy=y;break;
   }
  }
 }
 if(drag){activePointer=e.pointerId;cv.setPointerCapture(e.pointerId);invalidate(true)}
};
cv.onpointermove=e=>{
 if(closed||!drag||activePointer!==e.pointerId)return;
 [drag.dx,drag.dy]=point(e);
 const nextHover=target(drag.dx,drag.dy);
 const hoverChanged=nextHover!==hover;
 hover=nextHover;
 invalidate(hoverChanged);
};
cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(activePointer!==e.pointerId)return;
 activePointer=null;drag=null;hover=-1;invalidate(true);
};
cv.onpointerup=e=>{
 if(closed||!drag||activePointer!==e.pointerId)return;
 activePointer=null;
 const [x,y]=point(e),p=drag;
 drag=null;hover=-1;
 if(stage===1){
  if(p.kind==='stamp'&&Math.abs(x-500)<90&&Math.abs(y-350)<110){press()}
  else if(p.kind==='paper'&&x>650&&x<870&&y>220&&y<510){done++;stamped=false;sound();advance()}
 }else{
  const i=target(x,y);
  if(i===p.c){
   p.used=true;done++;
   if(stage===2){
    drops.push({c:i,t:performance.now(),a:p.a});
    later(()=>impact(true),220);
   }else sound();
   advance();
  }else if(i>=0){
   notice='Prova en annan behållare!';
   until=performance.now()+1200;
   syncNoticeTimer();
   sound(false);
  }
 }
 invalidate(true);
};

function win(){
 if(won||closed)return;
 won=true;
 window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'rek'}}));
 try{localStorage.setItem('juljakten.rekonomerna.complete','1')}catch{}
 const panel=document.createElement('div');
 panel.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#263b3466';
 const card=document.createElement('div');
 card.style.cssText='background:#fffaf0;color:#34463b;padding:32px;border-radius:20px;text-align:center;max-width:90%';
 card.innerHTML='<h2>Kontoret är redo för jul!</h2><p>15 dokument sorterade, 12 granskade och 30 gem på rätt plats. Tack för hjälpen!</p>';
 const b=document.createElement('button');
 b.textContent='Tillbaka till Alfta';
 b.style.cssText='position:static;background:#394d43;color:white;padding:14px 24px;border:0;border-radius:8px;cursor:pointer';
 b.onclick=close;card.append(b);panel.append(card);root.append(panel);
}

const onSize=()=>invalidate(false);
const onVisible=()=>{if(!document.hidden)invalidate(false)};
const observer=typeof ResizeObserver==='function'?new ResizeObserver(onSize):null;
observer?.observe(cv);
window.addEventListener('resize',onSize);
document.addEventListener('fullscreenchange',onSize);
document.addEventListener('webkitfullscreenchange',onSize);
document.addEventListener('visibilitychange',onVisible);

function close(){
 if(closed)return;closed=true;
 cancelAnimationFrame(raf);raf=0;
 clearTimeout(noticeTimer);noticeTimer=0;
 for(const id of timers)clearTimeout(id);timers.clear();
 observer?.disconnect();
 window.removeEventListener('resize',onSize);
 document.removeEventListener('fullscreenchange',onSize);
 document.removeEventListener('webkitfullscreenchange',onSize);
 document.removeEventListener('visibilitychange',onVisible);
 cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=null;
 if(activePointer!==null&&cv.hasPointerCapture?.(activePointer))cv.releasePointerCapture(activePointer);
 activePointer=null;drag=null;drops.length=0;
 __julOri.dispose();
 if(audio)audio.close().catch(()=>{});
 cv.width=cv.height=deskLayer.width=deskLayer.height=boardLayer.width=boardLayer.height=stampLayer.width=stampLayer.height=0;
 root.remove();onExit();
}
invalidate(true);
}
