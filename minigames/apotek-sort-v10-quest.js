import {attachCanvasMobileUI} from './canvas-mobile-ui-v1.js';
import {getAdaptivePixelRatio} from './display-quality-v1.js';
import {styleInstructions,drawInstruction} from './instruction-ui-v3.js';
import {attachOrientation,gamePoint} from './mobile-orientation-v2.js';
export const PILL_COUNT=60;
export function startApotek(T,renderer,onExit){
const root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#e8e5d9;touch-action:none;overflow:hidden';document.body.append(root);
const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';root.append(cv);
const __julOriBtn=document.createElement('button');__julOriBtn.type='button';__julOriBtn.className='jul-rotate-local';__julOriBtn.hidden=true;__julOriBtn.textContent='▭ Liggande';__julOriBtn.style.cssText='position:absolute;right:12px;bottom:12px;z-index:5;min-width:44px;min-height:44px;padding:6px 11px;border:1px solid #96c2a8;border-radius:10px;background:#244d3bee;color:#fff;font:700 12px system-ui;white-space:nowrap;touch-action:manipulation;cursor:pointer';
const __julOriTip=document.createElement('div');__julOriTip.className='jul-rotate-tip';__julOriTip.setAttribute?.('role','status');__julOriTip.hidden=true;__julOriTip.style.cssText='position:absolute;bottom:62px;right:12px;z-index:5;max-width:80vw;padding:6px 10px;border-radius:8px;background:#244d3bee;color:#fff;font:600 12px system-ui;pointer-events:none';
const __julOriCss=document.createElement('style');__julOriCss.textContent='.jul-rotate-local[hidden],.jul-rotate-tip[hidden]{display:none!important}';
root.append(__julOriCss,__julOriBtn,__julOriTip);
// v4.20: cache the board and repaint only on input, resize or active drop animations.
let activePointer=null,selected=null,tapX=0,tapY=0,drag=null,hover=-1;
let invalidate=()=>{};
__julOriCss.textContent += '.jul-mobile-native.jm-cv-apotek .jm-c-pill,.jul-mobile-native.jm-cv-apotek .jm-c-prompt,.jul-mobile-native.jm-cv-apotek .jm-icon-btn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
const __julOri=attachCanvasMobileUI(root,{id:'apotek',onExit:()=>close(),onOrientationChange:()=>{activePointer=null;drag=null;hover=-1;selected=null;invalidate(true)}});
const screen=cv.getContext('2d',{alpha:false});
const board=document.createElement('canvas'),boardCtx=board.getContext('2d',{alpha:false});
let g=screen,W=1000,H=700,scale=1,ox=0,oy=0,raf=0,closed=false,done=0,counts=[0,0,0],effects=[],last=performance.now(),audio;
let dirty=true,dpr=1,w=0,h=0,messageTimer=0,scheduledDeadline=0,winTimer=0;
const colors=[['#d34c61','#ff9aa3','#9d263e','Röd','●'],['#39986f','#a2e4b7','#216344','Grön','◆'],['#427fc1','#a6d9ff','#24528d','Blå','✚']];
const pills=[];for(let i=0;i<PILL_COUNT;i++){let col=i%3;let row=Math.floor(i/10),column=i%10;pills.push({id:i,c:col,x:244+column*56+(Math.random()-.5)*12,y:420+row*35+(Math.random()-.5)*9,a:(Math.random()-.5)*2.5,sorted:false})}for(let i=PILL_COUNT-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pills[i].c,pills[j].c]=[pills[j].c,pills[i].c]}
const jars=[270,500,730];const contents=[[],[],[]];let message='Dra en tablett till glasburken med samma färg.',messageUntil=0;
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}function fill(x,y,w,h,r,c){rr(x,y,w,h,r);g.fillStyle=c;g.fill()}function grad(x,y,x2,y2,stops){let a=g.createLinearGradient(x,y,x2,y2);for(let [p,c] of stops)a.addColorStop(p,c);return a}function txt(t,x,y,size,c='#25463b',weight=600,align='center'){g.font=weight+' '+size+'px system-ui';g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y)}
function pill(x,y,c,a=0,k=1){let C=colors[c];g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.shadowColor='#44352b55';g.shadowBlur=5;g.shadowOffsetY=3;fill(-21,-10,42,20,10,grad(0,-10,0,10,[[0,C[1]],[.4,C[0]],[1,C[2]]]));g.shadowColor='transparent';g.save();rr(-21,-10,42,20,10);g.clip();g.fillStyle='#fff3';g.fillRect(0,-10,21,20);g.strokeStyle='#ffffff80';g.lineWidth=1;g.beginPath();g.moveTo(0,-9);g.lineTo(0,9);g.stroke();fill(-15,-7,11,3,2,'#ffffff90');g.restore();g.restore()}
function ellipse(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function jar(i){let x=jars[i],C=colors[i],active=hover===i;ellipse(x,354,100,14,'#48382c35');let body=grad(x-86,0,x+86,0,[[0,'#a1c9bf88'],[.08,'#f8ffffb0'],[.22,'#d7f0e52a'],[.75,'#e4f6ed22'],[.94,'#92b9b499'],[1,'#faffffbb']]);fill(x-88,153,176,194,27,body);g.save();rr(x-81,160,162,179,22);g.clip();for(let p of contents[i])pill(x+p.x,p.y,i,p.a,.66);g.restore();fill(x-88,153,176,194,27,grad(x-88,0,x+88,0,[[0,'#fff6'],[.12,'#fff0'],[.8,'#fff0'],[1,'#a8d1c64d']]));rr(x-88,153,176,194,27);g.strokeStyle=active?C[0]:'#87aaa1';g.lineWidth=active?4:2;g.stroke();ellipse(x,155,88,18,'#c7e1d9');ellipse(x,154,77,12,'#648d8277');ellipse(x,150,86,13,'#f4fffa88');g.beginPath();g.ellipse(x,150,86,13,0,0,Math.PI*2);g.strokeStyle='#faffff';g.lineWidth=3;g.stroke();fill(x-72,180,9,119,5,'#ffffff88');fill(x+65,182,5,106,3,'#ffffff66');fill(x-57,212,114,57,9,'#fffdf3ed');fill(x-57,212,114,5,2,C[0]);txt(C[4]+'  '+C[3],x,234,17,C[2],800);txt(counts[i]+' st',x,254,13,'#536b60');if(active){g.strokeStyle=C[0];g.lineWidth=3;g.beginPath();g.ellipse(x,150,94,22,0,0,Math.PI*2);g.stroke()}}
function background(){g.fillStyle=grad(0,0,0,390,[[0,'#f5f2e7'],[1,'#d9e3d8']]);g.fillRect(0,0,1000,700);for(let side of [0,1]){let x=side?822:18;fill(x,85,160,242,5,'#d0d9ce');for(let r=0;r<3;r++){for(let j=0;j<6;j++){let xx=x+8+j*24,yy=98+r*77;fill(xx,yy,19,45,2,['#faf8ed','#e6efe2','#dce7f1'][j%3]);fill(xx,yy+9,19,8,1,['#79a38c','#b2a46e','#7c9cb5'][j%3]);fill(xx+3,yy+23,12,2,1,'#9aa9a0')}fill(x,145+r*77,160,7,2,'#a1b5a5')}}fill(350,82,300,42,8,'#287348');txt('apoteket',500,103,30,'#fff',700);for(let x of [203,797]){for(let j=0;j<14;j++){let a=j*Math.PI/7;ellipse(x+Math.cos(a)*20,104+Math.sin(a)*20,9,9,'#42764d');if(j%3===0)ellipse(x+Math.cos(a)*20,104+Math.sin(a)*20,4,4,'#bc4e4b')}}g.fillStyle=grad(0,345,0,700,[[0,'#d8b98e'],[.5,'#c5a27c'],[1,'#ad8865']]);g.fillRect(0,345,1000,355);for(let i=0;i<22;i++){g.strokeStyle=i%2?'#ffffff10':'#71502e12';g.beginPath();g.moveTo(0,355+i*16);g.bezierCurveTo(300,350+i*16,700,360+i*16,1000,355+i*16);g.stroke()}fill(204,387,592,258,26,'#765d4b44');fill(207,381,586,258,25,grad(0,381,0,639,[[0,'#f8f6e9'],[1,'#d9dcd0']]));rr(218,392,564,236,19);g.strokeStyle='#b8c5b7';g.lineWidth=2;g.stroke();txt('SORTERINGSBRICKA',500,397,11,'#64776b',800)}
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
  if(board.width!==bw)board.width=bw;
  if(board.height!==bh)board.height=bh;
  dirty=true;
 }
 return true;
}
function renderBoard(){
 g=boardCtx;
 try{
  g.setTransform(board.width/W,0,0,board.height/H,0,0);
  background();for(let i=0;i<3;i++)jar(i);for(let p of pills)if(!p.sorted&&p!==drag){if(p===selected){g.beginPath();g.ellipse(p.x,p.y,31,23,0,0,Math.PI*2);g.strokeStyle="#f0bc39";g.lineWidth=4;g.stroke()}pill(p.x,p.y,p.c,p.a);}
 }finally{g=screen}
 dirty=false;
}
function requestDraw(){
 if(closed||raf||document.hidden)return;
 last=performance.now();
 raf=requestAnimationFrame(draw);
}
invalidate=(rebuild=false)=>{if(closed)return;if(rebuild)dirty=true;requestDraw()};
function draw(now){
 raf=0;if(closed||!syncSize())return;
 const dt=Math.max(0,Math.min(.05,(now-last)/1000));
 last=now;
 if(messageUntil&&now>=messageUntil){message='Dra en tablett till glasburken med samma färg.';messageUntil=0;syncMessageTimer()}
 if(dirty)renderBoard();
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#d5dfd4';g.fillRect(0,0,w,h);
 g.translate(ox,oy);g.scale(scale,scale);g.drawImage(board,0,0,W,H);
 for(let e of effects){e.t+=dt;let f=Math.min(1,e.t/.32);pill(e.x+(jars[e.c]-e.x)*f,e.y+(e.endY-e.y)*f,e.c,e.a+f*2,1-f*.34);if(f===1&&!e.landed){e.landed=true;contents[e.c].push({x:e.endX,y:e.endY,a:e.a});dirty=true;}}effects=effects.filter(e=>!e.landed);if(drag)pill(drag.dx,drag.dy,drag.c,drag.a,1.16);if(!__julOri.isMobile()){fill(0,0,1000,63,0,'#244d3b');txt('APOTEKET  ·  Julens sorteringshjälp',20,21,18,'#fff',800,'left');txt(done+' / '+PILL_COUNT+' sorterade',20,44,13,'#e0efe1',600,'left');fill(405,23,425,12,6,'#ffffff35');fill(405,23,425*done/PILL_COUNT,12,6,'#b8e4a8');fill(875,12,108,38,9,'#f7f2e3');txt('Gå ut',929,31,15);}__julOri.update({count:done+' / '+PILL_COUNT,pct:done/PILL_COUNT*100,prompt:message,chips:'<span class="jm-c-chip"><span style="color:#ff8a98">●</span>'+counts[0]+'</span><span class="jm-c-chip"><span style="color:#8be4ad">◆</span>'+counts[1]+'</span><span class="jm-c-chip"><span style="color:#8dc7ff">✚</span>'+counts[2]+'</span>'});if(!__julOri.isMobile())drawInstruction(g,message,{x:500,y:674,w:830,h:38,accent:'#a6d9a8',bg:'#1d4336',size:17});if((effects.length||dirty)&&!closed&&!document.hidden)raf=requestAnimationFrame(draw)}
