import {attachCanvasMobileUI} from './canvas-mobile-ui-v1.js';
import {getAdaptivePixelRatio} from './display-quality-v1.js';
import {drawInstruction} from './instruction-ui-v3.js';
import {gamePoint} from './mobile-orientation-v2.js';

// Module-level reusable caches so re-entering Linbageriet never re-decodes images or leaks sprites.
let sharedImpAtlas=null,sharedImpReady=false;
function getImpAtlas(){
 if(typeof Image==='undefined')return null;
 if(!sharedImpAtlas){
  sharedImpAtlas=new Image();
  sharedImpAtlas.decoding='async';
  sharedImpAtlas.onload=()=>{sharedImpReady=true};
  sharedImpAtlas.src=new URL('./assets/bakery-imp-v1.webp',import.meta.url).href;
 }
 return sharedImpAtlas;
}

const IMP_FRAMES=[[68,6,363,447],[543,4,386,444],[1033,49,463,401],[30,474,469,528],[552,475,348,525],[1057,516,440,464]];
const SPRITE_SCALE=2;
const sharedSprites=new Map();
let sharedBgCanvas=null,sharedBasketFront=null,sharedTreeCanvas=null,sharedTrashCanvas=null,sharedClothCanvas=null;

function makeOffscreen(w,h){
 const c=document.createElement('canvas');
 c.width=Math.round(w*SPRITE_SCALE);
 c.height=Math.round(h*SPRITE_SCALE);
 const ctx=c.getContext('2d');
 ctx.scale(SPRITE_SCALE,SPRITE_SCALE);
 return {c,ctx,w,h};
}