function syncMessageTimer(){
 if(scheduledDeadline===messageUntil)return;
 clearTimeout(messageTimer);messageTimer=0;scheduledDeadline=messageUntil;
 if(messageUntil)messageTimer=setTimeout(()=>{
  if(closed)return;
  message='Dra en tablett till glasburken med samma färg.';messageUntil=0;scheduledDeadline=0;messageTimer=0;invalidate();
 },Math.max(0,messageUntil-performance.now()));
}
function point(e){syncSize();if(root?.classList?.contains?.('jul-wide-forced')){const p=gamePoint(root,cv,e.clientX,e.clientY);return [(p.x*cv.clientWidth-ox)/scale,(p.y*cv.clientHeight-oy)/scale]}let r=cv.getBoundingClientRect();return [(e.clientX-r.left-ox)/scale,(e.clientY-r.top-oy)/scale]}function target(x,y){return y>122&&y<355?jars.findIndex(j=>Math.abs(x-j)<100):-1}
function sound(ok){const sx=window.__julSfx;if(sx){sx.play(ok?'pill-drop':'ui-error');if(ok&&done%10===0)sx.play('glass-clink',{vol:0.35});return;}if(window.__julAudio?.isMuted?.())return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.setValueAtTime(ok?650:210,audio.currentTime);o.frequency.exponentialRampToValueAtTime(ok?980:140,audio.currentTime+.09);v.gain.setValueAtTime(.035,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+.14)}catch{}}
cv.onpointerdown=e=>{if(activePointer!==null||done===PILL_COUNT)return;let [x,y]=point(e);if(x>875&&y<63){close();return}let i=target(x,y);if(selected&&i>=0){drag=selected;selected=null;activePointer=e.pointerId;tapX=x;tapY=y;cv.onpointerup(e);return}let best=null,score=Infinity,pad=(e.pointerType==='touch'||e.pointerType==='pen')?Math.min(40,13/Math.max(.15,scale)):0;for(let p of pills){if(p.sorted)continue;let dx=x-p.x,dy=y-p.y,xx=dx*Math.cos(p.a)+dy*Math.sin(p.a),yy=-dx*Math.sin(p.a)+dy*Math.cos(p.a);if(Math.abs(xx)<25+pad&&Math.abs(yy)<15+pad&&Math.hypot(dx,dy)<score){score=Math.hypot(dx,dy);best=p}}if(best){drag=best;selected=null;activePointer=e.pointerId;tapX=x;tapY=y;drag.dx=x;drag.dy=y;cv.setPointerCapture(e.pointerId)}};
cv.onpointermove=e=>{if(!drag||activePointer!==e.pointerId)return;[drag.dx,drag.dy]=point(e);hover=target(drag.dx,drag.dy)};
cv.onpointercancel=cv.onlostpointercapture=e=>{if(activePointer!==e.pointerId)return;activePointer=null;drag=null;hover=-1};cv.onpointerup=e=>{if(!drag||activePointer!==e.pointerId)return;let [x,y]=point(e),i=target(x,y),p=drag;drag=null;activePointer=null;hover=-1;if(i<0&&Math.hypot(x-tapX,y-tapY)<Math.max(12,9/Math.max(.15,scale))){selected=p;message='Tryck på burken med samma färg eller dra tabletten.';messageUntil=performance.now()+2400;return}if(i===p.c){p.sorted=true;let n=counts[i]++;done++;effects.push({x,y,c:i,a:p.a,t:0,endX:-51+(n%4)*34+(Math.random()-.5)*8,endY:326-Math.floor(n/4)*16});sound(true);if(done===PILL_COUNT){message='Alla tabletter är sorterade!';messageUntil=0;winTimer=setTimeout(()=>{if(!closed)win()},450)}}else if(i>=0){sound(false);message='Prova burken med samma färg!';messageUntil=performance.now()+1400}};