function drawRR(g,x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}
function drawLG(g,x,y,X,Y,a,b){const q=g.createLinearGradient(x,y,X,Y);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function drawText(g,t,x,y,size=16,c='#fff3d8',weight=600){g.font=weight+' '+size+'px system-ui';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
function drawEllipse(g,x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill()}
function drawShade(g,x,y,r,a,b){const q=g.createRadialGradient(x-r*.35,y-r*.45,2,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function drawLine(g,x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function drawShadow(g,fn){g.save();g.shadowColor='#26150c66';g.shadowBlur=15;g.shadowOffsetY=8;fn();g.restore()}

function renderObjectVector(g,kind){
 g.shadowColor='#36201355';g.shadowBlur=6;g.shadowOffsetY=4;
 switch(kind){
 case 'roll':drawRR(g,-43,-5,86,10,5,drawLG(g,0,-5,0,5,'#c38b51','#704326'));drawRR(g,-30,-14,60,28,12,drawLG(g,0,-14,0,14,'#f3d4a0','#a76b37'));for(let i=0;i<8;i++){g.beginPath();g.moveTo(-25,-11+i*3);g.bezierCurveTo(-8,-13+i*3,9,-8+i*3,25,-11+i*3);g.strokeStyle='#80502b35';g.lineWidth=.8;g.stroke()}drawLine(g,-25,-9,25,-9,'#fff0c480',2);break;
 case 'whisk':drawRR(g,-6,0,12,39,6,drawLG(g,-6,0,6,0,'#61402c','#d5a26b'));drawRR(g,-7,-3,14,10,3,'#aab8b8');for(let i=0;i<6;i++){let w=5+i*3;g.beginPath();g.moveTo(-2,0);g.bezierCurveTo(-w,-15,-w*1.3,-43,0,-44);g.bezierCurveTo(w*1.3,-43,w,-15,2,0);g.strokeStyle='#657777';g.lineWidth=2.2;g.stroke();g.strokeStyle='#f0f5f2';g.lineWidth=.9;g.stroke()}break;
 case 'spoon':drawRR(g,-5,-4,10,43,5,drawLG(g,-5,0,5,0,'#80502d','#d5a16b'));drawEllipse(g,0,-17,16,23,drawShade(g,0,-17,24,'#edc28a','#956039'));drawEllipse(g,0,-18,11,17,drawShade(g,0,-18,18,'#9b6336','#d8a46c'));g.beginPath();g.ellipse(0,-17,13,20,0,3.4,5.6);g.strokeStyle='#f6d5a5';g.lineWidth=1.5;g.stroke();break;
 case 'flour':drawRR(g,-26,-32,52,64,5,drawLG(g,-26,0,26,0,'#b99b72','#fff1d2'));drawRR(g,-26,-32,52,8,2,'#aa8d64');drawLine(g,-23,-28,23,-28,'#f3dfb7',1);drawLine(g,-20,-23,-20,26,'#a68b6055',1);drawLine(g,20,-23,20,26,'#a68b6055',1);drawRR(g,-22,-7,44,26,3,'#a74e3c');drawText(g,'MJÖL',0,6,12);for(let i=-1;i<=1;i++)drawEllipse(g,i*5,24,2,4,'#b38b4c');break;
 case 'bowl':g.beginPath();g.moveTo(-35,-5);g.bezierCurveTo(-32,32,32,32,35,-5);g.closePath();g.fillStyle=drawLG(g,-35,0,35,18,'#365e62','#a4c7bf');g.fill();drawEllipse(g,0,-5,35,15,'#d8e3dd');drawEllipse(g,0,-5,30,11,drawShade(g,0,-5,32,'#365c60','#82aaa3'));g.beginPath();g.ellipse(0,-5,33,13,0,3.2,5.8);g.strokeStyle='#fff9e9';g.lineWidth=2;g.stroke();break;
 case 'tray':drawRR(g,-43,-27,86,54,7,drawLG(g,-43,-27,43,27,'#e1e5e0','#586765'));drawRR(g,-37,-21,74,42,5,'#43514f');drawRR(g,-33,-17,66,34,4,drawLG(g,0,-17,0,17,'#9ba6a2','#687572'));drawLine(g,-35,-22,35,-22,'#f1f3eb',1.5);drawLine(g,-30,16,30,16,'#aab5af',1);break;
 case 'scraper':drawRR(g,-25,-20,50,43,4,drawLG(g,-25,0,25,0,'#819596','#f2f3e9'));drawLine(g,-22,20,22,20,'#f8faf4',2);drawRR(g,-28,-25,56,12,4,drawLG(g,0,-25,0,-13,'#c3925c','#69432c'));for(let i of [-17,17])drawEllipse(g,i,-19,2,2,'#d5d9d3');break;
 case 'bread':drawEllipse(g,0,0,35,22,drawShade(g,0,0,35,'#f0b968','#88491e'));for(let i=0;i<65;i++){let a=i*2.399,r=Math.sqrt(i/65);drawEllipse(g,Math.cos(a)*30*r,Math.sin(a)*18*r,.7,.5,'#f7d49b66')}for(let i=-1;i<=1;i++){drawLine(g,i*15-5,-9,i*15+5,9,'#79431e',4);drawLine(g,i*15-5,-9,i*15+5,9,'#f4d18c',2)}break;
 case 'cup':drawRR(g,-23,-24,46,49,6,drawLG(g,-23,0,23,0,'#a5c1bd','#e7efdf'));drawEllipse(g,0,-24,23,8,'#607c78');g.strokeStyle='#c9dcd4';g.lineWidth=6;g.strokeRect(22,-12,14,22);for(let i=0;i<4;i++)drawLine(g,-15,-12+i*9,-4,-12+i*9,'#536e69',1);break;
 case 'brush':drawRR(g,-6,-4,12,42,5,'#a46b3c');drawRR(g,-17,-18,34,17,3,'#aab9b6');drawRR(g,-16,-37,32,20,3,'#d7b77d');for(let i=0;i<12;i++)drawLine(g,-14+i*2.5,-35,-14+i*2.5,-19,'#9b794b',.8);break;
 case 'sieve':drawEllipse(g,0,0,29,25,'#aebdb9');drawEllipse(g,0,0,25,21,'#64736e');g.save();g.beginPath();g.ellipse(0,0,24,20,0,0,7);g.clip();for(let i=-25;i<26;i+=4){drawLine(g,i,-24,i,24,'#c7d2ca',.8);drawLine(g,-26,i,26,i,'#c7d2ca',.8)}g.restore();drawRR(g,25,-5,24,10,4,'#aebdb9');break;
 case 'jar':drawRR(g,-19,-24,38,51,7,drawLG(g,-19,0,19,0,'#b4a07d','#f2dfad'));drawRR(g,-21,-30,42,10,3,'#80533b');drawRR(g,-15,-8,30,18,3,'#fff0d3');drawText(g,'SOCKER',0,1,7,'#65432e');break;
 case 'wrapper':drawRR(g,-25,-14,50,28,4,'#a44b43');drawLine(g,-23,-11,22,10,'#e3a18a',2);drawLine(g,-20,9,20,-10,'#773c36',2);break;
 case 'eggshell':g.beginPath();g.moveTo(-22,-7);g.lineTo(-12,-16);g.lineTo(-4,-6);g.lineTo(5,-15);g.lineTo(13,-5);g.lineTo(22,-12);g.quadraticCurveTo(25,24,0,24);g.quadraticCurveTo(-25,22,-22,-7);g.fillStyle=drawShade(g,0,0,26,'#fff3db','#c6a381');g.fill();break;
 case 'stocking':drawRR(g,-13,-30,26,45,5,'#a43e3b');drawEllipse(g,8,15,23,13,'#a43e3b');drawRR(g,-16,-34,32,11,3,'#f4e4cc');break;
 case 'bauble':drawEllipse(g,0,0,19,22,drawShade(g,-6,-8,26,'#a9d9ff','#24528e'));drawRR(g,-5,-27,10,7,2,'#d9b36a');break;
 case 'lantern':drawRR(g,-17,-24,34,48,5,'#554b39');drawRR(g,-12,-17,24,34,3,'#f5cb77');drawRR(g,-3,-8,6,23,2,'#fff0c4');drawEllipse(g,0,-11,3,6,'#fff8df');break;
 case 'bow':drawEllipse(g,-15,0,19,12,'#a93d3b');drawEllipse(g,15,0,19,12,'#b84b42');drawRR(g,-6,-7,12,14,3,'#d46a52');drawLine(g,-4,5,-12,27,'#a93d3b',8);drawLine(g,4,5,12,27,'#b84b42',8);break;
 case 'burnt':drawEllipse(g,0,0,24,16,'#392820');drawEllipse(g,-2,-3,20,12,'#69432b');for(let i=0;i<5;i++)drawLine(g,-15+i*7,-7,-10+i*7,6,'#30241e',3);break;
 case 'treeball':drawEllipse(g,0,1,13,14,drawShade(g,0,0,15,'#f49b87','#9b252d'));drawRR(g,-5,-17,10,5,2,'#d7ad60');drawEllipse(g,-4,-4,3,5,'#ffffff70');break;
 case 'goldball':drawEllipse(g,0,1,13,14,drawShade(g,0,0,15,'#fff2b0','#bd8129'));drawRR(g,-5,-17,10,5,2,'#d7ad60');break;
 case 'paper':g.beginPath();for(let i=0;i<10;i++){let a=i*6.283/10,r=15+(i%3)*4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle='#e8dfcb';g.fill();drawLine(g,-10,-6,9,8,'#b6a58b',2);drawLine(g,7,-9,-3,10,'#c2b49c',2);break;
 case 'dough':drawEllipse(g,0,0,24,17,drawShade(g,0,0,25,'#d9b477','#9e7447'));drawEllipse(g,-7,-5,8,6,'#e8c68b');break;
 case 'wreath':for(let i=0;i<28;i++){let a=i*6.283/28;g.save();g.rotate(a);drawEllipse(g,0,-29,9,17,i%2?'#426b47':'#254d38');g.restore()}for(let i=0;i<7;i++){let a=i*6.283/7;drawEllipse(g,Math.cos(a)*29,Math.sin(a)*29,4,4,'#bd493b')}break;
 case 'star':g.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?13:32;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle=drawShade(g,0,0,32,'#fff0ac','#c58b32');g.fill();break;
 case 'garland':for(let i=0;i<19;i++){let x=-65+i*7,y=18*Math.sin(i/18*Math.PI);drawEllipse(g,x,y,10,7,i%2?'#426b47':'#254d38');if(i%3===0)drawEllipse(g,x,y+5,3,3,'#e5ad55')}break;
 }
}

const SPRITE_BOUNDS={
 garland:{w:176,h:76},
 wreath:{w:116,h:116},
 default:{w:128,h:120},
};
function getSprite(kind){
 let sp=sharedSprites.get(kind);
 if(sp)return sp;
 const b=SPRITE_BOUNDS[kind]||SPRITE_BOUNDS.default;
 const off=makeOffscreen(b.w,b.h);
 off.ctx.save();
 off.ctx.translate(b.w/2,b.h/2);
 renderObjectVector(off.ctx,kind);
 off.ctx.restore();
 sp={c:off.c,w:b.w,h:b.h,hw:b.w/2,hh:b.h/2};
 sharedSprites.set(kind,sp);
 return sp;
}

function ensureStaticCaches(){
 if(!sharedBgCanvas){
  const off=makeOffscreen(1000,700),g=off.ctx;
  g.fillStyle=drawLG(g,0,0,0,700,'#d8c0a0','#8b593b');g.fillRect(0,0,1000,700);
  for(let i=0;i<14;i++)drawRR(g,i*74,75,70,230,2,i%2?'#c5ad8b':'#d0b899');
  drawRR(g,365,85,270,140,8,'#63442e');
  drawRR(g,374,94,252,122,4,drawLG(g,0,94,0,216,'#233c55','#7594a1'));
  for(let x of [65,715]){drawShadow(g,()=>drawRR(g,x,100,220,195,8,'#694831'));drawRR(g,x+8,108,204,179,4,'#4e3829');drawRR(g,x+8,211,204,8,2,'#a3784c');drawRR(g,x+8,285,204,8,2,'#a3784c')}
  g.fillStyle=drawLG(g,0,300,0,550,'#d3a875','#a46c40');g.fillRect(0,300,1000,245);
  for(let i=0;i<24;i++)drawLine(g,0,304+i*10,1000,304+i*10,'#754a2c25',1);
  drawRR(g,0,539,1000,13,2,'#70472d');
  g.fillStyle=drawLG(g,0,552,0,700,'#ad9a81','#75634e');g.fillRect(0,552,1000,148);
  for(let i=0;i<12;i++)drawLine(g,500+(i-6)*55,552,(i-6)*140+500,700,'#66584655',1);
  drawLine(g,0,610,1000,610,'#66584655',1);
  // Bread basket shadow + rear rim
  drawShadow(g,()=>drawEllipse(g,500,270,99,29,'#79502e'));
  drawEllipse(g,500,252,99,25,'#a87540');
  drawEllipse(g,500,252,90,19,'#50331f');
  sharedBgCanvas=off.c;
 }
 if(!sharedBasketFront){
  const off=makeOffscreen(220,70),g=off.ctx;
  g.save();g.translate(-390,-245);
  g.save();g.beginPath();g.moveTo(401,252);g.quadraticCurveTo(500,285,599,252);g.lineTo(583,282);g.quadraticCurveTo(500,305,417,282);g.closePath();g.clip();
  g.fillStyle=drawLG(g,0,252,0,295,'#d7ad6d','#986334');g.fillRect(400,250,200,50);
  for(let y=252;y<300;y+=5){drawLine(g,400,y,600,y,'#754923',1.4);for(let x=400;x<600;x+=10)drawLine(g,x+(y%10),y,x+4+(y%10),y+5,'#efd098',2)}
  g.restore();
  g.beginPath();g.ellipse(500,252,98,25,0,0,Math.PI);g.strokeStyle='#e3b97b';g.lineWidth=5;g.stroke();
  g.restore();
  sharedBasketFront=off.c;
 }
 if(!sharedTrashCanvas){
  const off=makeOffscreen(110,110),g=off.ctx;
  g.save();g.translate(-835,-535);
  drawRR(g,852,557,76,76,8,drawLG(g,852,0,928,0,'#607b70','#354d45'));
  drawEllipse(g,890,558,40,11,'#273b35');
  drawText(g,'SKRÄP',890,601,12);
  g.restore();
  sharedTrashCanvas=off.c;
 }
 if(!sharedTreeCanvas){
  const off=makeOffscreen(230,285),g=off.ctx;
  g.save();g.translate(-760,-295);
  drawShadow(g,()=>drawEllipse(g,875,542,89,13,'#60432e55'));
  drawRR(g,852,509,46,33,5,'#9b6540');
  drawRR(g,869,477,12,43,3,'#765033');
  for(let j=0;j<6;j++){
   let y=328+j*30,w=25+j*13;
   g.beginPath();g.moveTo(875,y-20);g.bezierCurveTo(875-w*.35,y+12,875-w*.8,y+30,875-w,y+35);g.quadraticCurveTo(875,y+49,875+w,y+35);g.bezierCurveTo(875+w*.8,y+30,875+w*.35,y+12,875,y-20);
   g.fillStyle=drawLG(g,875-w,y,875+w,y+35,'#527951','#173f32');g.fill();
   for(let k=0;k<12;k++){let x=875-w*.8+k*w*1.6/11;drawLine(g,x,y+30,x+(x-875)*.09,y+38,'#72926766',1.4)}
  }
  g.restore();
  sharedTreeCanvas=off.c;
 }
 if(!sharedClothCanvas){
  const off=makeOffscreen(110,90),g=off.ctx;
  g.save();g.translate(55,45);g.rotate(-.16);
  drawShadow(g,()=>drawRR(g,-29,-20,58,40,7,drawLG(g,0,-20,0,20,'#a6c8bc','#538879')));
  for(let i=0;i<6;i++)drawLine(g,-23,-15+i*6,23,-15+i*6,'#e2f1e655',1);
  g.restore();
  sharedClothCanvas=off.c;
 }
}

const STAGE_LABELS=['Ordna','Torka','Städa','Pynta'];
const STAGE_BADGES=['1 Ordna','2 Torka','3 Städa','4 Pynta','Klart!'];
const STAGE_PROMPTS=['Dra sakerna till rätt plats.','Dra trasan över allt mjöl.','Släng skräpet i papperskorgen.','Sätt tillbaka julpyntet.','God jul! Bageriet är räddat!'];
const TRASH_LABELS={paper:'Papper',burnt:'Bränt bröd',wrapper:'Förpackning',eggshell:'Äggskal'};

export function startLin(T,renderer,onExit){
 ensureStaticCaches();
 const impAtlas=getImpAtlas();

 const root=document.createElement('div');
 root.style.cssText='position:fixed;inset:0;z-index:110;background:#30251e;touch-action:none';
 document.body.append(root);
 const cv=document.createElement('canvas');
 cv.style.cssText='width:100%;height:100%;touch-action:none;display:block';
 root.append(cv);

 const __julOriBtn=document.createElement('button');__julOriBtn.type='button';__julOriBtn.className='jul-rotate-local';__julOriBtn.hidden=true;__julOriBtn.textContent='▭ Liggande';__julOriBtn.style.cssText='position:absolute;right:12px;bottom:12px;z-index:5;min-width:44px;min-height:44px;padding:6px 11px;border:1px solid #efc88d;border-radius:10px;background:#402c23ee;color:#fff3d8;font:700 12px system-ui;white-space:nowrap;touch-action:manipulation;cursor:pointer';
 const __julOriTip=document.createElement('div');__julOriTip.className='jul-rotate-tip';__julOriTip.setAttribute('role','status');__julOriTip.hidden=true;__julOriTip.style.cssText='position:absolute;bottom:62px;right:12px;z-index:5;max-width:80vw;padding:6px 10px;border-radius:8px;background:#402c23ee;color:#fff3d8;font:600 12px system-ui;pointer-events:none';
 // Disable expensive per-frame GPU backdrop-filter blurs over Linbageriet's live canvas on mobile.
 const __julOriCss=document.createElement('style');
 __julOriCss.textContent='.jul-rotate-local[hidden],.jul-rotate-tip[hidden]{display:none!important}.jul-mobile-native.jm-cv-lin .jm-c-pill,.jul-mobile-native.jm-cv-lin .jm-c-prompt,.jul-mobile-native.jm-cv-lin .jm-icon-btn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.jul-mobile-native.jm-cv-lin .jm-c-pill,.jul-mobile-native.jm-cv-lin .jm-c-prompt{background:rgba(52,35,27,.95)!important}';
 root.append(__julOriCss,__julOriBtn,__julOriTip);

 let activePointer=null,drag=null,brush=null;
 let cssW=0,cssH=0,dpr=1,scale=1,ox=0,oy=0,sizeDirty=true;
 const syncSize=()=>{
  const w=cv.clientWidth||window.innerWidth||1000,h=cv.clientHeight||window.innerHeight||700;
  const nextDpr=getAdaptivePixelRatio({kind:'2d'});
  if(w===cssW&&h===cssH&&nextDpr===dpr&&!sizeDirty)return;
  cssW=w;cssH=h;dpr=nextDpr;sizeDirty=false;
  const bw=Math.max(1,Math.round(w*dpr)),bh=Math.max(1,Math.round(h*dpr));
  if(cv.width!==bw)cv.width=bw;
  if(cv.height!==bh)cv.height=bh;
  scale=Math.min(w/1000,h/700);
  ox=(w-1000*scale)/2;
  oy=(h-700*scale)/2;
 };

 const __julOri=attachCanvasMobileUI(root,{id:'lin',onExit:()=>close(),onOrientationChange:()=>{activePointer=null;if(drag){drag.x=drag.sx;drag.y=drag.sy}drag=null;brush=null;sizeDirty=true;syncSize()}});
 const g=cv.getContext('2d',{alpha:false});
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{sizeDirty=true;syncSize()}):null;
 ro?.observe(cv);
 syncSize();

 let raf=0,stage=0,closed=false,audio=null,finish=0;
 let intro=true,introStart=null,elapsed=0,lastBrushSfx=0;
 const items=[],dust=[];
 const stageItems=[[],[],[],[]];
 const stageDone=[0,0,0,0];
 const basketItems=[];
 let doneDustCount=0;
 let seed=42;
 function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}

 const defs=[['Kavel','roll',108,165,330,365],['Visp','whisk',175,165,560,420],['Slev','spoon',242,165,710,350],['Mjöl','flour',755,165,185,420],['Skål','bowl',890,165,445,335],['Plåt','tray',820,244,805,470],['Degskrapa','scraper',175,244,620,340],['Mått','cup',755,244,105,365],['Pensel','brush',108,244,400,465],['Sikt','sieve',242,244,895,365],['Burk','jar',890,244,570,490]];
 defs.forEach(([name,kind,tx,ty,x,y])=>items.push({name,kind,tx,ty,x,y,angle:(rand()-.5)*1.5,done:false,stage:0,idx:items.length}));
 for(let i=0;i<5;i++)items.push({name:'Bröd',kind:'bread',tx:500,ty:265,x:145+i*165,y:510+(i%2)*-35,angle:(rand()-.5)*1.6,stage:0,done:false,basket:true,idx:items.length});
 for(let i=0;i<8;i++)items.push({name:'Skräp',kind:['paper','burnt','wrapper','eggshell'][i%4],x:65+i*100,y:575+rand()*28,tx:890,ty:590,angle:rand()*2,stage:2,done:false,idx:items.length});
 [['Krans','wreath',325,150,240,420],['Julstjärna','star',500,140,440,440],['Girlang','garland',500,91,680,430],['Julstrumpa','stocking',325,245,125,480],['Julgranskula','bauble',570,135,565,480],['Ljuslykta','lantern',675,245,650,505],['Julrosett','bow',675,150,360,490]].forEach(([name,kind,tx,ty,x,y])=>items.push({name,kind,tx,ty,x,y,angle:.4,stage:3,done:false,idx:items.length}));
 [['Toppstjärna','star',875,320,100,365],['Röd kula','treeball',855,375,180,365],['Guldkula','goldball',900,398,260,365],['Röd kula','treeball',835,435,340,365],['Guldkula','goldball',875,455,420,365],['Röd kula','treeball',925,465,500,365],['Guldkula','goldball',850,495,580,365]].forEach(([name,kind,tx,ty,x,y])=>items.push({name,kind,tx,ty,x,y,angle:0,stage:3,done:false,tree:true,idx:items.length}));
 const introDecos=[];
 for(let it of items){
  stageItems[it.stage].push(it);
  if(it.basket)basketItems.push(it);
  if(it.stage===3&&!it.tree)introDecos.push(it);
 }

 // Spatial grid + offscreen flour layer canvas (replaces 2,610 per-frame ellipse calls with 1 drawImage!)
 const FLOUR_Y0=290,FLOUR_H=260,CELL=40,GRID_W=25,GRID_H=7;
 const dustGrid=Array.from({length:GRID_W*GRID_H},()=>[]);
 for(let j=0;j<18;j++){
  let cx=65+rand()*870,cy=335+rand()*175;
  for(let i=0;i<145;i++){
   let a=rand()*6.283,r=Math.sqrt(rand());
   const px=cx+Math.cos(a)*r*65,py=cy+Math.sin(a)*r*35;
   const d={x:px,y:py,r:.6+rand()*3.5,a:.25+rand()*.65,done:false,remaining:1};
   dust.push(d);
   const gx=Math.max(0,Math.min(GRID_W-1,Math.floor(px/CELL)));
   const gy=Math.max(0,Math.min(GRID_H-1,Math.floor((py-FLOUR_Y0)/CELL)));
   dustGrid[gy*GRID_W+gx].push(d);
  }
 }
 const flourOff=makeOffscreen(1000,FLOUR_H);
 const flourCv=flourOff.c,fg=flourOff.ctx;
 function paintFlourRect(x0,y0,x1,y1){
  const rx0=Math.max(0,Math.floor(x0)),ry0=Math.max(FLOUR_Y0,Math.floor(y0));
  const rx1=Math.min(1000,Math.ceil(x1)),ry1=Math.min(FLOUR_Y0+FLOUR_H,Math.ceil(y1));
  if(rx1<=rx0||ry1<=ry0)return;
  fg.save();
  fg.clearRect(rx0,ry0-FLOUR_Y0,rx1-rx0,ry1-ry0);
  fg.beginPath();fg.rect(rx0,ry0-FLOUR_Y0,rx1-rx0,ry1-ry0);fg.clip();
  fg.fillStyle='#fff5dc';
  const gx0=Math.max(0,Math.floor((rx0-5)/CELL)),gx1=Math.min(GRID_W-1,Math.floor((rx1+5)/CELL));
  const gy0=Math.max(0,Math.floor((ry0-5-FLOUR_Y0)/CELL)),gy1=Math.min(GRID_H-1,Math.floor((ry1+5-FLOUR_Y0)/CELL));
  for(let gy=gy0;gy<=gy1;gy++){
   for(let gx=gx0;gx<=gx1;gx++){
    const bucket=dustGrid[gy*GRID_W+gx];
    for(let i=0;i<bucket.length;i++){
     const d=bucket[i];
     if(d.done)continue;
     if(d.x+d.r<rx0||d.x-d.r>rx1||d.y+d.r<ry0||d.y-d.r>ry1)continue;
     fg.globalAlpha=d.a*(d.remaining>0?d.remaining:0);
     fg.beginPath();
     fg.ellipse(d.x,d.y-FLOUR_Y0,d.r,d.r*.65,0,0,7);
     fg.fill();
    }
   }
  }
  fg.restore();
 }
 paintFlourRect(0,FLOUR_Y0,1000,FLOUR_Y0+FLOUR_H);

 let cueIndex=0,noiseBuffer=null;
 const cues=[];for(let i=0;i<15;i++)cues.push([.2+i*.43,'step']);for(let i=0;i<16;i++)cues.push([1.55+i*.19,i%3===0?'metal':'wood']);cues.push([3.1,'flour'],[3.8,'flour'],[4.55,'bells'],[4.95,'paper'],[5.35,'bells'],[5.65,'laugh'],[6.1,'laugh'],[6.48,'laugh']);cues.sort((a,b)=>a[0]-b[0]);
 function ensureIntroAudio(){
  if(closed||window.__julAudio?.isMuted?.())return null;
  try{
   if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   return audio;
  }catch{return null}
 }
 function unlockIntro(){if(intro)ensureIntroAudio()}
 root.addEventListener('pointerdown',unlockIntro,{capture:true});
 function fx(kind){
  if(window.__julAudio?.isMuted?.())return;
  const ctxA=ensureIntroAudio();
  if(!ctxA||ctxA.state!=='running')return;
  let now=ctxA.currentTime;
  function tone(f,end,d,vol,offset=0,type='sine'){let a=now+offset,o=ctxA.createOscillator(),v=ctxA.createGain();o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+d);v.gain.setValueAtTime(.0001,a);v.gain.linearRampToValueAtTime(vol,a+.009);v.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(v);v.connect(ctxA.destination);o.start(a);o.stop(a+d+.01)}
  function noise(d,vol,f,offset=0,type='bandpass'){if(!noiseBuffer){noiseBuffer=ctxA.createBuffer(1,ctxA.sampleRate,ctxA.sampleRate);let b=noiseBuffer.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}let a=now+offset,n=ctxA.createBufferSource(),filter=ctxA.createBiquadFilter(),v=ctxA.createGain();n.buffer=noiseBuffer;filter.type=type;filter.frequency.value=f;filter.Q.value=.8;v.gain.setValueAtTime(vol,a);v.gain.exponentialRampToValueAtTime(.0001,a+d);n.connect(filter);filter.connect(v);v.connect(ctxA.destination);n.start(a);n.stop(a+d)}
  if(kind==='step'){tone(95,48,.09,.055);noise(.075,.035,550)}else if(kind==='wood'){tone(310,130,.09,.065,0,'triangle');noise(.12,.06,1100);tone(220,100,.07,.035,.075,'triangle')}else if(kind==='metal'){[580,913,1480,2130].forEach((f,i)=>tone(f,f*.94,.32-i*.045,.026,0));noise(.13,.06,2800)}else if(kind==='flour'){noise(.48,.085,950,0,'lowpass');tone(100,50,.12,.035)}else if(kind==='paper'){noise(.19,.07,2100);noise(.14,.045,3100,.12)}else if(kind==='bells'){[1047,1568,1319,2093].forEach((f,i)=>tone(f,f*.998,.32,.035,i*.055))}else if(kind==='laugh'){let o=ctxA.createOscillator(),v=ctxA.createGain(),f=ctxA.createBiquadFilter();o.type='triangle';f.type='bandpass';f.frequency.value=720;f.Q.value=1.1;o.frequency.setValueAtTime(235,now);o.frequency.linearRampToValueAtTime(285,now+.07);o.frequency.exponentialRampToValueAtTime(165,now+.25);v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(.13,now+.035);v.gain.exponentialRampToValueAtTime(.001,now+.25);o.connect(f);f.connect(v);v.connect(ctxA.destination);o.start(now);o.stop(now+.26);noise(.12,.025,1000)}
 }
 function sound(good=true){
  const sx=window.__julSfx;
  if(sx){sx.play(good?(stage===1?'brush-sweep':stage===2?'paper-slide':stage===3?'fairy-lights':'wood-knock'):'ui-error');return;}
  if(window.__julAudio?.isMuted?.())return;
  const ctxA=ensureIntroAudio();if(!ctxA)return;
  try{let o=ctxA.createOscillator(),v=ctxA.createGain();o.type='sine';o.frequency.setValueAtTime(good?520:160,ctxA.currentTime);o.frequency.exponentialRampToValueAtTime(good?780:110,ctxA.currentTime+.1);v.gain.setValueAtTime(.035,ctxA.currentTime);v.gain.exponentialRampToValueAtTime(.001,ctxA.currentTime+.14);o.connect(v);v.connect(ctxA.destination);o.start();o.stop(ctxA.currentTime+.15)}catch{}
 }

 function obj(kind,x,y,a=0,k=1){
  const sp=getSprite(kind);
  if(a===0&&k===1){
   g.drawImage(sp.c,x-sp.hw,y-sp.hh,sp.w,sp.h);
   return;
  }
  g.save();
  g.translate(x,y);
  if(a!==0)g.rotate(a);
  if(k!==1)g.scale(k,k);
  g.drawImage(sp.c,-sp.hw,-sp.hh,sp.w,sp.h);
  g.restore();
 }
 function slot(it){
  if(it.basket)return;
  if(it.tree&&it.kind!=='star'){
   g.globalAlpha=.55;drawEllipse(g,it.tx,it.ty,12,13,'#d9e5d4');g.globalAlpha=1;return;
  }
  g.globalAlpha=.22;obj(it.kind,it.tx,it.ty,0,it.stage===3?.8:.68);g.globalAlpha=1;
  if(it.stage===0)drawText(g,it.name,it.tx,it.ty+32,10,'#ead8ba');
 }
 function advance(){
  if((stage===0&&stageDone[0]>=stageItems[0].length)||(stage===1&&doneDustCount>=dust.length)||(stage===2&&stageDone[2]>=stageItems[2].length)||(stage===3&&stageDone[3]>=stageItems[3].length)){
   stage++;brush=null;drag=null;activePointer=null;sound();
   if(stage===4){finish=performance.now();window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'lin'}}));}
  }
 }
 function clean(x,y){
  const R2=27*27;
  const gx0=Math.max(0,Math.floor((x-28)/CELL)),gx1=Math.min(GRID_W-1,Math.floor((x+28)/CELL));
  const gy0=Math.max(0,Math.floor((y-28-FLOUR_Y0)/CELL)),gy1=Math.min(GRID_H-1,Math.floor((y+28-FLOUR_Y0)/CELL));
  let touched=false,cleared=0;
  for(let gy=gy0;gy<=gy1;gy++){
   for(let gx=gx0;gx<=gx1;gx++){
    const bucket=dustGrid[gy*GRID_W+gx];
    for(let i=0;i<bucket.length;i++){
     const d=bucket[i];
     if(d.done)continue;
     const dx=d.x-x,dy=d.y-y;
     if(dx*dx+dy*dy<R2){
      touched=true;
      d.remaining-=.34;
      if(d.remaining<=0){d.done=true;doneDustCount++;cleared++}
     }
    }
   }
  }
  if(touched){
   paintFlourRect(x-33,y-33,x+33,y+33);
   if(cleared){
    const now=performance.now();
    if(now-lastBrushSfx>=110&&rand()<.22){lastBrushSfx=now;sound()}
    if(doneDustCount>=dust.length)advance();
   }
  }
 }

 function fallbackImp(x,y,t){g.save();g.translate(x,y);let swing=Math.sin(t*13),reach=Math.sin(t*8);drawEllipse(g,0,108,49,10,'#39251e55');for(let side of [-1,1]){g.save();g.translate(side*20,53);g.rotate(side*swing*.48);drawRR(g,-10,0,20,45,9,'#688b36');drawEllipse(g,side*7,45,20,9,'#9bb64b');g.restore()}drawEllipse(g,0,18,42,58,drawShade(g,0,18,57,'#c6493b','#7e2528'));drawRR(g,-37,40,74,13,5,'#f4e7cf');drawRR(g,-32,-12,64,12,5,'#f4e7cf');for(let side of [-1,1]){g.save();g.translate(side*32,-1);g.rotate(side*(1.1+reach*.75));drawRR(g,-10,0,20,48,9,'#ad352e');drawRR(g,-11,34,22,10,4,'#f5e6cf');drawEllipse(g,0,50,12,16,'#92b54c');for(let j=0;j<3;j++)drawEllipse(g,-9+j*9,58,4,9,'#a5c65a');g.restore()}drawEllipse(g,0,-48,36,39,drawShade(g,0,-48,42,'#c4d96b','#688b35'));drawEllipse(g,-30,-43,12,15,'#89a942');drawEllipse(g,30,-43,12,15,'#89a942');for(let side of [-1,1]){drawEllipse(g,side*13,-54,11,8,'#f7e28b');drawEllipse(g,side*11,-53,3,5,'#3b3020');drawLine(g,side*23,-65,side*4,-59,'#425d28',5)}drawEllipse(g,0,-43,8,5,'#688832');g.beginPath();g.moveTo(-21,-33);g.quadraticCurveTo(0,-12,23,-35);g.strokeStyle='#405527';g.lineWidth=3;g.stroke();g.beginPath();g.moveTo(-34,-72);g.quadraticCurveTo(-15,-121,33,-106);g.lineTo(39,-72);g.closePath();g.fillStyle='#bd3d34';g.fill();drawRR(g,-37,-80,76,13,6,'#fff0d6');drawEllipse(g,33,-106,10,10,'#fff0d6');g.restore()}
 function impScene(t){
  const smooth=(a,b,u)=>{u=Math.max(0,Math.min(1,u));return a+(b-a)*u*u*(3-2*u)};
  if(t<.9)return {x:smooth(-120,145,t/.9),pose:Math.floor(t*7)%2,bob:Math.abs(Math.sin(t*12))*5};
  if(t<1.6)return {x:smooth(145,260,(t-.9)/.7),pose:Math.floor(t*7)%2,bob:Math.abs(Math.sin(t*12))*4};
  if(t<2.10)return {x:260,pose:2,bob:0};
  if(t<2.6)return {x:260,pose:3,bob:Math.sin((t-2.1)*Math.PI/.5)*14};
  if(t<3.45)return {x:smooth(260,495,(t-2.6)/.85),pose:Math.floor(t*8)%2,bob:Math.abs(Math.sin(t*14))*6};
  if(t<3.9)return {x:495,pose:2,bob:0};
  if(t<4.4)return {x:495,pose:3,bob:Math.sin((t-3.9)*Math.PI/.5)*14};
  if(t<5.05)return {x:smooth(495,715,(t-4.4)/.65),pose:Math.floor(t*8)%2,bob:Math.abs(Math.sin(t*14))*6};
  if(t<5.55)return {x:715,pose:4,bob:0};
  return {x:smooth(715,1160,(t-5.55)/1.25),pose:Math.floor(t*10)%2?5:1,bob:Math.abs(Math.sin(t*17))*9};
 }
 function grinch(x,y,t){
  if(!sharedImpReady||!impAtlas){fallbackImp(x,y,t);return}
  let p=impScene(t),[sx,sy,sw,sh]=IMP_FRAMES[p.pose],h=[224,224,201,246,237,220][p.pose],w=h*sw/sh,foot=486-p.bob;
  g.globalAlpha=.8;drawEllipse(g,p.x,489,48-p.bob*.7,8,'#51321f55');g.globalAlpha=1;
  g.save();g.translate(p.x,foot);if(p.pose===3)g.rotate(.025*Math.sin(t*12));g.drawImage(impAtlas,sx,sy,sw,sh,-w*.5,-h,w,h);g.restore();
 }

 const startGameCta={label:'Rädda bageriet!',onClick:()=>{intro=false;if(audio){try{audio.close().catch(()=>{})}catch{}audio=null;noiseBuffer=null;}sound()}};
 const finishGameCta={label:'Tillbaka till Alfta',onClick:()=>close()};
 let lastHudKey='';

 function draw(t){
  if(closed)return;
  if(introStart===null)introStart=t;
  elapsed=(t-introStart)/1000;
  if(intro){while(cueIndex<cues.length&&cues[cueIndex][0]<=elapsed){let cue=cues[cueIndex++];if(elapsed-cue[0]<.25)fx(cue[1])}}
  if(sizeDirty)syncSize();

  g.setTransform(dpr,0,0,dpr,0,0);
  g.fillStyle='#30251e';
  g.fillRect(0,0,cssW,cssH);
  g.translate(ox,oy);
  g.scale(scale,scale);
  g.save();
  g.beginPath();g.rect(0,0,1000,700);g.clip();

  // 1) Pre-rendered static bakery room, shelves, counter, floor, and rear bread basket (1 drawImage!)
  g.drawImage(sharedBgCanvas,0,0,1000,700);

  // 2) Batched window snow (1 path fill instead of 55 separate paths!) + window mullions
  g.save();g.beginPath();g.rect(374,94,252,122);g.clip();
  g.fillStyle='#eef5f3bb';
  g.beginPath();
  for(let i=0;i<55;i++){
   let z=(i%5)*.25,r=1+z;
   let sx=374+(i*79+t*.003*(1+z))%252,sy=94+(i*37+t*.012*(1+z))%122;
   g.moveTo(sx+r,sy);g.arc(sx,sy,r,0,6.2832);
  }
  g.fill();
  g.restore();
  drawRR(g,496,94,7,122,0,'#9c7953');
  drawRR(g,374,152,252,6,0,'#9c7953');

  // 3) Stage-specific static props (cached trash bin & Christmas tree)
  if(stage===2)g.drawImage(sharedTrashCanvas,835,535,110,110);
  if(stage>=3){
   g.drawImage(sharedTreeCanvas,760,295,230,285);
   if(stage===4){
    g.fillStyle='#ffd77b44';g.beginPath();
    for(let j=0;j<22;j++){let y=360+j*7,x=875+Math.sin(j*2.1)*(y-320)*.37;g.moveTo(x+7,y);g.arc(x,y,7,0,6.2832)}
    g.fill();
    g.fillStyle='#fff0a3';g.beginPath();
    for(let j=0;j<22;j++){let y=360+j*7,x=875+Math.sin(j*2.1)*(y-320)*.37;g.moveTo(x+2.5,y);g.ellipse(x,y,2.5,3,0,0,6.2832)}
    g.fill();
   }
  }

  // 4) Target slots & placed items
  for(let i=0;i<items.length;i++){
   const it=items[i];
   if(!intro&&it.stage===stage&&!it.done&&it.stage!==2)slot(it);
   if(it.done&&it.stage!==2&&!it.basket){
    if(!it.tree&&(it.kind==='star'||it.kind==='bauble'))drawLine(g,it.tx,95,it.tx,it.ty-20,'#d7b477',1.5);
    obj(it.kind,it.tx,it.ty,0,it.stage===3?.8:.68);
   }
  }

  // 5) Stored loaves occluded by cached woven bread basket front
  let storedCount=0;
  for(let i=0;i<basketItems.length;i++){
   if(basketItems[i].done){
    obj('bread',442+storedCount*29,245+(storedCount%2)*7,(storedCount-2)*.22,.72);
    storedCount++;
   }
  }
  g.drawImage(sharedBasketFront,390,245,220,70);
  if(stage===0){drawRR(g,438,285,124,23,6,'#493326');drawText(g,'Brödkorg '+storedCount+'/5',500,296,14,'#fff3d8',700)}

  // 6) Cached flour dust layer (1 drawImage instead of 2,610 per-frame ellipses!)
  if(doneDustCount<dust.length){
   if(!intro||elapsed>=4.5){
    g.drawImage(flourCv,0,FLOUR_Y0,1000,FLOUR_H);
   }else if(elapsed>3.1){
    const revealW=Math.min(1000,((elapsed-3.1)/1.4)*1000);
    if(revealW>1){
     g.save();g.beginPath();g.rect(0,FLOUR_Y0,revealW,FLOUR_H);g.clip();
     g.drawImage(flourCv,0,FLOUR_Y0,1000,FLOUR_H);
     g.restore();
    }
   }
  }

  // 7) Active movable items
  const curStageItems=stage<4?stageItems[stage]:null;
  if(curStageItems){
   for(let i=0;i<curStageItems.length;i++){
    const it=curStageItems[i];
    if(it.done||it===drag)continue;
    if(!intro){obj(it.kind,it.x,it.y,it.angle)}
    else{let delay=1.98+it.idx*.14,p=Math.max(0,Math.min(1,(elapsed-delay)/.85));obj(it.kind,it.tx+(it.x-it.tx)*p,it.ty+(it.y-it.ty)*p-55*Math.sin(p*Math.PI),it.angle*p+Math.sin(p*Math.PI)*2,.68+.32*p)}
   }
  }
  if(intro&&elapsed<6.8){
   for(let i=0;i<introDecos.length;i++){
    const it=introDecos[i];
    let p=Math.max(0,Math.min(1,(elapsed-4.1-(it.idx%7)*.13)/.8));
    obj(it.kind,it.tx+(it.x-it.tx)*p,it.ty+(it.y-it.ty)*p-35*Math.sin(p*Math.PI),p*.8,.8);
   }
   if(elapsed>4.5){
    const trashList=stageItems[2];
    for(let i=0;i<trashList.length;i++){const it=trashList[i];obj(it.kind,it.x,it.y,it.angle)}
   }
   let gx=elapsed<.9?-90+elapsed*250:elapsed<4.8?135+(elapsed-.9)*165:780+(elapsed-4.8)*180;
   grinch(gx,380+Math.sin(elapsed*12)*7,elapsed);
  }
  if(stage===2){
   const trashList=stageItems[2];
   for(let i=0;i<trashList.length;i++){
    const it=trashList[i];
    if(!it.done&&it!==drag){drawRR(g,it.x-36,it.y+23,72,17,5,'#493326');drawText(g,TRASH_LABELS[it.kind],it.x,it.y+31,10,'#fff3d8')}
   }
  }
  if(drag)obj(drag.kind,drag.x,drag.y,drag.angle*.2,1.08);
  if(stage===1){
   const px=brush?brush.x:940,py=brush?brush.y:480;
   g.drawImage(sharedClothCanvas,px-55,py-45,110,90);
  }
  if(stage===4){
   g.fillStyle='#ffcf6430';g.beginPath();
   for(let i=0;i<26;i++){let x=375+i*10,y=83+10*Math.sin(i/25*Math.PI);g.moveTo(x+9,y);g.arc(x,y,9,0,6.2832)}
   g.fill();
   for(let i=0;i<26;i++){let x=375+i*10,y=83+10*Math.sin(i/25*Math.PI);drawEllipse(g,x,y,3,5,i%2?'#ffd88a':'#eab65d')}
   g.fillStyle='#ffc86b13';g.fillRect(0,75,1000,575);
  }

  // 8) HUD (zero per-frame .filter() allocations; throttled mobile DOM sync)
  const isMob=__julOri.isMobile();
  const stageTotal=stage<4?stageItems[stage].length:1;
  const pct=intro?0:stage===1?Math.round(doneDustCount/Math.max(1,dust.length)*100):stage===4?100:Math.round(stageDone[stage]/Math.max(1,stageTotal)*100);
  const count=stage===1?pct+' %':stage===4?'Klart!':stageDone[stage]+' / '+stageTotal;
  if(!isMob){
   drawRR(g,0,0,1000,74,0,'#402c23');drawText(g,'Linbageriet',112,25,24);drawText(g,'Grinchens bagerikaos',112,51,13);
   for(let i=0;i<4;i++){drawRR(g,250+i*132,16,120,40,9,i<stage?'#64815b':i===stage?'#f0d39a':'#66503c');drawText(g,STAGE_LABELS[i],310+i*132,36,15,i===stage?'#513725':'#fff1d8')}
   drawRR(g,907,16,77,40,8,'#f3e3c4');drawText(g,'Gå ut',945,36,14,'#513725');drawText(g,count,835,36,17);
  }
  const msg=intro?(elapsed<1.65?'Åh nej! Grinchen är i bageriet!':elapsed<4.4?'Akta! Han stökar till allt!':elapsed<5.55?'Vilket kaos!':elapsed<6.8?'Vi måste rädda bageriet!':''):STAGE_PROMPTS[stage];
  const ctaKind=(intro&&elapsed>=6.8)?1:(finish&&t-finish>900)?2:0;
  const hudKey=`${intro?1:0}|${stage}|${pct}|${count}|${msg}|${ctaKind}`;
  if(hudKey!==lastHudKey){
   lastHudKey=hudKey;
   __julOri.update({
    stage:intro?'Intro':STAGE_BADGES[stage],
    count:intro?'':count,
    pct,
    prompt:msg,
    cta:ctaKind===1?startGameCta:ctaKind===2?finishGameCta:null,
   });
  }
  if(!isMob)drawInstruction(g,STAGE_PROMPTS[stage],{x:500,y:671,w:850,h:38,accent:'#efc88d',bg:'#443024',size:17});
  if(finish&&t-finish>900){
   drawRR(g,280,235,440,205,20,'#fff0d0');
   drawText(g,'God jul från Linbageriet!',500,282,27,'#4b3828');
   drawText(g,'Du räddade bageriet från Grinchen!',500,325,17,'#4b3828');
   drawRR(g,370,365,260,48,10,'#426749');
   drawText(g,'Tillbaka till Alfta',500,389,17);
  }
  if(intro){
   if(!isMob){
    drawRR(g,0,0,1000,74,0,'#402c23');drawText(g,'Linbageriet – Grinchens bagerikaos',500,37,23);
    drawRR(g,0,650,1000,50,0,'#402c23');
    drawInstruction(g,msg,{x:500,y:675,w:800,h:36,accent:'#efc88d',bg:'#54392b',size:17});
   }
   if(elapsed>=6.8){
    g.fillStyle='#211a16aa';g.fillRect(0,0,1000,700);
    drawRR(g,180,175,640,350,20,'#fff0d0');
    drawText(g,'Grinchen har ställt till det på Linbageriet!',500,230,25,'#493326');
    drawText(g,'Grinchen har lämnat bageriet i totalt kaos,',500,285,17,'#493326');
    drawText(g,'och julen närmar sig med stormsteg!',500,314,17,'#493326');
    drawText(g,'Hjälp bagarna att städa, plocka undan och återställa julmyset',500,343,17,'#493326');
    drawText(g,'så att de kan baka läckra julbröd och godsaker igen.',500,372,17,'#493326');
    drawRR(g,350,430,300,58,12,'#426749');
    drawText(g,'Rädda bageriet!',500,459,22);
   }
  }
  g.restore();
  raf=requestAnimationFrame(draw);
 }

 function point(e){
  if(root?.classList?.contains?.('jul-wide-forced')){
   const p=gamePoint(root,cv,e.clientX,e.clientY);
   return [(p.x*cssW-ox)/scale,(p.y*cssH-oy)/scale];
  }
  const r=cv.getBoundingClientRect();
  return [(e.clientX-r.left-ox)/scale,(e.clientY-r.top-oy)/scale];
 }

 cv.onpointerdown=e=>{
  if(activePointer!==null)return;
  let [x,y]=point(e);
  if(intro){
   if(elapsed>=6.8&&x>=350&&x<=650&&y>=430&&y<=488){
    intro=false;
    if(audio){try{audio.close().catch(()=>{})}catch{}audio=null;noiseBuffer=null;}
    sound();
   }
   return;
  }
  if((!__julOri.isMobile()&&x>907&&y<74)||(stage===4&&x>370&&x<630&&y>365&&y<413)){close();return}
  if(stage===1&&y>300&&y<545){brush={x,y};clean(x,y)}
  else if(stage<4){
   let best=e.pointerType==='touch'?Math.min(92,55+12/scale):55;
   const list=stageItems[stage];
   for(let i=0;i<list.length;i++){
    const it=list[i];
    if(!it.done){let d=Math.hypot(x-it.x,y-it.y);if(d<best){best=d;drag=it}}
   }
   if(drag){drag.sx=drag.x;drag.sy=drag.y}
  }
  if(drag||brush){activePointer=e.pointerId;try{cv.setPointerCapture(e.pointerId)}catch{}}
 };
 cv.onpointermove=e=>{
  if(activePointer!==e.pointerId)return;
  let [x,y]=point(e);
  if(drag){drag.x=x;drag.y=y}
  if(brush){
   let dx=x-brush.x,dy=y-brush.y,dist=Math.hypot(dx,dy);
   let n=Math.max(1,Math.ceil(dist/10));
   for(let i=1;i<=n;i++)clean(brush.x+dx*i/n,brush.y+dy*i/n);
   brush.x=x;brush.y=y;
  }
 };
 cv.onpointerup=e=>{
  if(activePointer!==e.pointerId)return;
  activePointer=null;
  let [x,y]=point(e);
  if(drag){
   if(drag.tree&&drag.kind!=='star'){
    let bestTarget=null,bestDist=Infinity;
    const list=stageItems[3];
    for(let i=0;i<list.length;i++){
     const it=list[i];
     if(it.tree&&it.kind!=='star'&&!it.done){
      const d=Math.hypot(x-it.tx,y-it.ty);
      if(d<bestDist){bestDist=d;bestTarget=it}
     }
    }
    if(bestTarget&&bestDist<32){
     let tx=drag.tx,ty=drag.ty;drag.tx=bestTarget.tx;drag.ty=bestTarget.ty;
     if(bestTarget!==drag){bestTarget.tx=tx;bestTarget.ty=ty}
    }
   }
   const snapR=(drag.basket?85:stage===2?65:stage===3?32:36)+(e.pointerType==='touch'?Math.min(25,9/scale):0);
   if(Math.hypot(x-drag.tx,y-drag.ty)<snapR){
    drag.done=true;
    stageDone[drag.stage]++;
    sound();
    advance();
   }else{
    drag.x=drag.sx;drag.y=drag.sy;sound(false);
   }
   drag=null;
  }
  brush=null;
 };
 cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(activePointer!==e.pointerId)return;
  activePointer=null;
  if(drag){drag.x=drag.sx;drag.y=drag.sy}
  drag=null;brush=null;
 };

 function close(){
  if(closed)return;
  closed=true;
  cancelAnimationFrame(raf);
  ro?.disconnect();
  root.removeEventListener('pointerdown',unlockIntro,{capture:true});
  cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=null;
  __julOri.dispose();
  if(audio){try{audio.close().catch(()=>{})}catch{}audio=null;noiseBuffer=null;}
  flourCv.width=0;flourCv.height=0;
  cv.width=0;cv.height=0;
  root.remove();
  onExit?.();
 }

 raf=requestAnimationFrame(draw);
 return {close};
}