function win(){window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'apotek'}}));try{localStorage.setItem('juljakten.apoteket.complete','1');}catch{}let panel=document.createElement('div');panel.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#173b3566';let card=document.createElement('div');card.style.cssText='background:#fffaf0;color:#25463b;padding:30px;border-radius:22px;text-align:center;max-width:90%;box-shadow:0 12px 50px #173b3555';card.innerHTML='<div style="font-size:44px;color:#287348">✓</div><h2>Fantastiskt jobbat!</h2><p>Du sorterade alla '+PILL_COUNT+' tabletter. Tack för hjälpen och god jul!</p>';let b=document.createElement('button');b.textContent='Tillbaka till Alfta';b.style.cssText='position:static;background:#287348;color:white;padding:14px 28px;border:0;border-radius:10px;font-weight:bold';b.onclick=close;card.append(b);panel.append(card);root.append(panel)}
// The existing handlers remain authoritative for all pill sorting/hit testing.
// Changes to selection/hover/contents invalidate the cached board; movement alone
// reuses it and draws just the held tablet and falling tablets.
const pointerHandlers=['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture'];
for(const name of pointerHandlers){
 const handler=cv[name];
 cv[name]=e=>{
  if(closed)return;
  const oldDrag=drag,oldSelected=selected,oldHover=hover,oldDone=done,oldMessage=message;
  handler(e);
  if(closed)return;
  syncMessageTimer();
  const changed=oldDrag!==drag||oldSelected!==selected||oldHover!==hover||oldDone!==done;
  if(changed||drag||oldMessage!==message)invalidate(changed);
 };
}
const onSize=()=>invalidate();
const onVisible=()=>{if(!document.hidden)invalidate()};
const observer=typeof ResizeObserver==='function'?new ResizeObserver(onSize):null;
observer?.observe(cv);
window.addEventListener('resize',onSize);
document.addEventListener('fullscreenchange',onSize);
document.addEventListener('webkitfullscreenchange',onSize);
document.addEventListener('visibilitychange',onVisible);
function close(){
 if(closed)return;closed=true;
 cancelAnimationFrame(raf);raf=0;
 clearTimeout(messageTimer);clearTimeout(winTimer);
 observer?.disconnect();
 window.removeEventListener('resize',onSize);
 document.removeEventListener('fullscreenchange',onSize);
 document.removeEventListener('webkitfullscreenchange',onSize);
 document.removeEventListener('visibilitychange',onVisible);
 for(const name of pointerHandlers)cv[name]=null;
 if(activePointer!==null&&cv.hasPointerCapture?.(activePointer))cv.releasePointerCapture(activePointer);
 activePointer=null;selected=null;drag=null;effects.length=0;
 __julOri.dispose();
 if(audio)audio.close().catch(()=>{});
 cv.width=cv.height=board.width=board.height=0;
 root.remove();onExit();
}
invalidate(true);
}
