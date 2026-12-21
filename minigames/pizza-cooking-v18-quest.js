import {attachKitchenContextualUI} from './kitchen-mobile-ui-v2.js';
import {getAdaptivePixelRatio} from './display-quality-v1.js';
import {styleInstructions,drawInstruction} from './instruction-ui-v3.js';
export function startPizza(T,renderer,onExit){
const __aud=typeof window!=='undefined'?window.__julAudio:null;
let __lastSauceAt=0,__ovenDinged=false,__lastCrackle=0;
const sfx={
 dip:()=>__aud?.playTone?.(290,0.12,{type:'sine',gain:0.06,slideTo:210}),
 sauce:()=>{const now=performance.now();if(now-__lastSauceAt>120){__lastSauceAt=now;const sx=window.__julSfx;if(sx)sx.play('sauce-plop');else __aud?.playNoise?.(0.08,{freq:680,q:0.9,gain:0.035});}},
 topping:(id=0)=>__aud?.playTone?.(420+(id%8)*34,0.09,{type:'triangle',gain:0.065,slideTo:520+(id%8)*34}),
 wrong:()=>__aud?.playTone?.(220,0.14,{type:'sine',gain:0.055,slideTo:170}),
 lift:()=>__aud?.playTone?.(320,0.09,{type:'triangle',gain:0.05,slideTo:410}),
 slip:()=>__aud?.playTone?.(340,0.18,{type:'triangle',gain:0.06,slideTo:165}),
 ovenIn:()=>{const sx=window.__julSfx;if(sx)sx.play('oven-slide');else{__aud?.playNoise?.(0.24,{freq:420,q:0.7,gain:0.08});__aud?.playTone?.(195,0.18,{type:'triangle',gain:0.05,slideTo:145});}},
 ovenCrackle:()=>{const now=performance.now();if(now-__lastCrackle>650){__lastCrackle=now;__aud?.playNoise?.(0.18,{freq:980,q:1.2,gain:0.025});}},
 ovenDing:()=>{const sx=window.__julSfx;if(sx)sx.play('diner-bell');else{__aud?.playTone?.(1046.5,0.34,{type:'sine',gain:0.065});__aud?.playTone?.(1318.5,0.38,{type:'sine',gain:0.05,delay:0.09});}},
 boxFold:()=>{const sx=window.__julSfx;if(sx)sx.play('cardboard-fold');else{__aud?.playNoise?.(0.14,{freq:1550,q:0.8,gain:0.06});__aud?.playTone?.(260,0.08,{type:'triangle',gain:0.04,slideTo:310,delay:0.08});}},
 handover:()=>{__aud?.playTone?.(523.25,0.16,{type:'triangle',gain:0.065});__aud?.playTone?.(659.25,0.24,{type:'triangle',gain:0.07,delay:0.10});},
 win:()=>{const sx=window.__julSfx;if(sx)sx.play('success-chime');else[523.25,659.25,783.99,1046.5].forEach((hz,i)=>__aud?.playTone?.(hz,i===3?0.65:0.26,{type:'triangle',gain:0.07,delay:i*0.11}));}
};
// Cozy soft pizzeria waltz loop (gentle, warm, low volume, stops cleanly on exit)
const __stopPizzaMusic=()=>{};
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function round(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function grad(c,y,h,a,b){let v=c.createLinearGradient(0,y,0,y+h);v.addColorStop(0,a);v.addColorStop(1,b);return v}

function portrait(c,kind,coat,skin,t,index){
const E=(x,y,a,b,col)=>ellipse(c,x,y,a,b,col), R=(x,y,w,h,r,col)=>round(c,x,y,w,h,r,col), G=(y,h,a,b)=>grad(c,y,h,a,b);
function P(col,fn){c.beginPath();fn(c);c.closePath();c.fillStyle=col;c.fill()}
function line(col,w,fn){c.beginPath();fn(c);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
let female=['braids','scarf'].includes(kind), ginger=kind==='ginger', santa=kind==='santa', tommy=kind==='tommy', elf=kind==='elf', old=santa||kind==='mrs'||kind==='ingemar', hair=old?'#d9d4c7':tommy?'#67462d':female?'#8b5734':'#47372c';
let faceW=[38,34,43,36,40][index%5], faceH=[46,43,48,42,45][index%5];hair=['#49362b','#a66b3c','#665044','#d9d4c7','#342b24'][index%5];
c.save();c.translate(0,Math.sin(t/850+index)*1.3);
E(0,92,76,12,'#00000018');
P(G(5,105,coat,'#293b39'),p=>{p.moveTo(-23,3);p.bezierCurveTo(-65,8,-78,34,-75,103);p.lineTo(75,103);p.bezierCurveTo(78,34,65,8,23,3)});
for(let a of [-1,1]){c.save();c.scale(a,1);P(G(20,80,coat,'#293b39'),p=>{p.moveTo(45,17);p.bezierCurveTo(77,20,85,55,78,99);p.lineTo(52,99);p.quadraticCurveTo(57,57,45,17)});line('#ffffff28',1.8,p=>{p.moveTo(51,26);p.quadraticCurveTo(70,49,66,79)});c.restore()}
if(!ginger){R(-17,-9,34,30,10,G(-9,30,skin,'#a96d4d'));P('#ffffff24',p=>{p.moveTo(-28,9);p.lineTo(0,30);p.lineTo(28,9);p.lineTo(18,3);p.lineTo(0,16);p.lineTo(-18,3)});line('#26352f88',2,p=>{p.moveTo(0,31);p.lineTo(0,100)});for(let y=42;y<98;y+=18)E(3,y,2,2,'#d7c6a0')}
if(tommy||female){E(0,-39,faceW+12,faceH+12,hair);for(let a of [-1,1])for(let j=0;j<7;j++)E(a*(faceW+3+Math.sin(j*2)*4),-55+j*12,10,12,G(-65+j*12,24,hair,'#48382e'))}
for(let a of [-1,1]){E(a*faceW,-32,9,13,skin);E(a*(faceW+2),-32,4,7,'#b67c5d')}
E(0,-39,faceW,faceH,G(-85,95,skin,ginger?'#9c552d':'#b77b59'));
E(-12,-63,faceW*.65,faceH*.45,'#ffffff0d');
let glow=c.createRadialGradient(-13,-49,2,-13,-49,faceW);glow.addColorStop(0,'#fff0d32c');glow.addColorStop(1,'#fff0d300');E(0,-39,faceW-1,faceH-1,glow);
for(let j=0;j<20;j++){let xx=Math.sin(j*2.7)*faceW*.65,yy=-23+Math.cos(j*3.1)*8;E(xx,yy,.6,.45,'#a66d4930');}
for(let a of [-1,1]){line('#ffffff20',1,p=>{p.moveTo(a*31,24);p.quadraticCurveTo(a*47,49,a*48,94)});for(let j=0;j<5;j++)line('#172b2926',1,p=>{p.moveTo(a*28,40+j*12);p.quadraticCurveTo(a*40,44+j*12,a*52,40+j*12)});}
if(!ginger&&!santa&&kind!=='mrs'&&kind!=='lucia'){P(hair,p=>{p.moveTo(-faceW,-49);p.bezierCurveTo(-faceW-8,-99,faceW+9,-100,faceW,-49);p.quadraticCurveTo(12,-64,-8,-69);p.quadraticCurveTo(-21,-53,-faceW,-49)});}
if(santa){for(let j=0;j<11;j++){let a=j/10*Math.PI;E(Math.cos(a)*32,-15+Math.sin(a)*24,13,17,G(-20,55,'#fff9ec','#c9c8bd'))}E(0,2,31,25,G(-20,55,'#fff9ec','#d4d0c4'))}
if(kind==='mrs'){E(0,-86,20,17,hair);for(let a of [-1,1])E(a*31,-59,13,23,hair)}
if(tommy){for(let a of [-1,1])for(let j=0;j<9;j++){let y=-76+j*10;E(a*(39+Math.sin(j*2)*4),y,9,10,G(y-8,20,'#986c44','#503722'));line('#c19363',1,p=>{p.arc(a*40,y,5,0,4)})}for(let a of [-1,1]){R(a*36-5,17,10,83,2,'#e6e8c5');R(a*36-3,17,3,83,1,'#fff8df')}}
if(kind==='bare'||kind==='braids'){for(let j=0;j<22;j++){let xx=-faceW+5+j*(faceW*2-10)/21;line('#ffffff20',.9,p=>{p.moveTo(xx*.7,-83);p.quadraticCurveTo(xx,-76,xx,-62-Math.abs(xx)*.2)});}}
let blink=Math.sin(t/1000+index*2)> .995;
for(let a of [-1,1]){let x=a*15;line(hair,2.5,p=>{p.moveTo(x-7,-50);p.quadraticCurveTo(x,-54,x+7,-50)});if(blink){line('#4b382d',2,p=>{p.moveTo(x-6,-40);p.lineTo(x+6,-40)})}else{E(x,-40,7,5.5,ginger?'#fff5dc':'#fff9eb');if(!ginger){E(x+1,-40,3.8,5,index%2?'#65513a':'#49676b');E(x+1,-40,2.2,3.3,'#252b2a');E(x,-42,1.3,1.3,'#fff')}}E(a*24,-22,8,4,'#c86d5a55')}
if(!ginger){E(1,-29,6,8,G(-36,17,skin,'#c08763'));E(-1,-32,2.5,3,'#ffffff30')}
if(santa){for(let a of [-1,1]){c.save();c.scale(a,1);P('#fff9ec',p=>{p.moveTo(0,-21);p.quadraticCurveTo(14,-28,28,-15);p.quadraticCurveTo(11,-9,0,-18)});c.restore()}}
line(ginger?'#fff1d9':'#78483a',2.2,p=>{p.moveTo(-9,-12);p.quadraticCurveTo(0,-4,10,-13)});
if(kind==='mrs'||kind==='ingemar'){for(let a of [-1,1]){c.strokeStyle='#786a4e';c.lineWidth=1.6;c.beginPath();c.ellipse(a*15,-40,11,8,0,0,7);c.stroke()}line('#786a4e',1.5,p=>{p.moveTo(-4,-41);p.lineTo(4,-41)})}
if(santa||elf||kind==='mrs'){P(G(-125,60,elf?'#75a75a':'#e2524d',elf?'#285b39':'#922c35'),p=>{p.moveTo(-43,-69);p.quadraticCurveTo(-33,-122,10,-125);p.quadraticCurveTo(39,-122,47,-91);p.lineTo(40,-69)});R(-44,-77,88,15,7,G(-77,15,'#fff9ec','#d9d2be'));E(46,-93,9,9,'#fff8e6');if(elf)for(let a of [-1,1])P(skin,p=>{p.moveTo(a*35,-40);p.lineTo(a*57,-54);p.lineTo(a*42,-23)})}
else if(kind==='lucia'){for(let j=0;j<12;j++)E(-37+j*6.7,-79+Math.sin(j)*3,7,6,j%2?'#477346':'#65874a');for(let j=-2;j<=2;j++){let x=j*15;R(x-2.5,-108,5,28,2,'#fff5dd');E(x,-112,3,6+Math.sin(t/110+j),'#ffbd50')}R(-65,57,130,10,3,'#a92d3e')}
else if(!ginger&&!tommy&&kind!=='braids'&&kind!=='bare'){P(G(-100,35,coat,'#283d3d'),p=>{p.moveTo(-43,-66);p.bezierCurveTo(-45,-111,45,-111,43,-66)});R(-45,-76,90,13,5,kind==='ingemar'?'#56584e':'#d6d3bf');for(let j=-5;j<=5;j++)line('#ffffff25',1,p=>{p.moveTo(j*7,-74);p.lineTo(j*7,-65)});if(kind==='ski'){R(-39,-52,78,23,9,'#243b4d');R(-34,-49,68,16,6,G(-49,16,'#a8d7e3','#3d6687'));line('#ffffff80',2,p=>{p.moveTo(-25,-46);p.lineTo(-10,-46)})}}
if(kind==='scarf'||kind==='ingemar'||kind==='mrs'){R(-40,5,80,17,6,G(5,17,'#bd5749','#843c36'));R(22,17,17,48,3,'#a7463d');for(let j=0;j<5;j++)line('#e2aa82',1,p=>{p.moveTo(24+j*3,59);p.lineTo(24+j*3,68)})}
if(ginger){for(let j=0;j<3;j++)E(0,25+j*23,6,6,j%2?'#b82e36':'#fff1d9');for(let a of [-1,1])line('#fff1d9',3,p=>{p.moveTo(a*48,55);for(let j=0;j<6;j++)p.lineTo(a*(48+j*4),55+(j%2)*5)})}
c.restore()}


const root=document.createElement('div');root.id='pizzaGame';root.style.cssText='position:fixed;inset:0;z-index:9999;background:#263e34;color:#fff;font:600 16px system-ui;display:flex;flex-direction:column;touch-action:none;overflow:hidden';document.body.append(root);
root.innerHTML=`<style>#pizzaGame *{box-sizing:border-box}#pizzaGame button{position:static!important;inset:auto!important;transform:none!important;margin:0!important;width:auto!important;height:auto!important;max-width:none!important;min-height:40px;border:1px solid #d5bd91;border-radius:10px;background:#fff0d4;color:#392d25;font:700 14px system-ui;touch-action:none;cursor:pointer}#pizzaGame button:disabled{opacity:.45}#pizzaGame canvas{position:static!important;inset:auto!important;margin:0!important;max-width:none!important}#pizzaGame #pzScene{position:absolute!important;width:100%!important;height:100%!important;inset:0!important}#pzTiles{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;padding:7px}#pzTiles button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;font-size:clamp(10px,1.5vw,15px)}#pzTiles canvas{width:100%;height:44px;object-fit:contain}#pzTicket{position:absolute;right:2%;top:3%;width:29%;background:#fff5df;color:#392d25;padding:12px;border-radius:12px;box-shadow:0 5px 15px #0004;font-size:clamp(12px,1.6vw,20px)}@media(max-width:650px){#pzTiles{grid-template-columns:repeat(4,minmax(0,1fr))}#pzTiles canvas{height:25px}#pzTicket{width:42%;padding:6px;font-size:11px}}</style><div id="pzHeader" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px"><div><b>ALFTA RESTAURANG & PIZZERIA</b><div id="pzSubtitle" style="font-size:11px">Julens pizzabagare</div></div><span id="pzProgress" style="white-space:nowrap"></span><button id="pzExit" style="white-space:nowrap">Gå ut</button></div><div id="pzStage" style="position:relative;flex:1;min-height:0"><canvas id="pzScene"></canvas><div id="pzTicket"></div><div id="pzHint" style="position:absolute;bottom:2%;left:2%;background:#263e34ee;padding:7px;border-radius:8px;font-size:13px;max-width:95%"></div></div><div id="pzTiles"></div><div id="pzFooter" style="display:flex;gap:6px;padding:6px"><button id="pzUndo" style="flex:1">Ångra</button><button id="pzReset" style="flex:1">Börja om</button><button id="pzAction" style="flex:2;background:#efb25f">Grädda pizza</button></div>`;styleInstructions(root,{"accent":"#efb66d","guide":"#pzHint","ticket":"#pzTicket","exit":"#pzExit","mode":"ticket"});let __kMob=null;
// v11: Keep BESTÄLLNING compact in the upper-right wall zone (above the 49% counter line),
// never intercept canvas pointer events, and present a clear completion modal on Pizza 5.
const v11Style=document.createElement('style');
v11Style.textContent=`
#pizzaGame .jul-order-docket,#pizzaGame #pzTicket,#pizzaGame #pzHint{pointer-events:none!important;user-select:none!important;-webkit-user-select:none!important}
#pizzaGame .jul-order-docket{right:1.5%!important;top:2%!important;width:clamp(220px,31%,400px)!important;max-height:46%!important;overflow:hidden!important;padding:8px 11px!important;gap:4px!important}
#pizzaGame .jul-order-docket #pzTicket{font-size:clamp(11px,1.2vw,14px)!important;line-height:1.25!important}
#pizzaGame .pz-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;border-bottom:1px solid #ddcfb6;padding-bottom:4px;margin-bottom:4px}
#pizzaGame .pz-head b{font-size:clamp(11px,1.25vw,15px);white-space:nowrap}
#pizzaGame .pz-guest{font-size:clamp(10px,1.05vw,13px);color:#5d4a3a;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pizzaGame .pz-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 8px}
#pizzaGame .pz-row{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:2px 4px;border-radius:5px;background:#f7e9cb88;font-size:clamp(11px,1.15vw,13.5px);line-height:1.2}
#pizzaGame .pz-row.done{background:#dff0d8aa;color:#214a2e}
#pizzaGame .pz-extra{margin-top:4px;padding:3px 6px;border-radius:5px;background:#fce4e1;color:#9b221c;font-size:clamp(10px,1vw,12px);line-height:1.2}
#pizzaGame .jul-order-docket #pzHint{padding-top:4px!important;font-size:clamp(10.5px,1.05vw,12.5px)!important;line-height:1.28!important}
#pizzaGame #pzWinModal{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#11221bbb;backdrop-filter:blur(3px);padding:16px;pointer-events:auto}
#pizzaGame #pzWinModal .pz-win-card{width:min(88vw,400px);background:#fff5df;color:#2e231c;border:2px solid #d5bd91;border-radius:18px;padding:22px 24px;text-align:center;box-shadow:0 16px 48px #0008}
#pizzaGame #pzWinModal .pz-win-stars{font-size:34px;color:#d99a26;letter-spacing:4px;margin-bottom:4px}
#pizzaGame #pzWinModal h2{margin:4px 0 8px;font-size:clamp(20px,3vw,26px);color:#263e34}
#pizzaGame #pzWinModal p{margin:6px 0;font-size:14px;color:#4f3e32;line-height:1.4}
#pizzaGame #pzWinModal button{margin-top:14px!important;padding:12px 24px!important;background:#263e34!important;color:#fff5df!important;border:1px solid #d5bd91!important;border-radius:10px!important;font-size:15px!important}
@media(max-width:650px){
 #pizzaGame #pzHeader{padding:6px 10px}
 #pizzaGame .jul-order-docket{width:44%!important;max-height:46%!important;padding:6px 8px!important}
 #pizzaGame .pz-head{flex-direction:column;gap:1px;padding-bottom:3px;margin-bottom:3px}
 #pizzaGame .pz-grid{grid-template-columns:1fr;gap:2px}
 #pizzaGame .pz-row{font-size:11px;padding:1.5px 4px}
 #pizzaGame .jul-order-docket #pzHint{font-size:10.5px!important;line-height:1.22!important}
}
@media(max-height:500px){
 #pizzaGame #pzHeader{padding:3px 10px}
 #pizzaGame #pzSubtitle{display:none}
 #pizzaGame #pzHeader button{min-height:28px!important;padding:3px 10px!important;font-size:12px!important}
 #pizzaGame #pzTiles{padding:3px 6px;gap:4px}
 #pizzaGame #pzTiles button{min-height:36px!important;padding:2px 4px!important;font-size:10px!important}
 #pizzaGame #pzTiles canvas{height:18px}
 #pizzaGame #pzFooter{padding:3px 6px}
 #pizzaGame #pzFooter button{min-height:30px!important;padding:4px 10px!important;font-size:12px!important}
 #pizzaGame .jul-order-docket{top:1.5%!important;right:1%!important;width:32.5%!important;max-height:46%!important;padding:4px 7px!important;gap:2px!important;border-radius:8px!important}
 #pizzaGame .pz-head{padding-bottom:2px;margin-bottom:2px}
 #pizzaGame .pz-head b{font-size:10.5px}
 #pizzaGame .pz-guest{font-size:9.5px}
 #pizzaGame .pz-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 4px}
 #pizzaGame .pz-row{font-size:9.5px;padding:1px 3px}
 #pizzaGame .pz-extra{margin-top:2px;padding:1px 4px;font-size:9px}
 #pizzaGame .jul-order-docket #pzHint{padding-top:2px!important;font-size:9.5px!important;line-height:1.15!important}
}
`;
root.append(v11Style);
const q=x=>root.querySelector('#pz'+x),cv=q('Scene'),g=cv.getContext('2d'),names=['Ost','Skinka','Salami','Champinjoner','Paprika','Lök','Oliver'],guests=[['Vinterturisten','bare','#537c89'],['Julmarknadsbesökaren','braids','#b15b55'],['Skogsvandraren','scarf','#687b47'],['Julhandlaren','mrs','#795d91'],['Skidåkaren','ski','#315f8a']],orders=[[0,1,3],[0,2,4,5],[0,1,3,4,6],[0,3,5,6],[0,1,2,4,5]];let n=0,phase='sauce',paint=new Set(),stack=[],drag=null,raf,closed=false,finished=false,bake=0,served=0,arrival=performance.now(),message='',geo={x:0,y:0,r:1},painting=false;
function item(c,id,x,y,r){c.save();c.translate(x,y);c.scale(r/20,r/20);if(id===0){for(let j=0;j<19;j++){let a=j*2.399,k=Math.sqrt((j+.5)/19)*16;c.save();c.translate(Math.cos(a)*k,Math.sin(a)*k);c.rotate(j*1.71);round(c,-7,0,14,3.8,1.5,'#c89b5040');round(c,-7,-1.5,14,3.5,1.3,['#fff3c7','#f7dda0','#fce9b4'][j%3]);round(c,-6,-1.5,10,1,0.5,'#fff9e0');c.restore()}}else if(id===1){for(let j=0;j<7;j++){c.save();c.translate(Math.sin(j*2.4)*10,Math.cos(j*2.4)*9);c.rotate(j*1.7);round(c,-8,-2,16,4,1,j%2?'#e69a91':'#c96d69');round(c,-7,-2,12,1,1,'#f8bcb0');c.restore()}}else if(id===2){ellipse(c,0,0,17,17,'#a43d32');ellipse(c,0,0,14,14,'#c95742');for(let j=0;j<12;j++)ellipse(c,Math.cos(j*2.4)*Math.sqrt(j/12)*12,Math.sin(j*2.4)*Math.sqrt(j/12)*12,1.5,1.5,'#f1bd92')}else if(id===3){c.beginPath();c.moveTo(-17,0);c.bezierCurveTo(-18,-19,18,-19,17,0);c.quadraticCurveTo(12,5,5,4);c.lineTo(6,15);c.quadraticCurveTo(0,18,-6,15);c.lineTo(-5,4);c.quadraticCurveTo(-12,5,-17,0);c.closePath();c.fillStyle=grad(c,-15,32,'#fff0d5','#c6a17b');c.fill();c.strokeStyle='#987153';c.lineWidth=1.5;c.stroke();c.fillStyle='#89634d';c.beginPath();c.moveTo(-14,-1);c.quadraticCurveTo(-9,-7,-4,-4);c.lineTo(-5,3);c.quadraticCurveTo(-11,3,-14,-1);c.moveTo(14,-1);c.quadraticCurveTo(9,-7,4,-4);c.lineTo(5,3);c.quadraticCurveTo(11,3,14,-1);c.fill();for(let side of [-1,1])for(let j=0;j<4;j++){c.strokeStyle='#d2ae8b';c.lineWidth=.8;c.beginPath();c.moveTo(side*(6+j*2),-3);c.lineTo(side*(7+j*2),1);c.stroke()}c.strokeStyle='#fff5df';c.lineWidth=1.4;c.beginPath();c.moveTo(-12,-7);c.quadraticCurveTo(0,-17,12,-7);c.stroke()}else if(id===4){c.strokeStyle='#4b873a';c.lineWidth=6;c.beginPath();c.arc(0,0,12,0,5.3);c.stroke();c.strokeStyle='#94b85a';c.lineWidth=2;c.stroke()}else if(id===5){c.strokeStyle='#a76b9e';c.lineWidth=5;c.beginPath();c.ellipse(0,0,15,10,.4,0,7);c.stroke();c.strokeStyle='#efd3d8';c.lineWidth=2;c.stroke()}else{ellipse(c,0,0,12,9,'#292d29');ellipse(c,0,0,6,4,'#a39b72');ellipse(c,-4,-4,3,1.5,'#666c55')}c.restore()}

const cells=[];for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++)if(x*x+y*y<=25)cells.push([x/5,y/5]);
let ladle={dragging:false,pointer:null,x:0,y:0,loaded:0};
let paddle={dragging:false,pointer:null,x:0,y:0,carrying:false,slip:0,lastX:0,lastY:0,lastT:0};
const tub=(w,h)=>({x:w*.80,y:h*.66,r:Math.max(20,Math.min(w*.075,h*.078,42))});
const homeLadle=(w,h)=>({x:w*.79,y:h*.84});
const boxPos=(w,h)=>({x:w*.47,y:h*.73,r:Math.min(w*.22,h*.19)});
const homePaddle=(w,h)=>({x:w*.79,y:h*.79});
const oven=(w,h)=>({x:w*.175,y:h*.255,rx:w*.125,ry:h*.14});
function __syncPizzaTray(now){
 if(!__kMob)return;
 const ord=orders[n]||[],doneTops=ord.filter(i=>stack.includes(i)).length,totAll=1+ord.length,sauceOk=phase!=='sauce'?1:0,ordTxt='Order '+(sauceOk+doneTops)+'/'+totAll;
 const uDis=phase!=='top'||!stack.length,rDis=phase==='served'||finished;
 if(finished){__kMob.update({key:'done',orderText:'5 / 5',step:'KLAR!',count:'5 / 5',pct:100,barState:'ready',tone:'ready',title:'Alla pizzor klara!',sub:'God jul!',disabled:true,undoDisabled:true,resetDisabled:true,drawIcon:(ctx,cw,ch)=>drawBox(ctx,cw/2,ch*.52,Math.min(cw*.30,ch*.44),true)});return;}
 if(phase==='sauce'){
  const sp=Math.min(100,Math.round(paint.size/(cells.length*.70)*100));
  __kMob.update({key:'sauce-'+(ladle.loaded>0?1:0),orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · STEG 1',count:sp+' %',pct:sp,barState:'',tone:'passive',title:'Tomatsås',sub:ladle.loaded>0?'Bred ut såsen över degen!':'Doppa sleven i byttan och bred på degen',disabled:true,meter:{show:true,pct:sp,state:''},undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>{ctx.save();ctx.translate(cw*.52,ch*.54);ctx.scale(.86,.86);drawLadle(ctx,0,-12,ladle.loaded>0?1:0);ctx.restore();}});
  return;
 }
 if(phase==='top'){
  const extras=stack.filter(i=>!ord.includes(i));
  if(extras.length){
   const bad=extras[0];
   __kMob.update({key:'extra-'+bad,orderText:ordTxt,step:'TA BORT EXTRA',count:doneTops+' / '+ord.length,pct:(doneTops/Math.max(1,ord.length))*100,barState:'warn',tone:'warn',title:'Ta bort '+names[bad],sub:'Tryck för att ta bort fel pålägg',disabled:false,undoDisabled:uDis,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>item(ctx,bad,cw/2,ch/2,Math.min(cw,ch)*.46)});
   return;
  }
  const nid=ord.find(i=>!stack.includes(i));
  if(nid!==undefined){
   __kMob.update({key:'top-'+nid,orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · PÅLÄGG',count:doneTops+' / '+ord.length,pct:(doneTops/Math.max(1,ord.length))*100,barState:'',tone:'item',title:names[nid],sub:'Dra till pizzan eller tryck',disabled:false,undoDisabled:uDis,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>item(ctx,nid,cw/2,ch/2,Math.min(cw,ch)*.47)});
   return;
  }
 }
 if(phase==='transfer'){
  const carrying=paddle.carrying,balPct=Math.min(100,Math.round(paddle.slip/1.1*100));
  __kMob.update({key:'transfer-'+(carrying?1:0),orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · TILL UGNEN',count:'Ugn',pct:carrying?100-balPct:100,barState:carrying&&balPct>60?'warn':'',tone:'passive',title:carrying?'Håll balansen!':'Till ugnen',sub:carrying?'Styr lugnt mot ugnen':'För pizzaspaden under pizzan mot ugnen',disabled:true,meter:carrying?{show:true,pct:balPct,state:balPct>60?'warn':''}:null,undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>{ctx.save();ctx.translate(cw*.44,ch*.52);drawPaddle(ctx,0,0,Math.min(cw*.30,ch*.56));ctx.restore();}});
  return;
 }
 if(phase==='baking'){
  const elapsed=(typeof now==='number'?now:performance.now())-bake,bp=Math.min(1,Math.max(0,elapsed/4500)),rem=Math.max(0,(4500-elapsed)/1000),bpct=Math.round(bp*100),ready=bp>=1;
  __kMob.update({key:'baking-'+(ready?1:0),orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · GRÄDDAS',count:bpct+' %',pct:bpct,barState:ready?'ready':'',tone:ready?'ready':'passive',title:ready?'KLAR! Ta ut':'Gräddar '+bpct+' %',sub:ready?'Tryck på ugnen eller använd spaden':rem.toFixed(1).replace('.',',')+' s kvar i ugnen',disabled:true,meter:{show:true,pct:bpct,state:ready?'ready':''},undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>{ctx.save();ellipse(ctx,cw/2,ch*.64,cw*.34,ch*.26,'#3b3733');ellipse(ctx,cw/2,ch*.66,cw*.26,ch*.18,ready?'#70c875':'#ed923b');if(!ready)for(let j=0;j<5;j++)ellipse(ctx,cw*(.34+j*.08),ch*.60,5,9,'#ffd16b');ctx.restore();}});
  return;
 }
 if(phase==='retrieve'){
  const carrying=paddle.carrying,balPct=Math.min(100,Math.round(paddle.slip/1.1*100));
  __kMob.update({key:'retrieve-'+(carrying?1:0),orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · UR UGNEN',count:'Kartong',pct:carrying?100-balPct:100,barState:carrying&&balPct>60?'warn':'',tone:'passive',title:carrying?'Till kartongen!':'Lyft ur ugnen',sub:carrying?'För pizzan lugnt till kartongen':'Ta pizzaspaden och lyft pizzan ur ugnen',disabled:true,meter:carrying?{show:true,pct:balPct,state:balPct>60?'warn':''}:null,undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>{ctx.save();ctx.translate(cw*.44,ch*.52);drawPaddle(ctx,0,0,Math.min(cw*.30,ch*.56));ctx.restore();}});
  return;
 }
 if(phase==='boxed'){
  __kMob.update({key:'boxed',orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · PACKA',count:'Stäng',pct:100,barState:'ready',tone:'action',title:'Stäng kartongen',sub:'Tryck här eller på kartongen',disabled:false,undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>drawBox(ctx,cw/2,ch*.54,Math.min(cw*.28,ch*.42),true)});
  return;
 }
 if(phase==='ready'){
  __kMob.update({key:'ready',orderText:ordTxt,step:'PIZZA '+(n+1)+'/5 · SERVERA',count:'Klar',pct:100,barState:'ready',tone:'action',title:'Servera pizza',sub:'Tryck för att lämna till kunden',disabled:false,undoDisabled:true,resetDisabled:rDis,drawIcon:(ctx,cw,ch)=>drawBox(ctx,cw/2,ch*.54,Math.min(cw*.28,ch*.42),true)});
  return;
 }
 if(phase==='served'){
  __kMob.update({key:'served-'+n,orderText:'Pizza '+(n+1)+'/5',step:'SERVERAD!',count:(n+1)+' / 5',pct:100,barState:'ready',tone:'ready',title:'Tack för pizzan!',sub:guests[n]?.[0]+' är nöjd',disabled:true,undoDisabled:true,resetDisabled:true,drawIcon:(ctx,cw,ch)=>drawBox(ctx,cw/2,ch*.54,Math.min(cw*.28,ch*.42),true)});
 }
}
function refresh(){
q('Progress').textContent='Pizza '+Math.min(n+1,guests.length)+' / '+guests.length;
const sauceDone=phase!=='sauce';
const rows='<div class="pz-row'+(sauceDone?' done':'')+'"><span>Tomatsås</span><span>'+(sauceDone?'✓':'○')+'</span></div>'+orders[n].map(i=>{const ok=stack.includes(i);return '<div class="pz-row'+(ok?' done':'')+'"><span>'+names[i]+'</span><span>'+(ok?'✓':'○')+'</span></div>'}).join('');
const extras=stack.filter(i=>!orders[n].includes(i));
const extraHtml=extras.length?extras.map(i=>'<div class="pz-extra">✕ Extra: '+names[i]+' – tryck för att ta bort</div>').join(''):'';
q('Ticket').innerHTML='<div class="pz-head"><b>BESTÄLLNING '+(n+1)+'</b><span class="pz-guest">'+guests[n][0]+'</span></div><div class="pz-grid">'+rows+'</div>'+extraHtml;
q('Hint').textContent=message||({sauce:'Doppa sleven till höger en gång i såsbyttan. Bred såsen över hela degen.',top:'Dra påläggen till pizzan. När beställningen stämmer tar du pizzaspaden.',transfer:'För pizzaspaden under pizzan. Styr långsamt mot ugnen så att pizzan inte faller.',baking:'Pizzan gräddas – pizzaspaden kommer fram automatiskt.',retrieve:'Ta pizzaspaden, lyft pizzan ur ugnen och för den till kartongen.',boxed:'Klicka på kartongen för att stänga locket.',ready:'Pizzan är packad! Servera den till kunden.',served:'Tack för pizzan!'}[phase]);
q('Action').textContent='Servera pizza';q('Action').style.display='none';
q('Action').disabled=phase!=='ready';q('Undo').disabled=phase!=='top'||!stack.length;q('Reset').disabled=phase==='served'||finished;
tiles.forEach((b,i)=>b.disabled=phase!=='top'||(stack.includes(i)&&orders[n].includes(i)));__syncPizzaTray();
}
const tiles=names.map((name,i)=>{let b=document.createElement('button'),c=document.createElement('canvas');c.width=100;c.height=48;item(c.getContext('2d'),i,50,24,20);b.append(c,document.createTextNode(name));q('Tiles').append(b);b.onpointerdown=e=>{if(phase!=='top'||drag)return;if(stack.includes(i)){if(!orders[n].includes(i)){stack=stack.filter(k=>k!==i);message='';if(stack.length===orders[n].length&&orders[n].every(k=>stack.includes(k)))phase='transfer';refresh();}return;}e.preventDefault();drag={id:i,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,p:e.pointerId,touch:e.pointerType==='touch'};b.setPointerCapture(e.pointerId)};return b});
function local(e){let b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function applySauce(x,y){
let added=0;
cells.forEach(([a,b],i)=>{if(ladle.loaded>.005&&!paint.has(i)&&Math.hypot((x-geo.x)/geo.r-a,(y-geo.y)/geo.r-b)<.35){paint.add(i);added++;ladle.loaded=Math.max(0,ladle.loaded-.010)}});
if(added>0)sfx.sauce();
if(paint.size>=cells.length*.70){phase='top';ladle.dragging=false;message='';sfx.lift();refresh();}

}
function sauceMove(x,y){
ladle.x=x;ladle.y=y;
const b=cv.getBoundingClientRect(),tubPos=tub(b.width,b.height);
if(Math.hypot(x-tubPos.x,y-tubPos.y)<tubPos.r*1.2){if(ladle.loaded===0){ladle.loaded=1;sfx.dip();message='Sleven är fylld – bred ut såsen över pizzan!';refresh();}}
else if(ladle.loaded>0&&Math.hypot(x-geo.x,y-geo.y)<geo.r*1.10)applySauce(x,y);
}
function paddleMove(x,y,now){
const w=cv.clientWidth,h=cv.clientHeight;
let dx=x-paddle.lastX,dy=y-paddle.lastY,elapsed=Math.max(16,now-paddle.lastT);
paddle.lastX=x;paddle.lastY=y;paddle.lastT=now;paddle.x=x;paddle.y=y;
if(!paddle.carrying){
if(Math.hypot(x-geo.x,y-geo.y)<geo.r*.55){paddle.carrying=true;paddle.slip=0;paddle.ox=0;paddle.oy=0;sfx.lift();message=phase==='retrieve'?'För pizzan lugnt till kartongen.':'Bra! För nu pizzan lugnt till ugnen.';refresh();}
return;
}
let speed=Math.hypot(dx,dy)/elapsed/Math.max(.55,Math.min(w,h)/650);
let dt=Math.min(.05,elapsed/1000);paddle.slip=Math.max(0,paddle.slip+dt*(speed>1.15?(speed-1.15)*2.1:-1.6));paddle.ox=(paddle.ox||0)*.72-dx*.28;paddle.oy=(paddle.oy||0)*.72-dy*.28;
if(paddle.slip>1.1){paddle.carrying=false;paddle.dragging=false;paddle.slip=0;sfx.slip();message='Oj! Pizzan gled av spaden. Försök lyfta den igen.';refresh();return;}
if(phase==='retrieve'){const b=boxPos(w,h);if(Math.hypot(x-b.x,y-b.y)<b.r*.55){phase='boxed';paddle.dragging=false;paddle.carrying=false;message='';sfx.boxFold();refresh();}return;}
const o=oven(w,h);
if(Math.pow((x-o.x)/o.rx,2)+Math.pow((y-o.y)/o.ry,2)<1){
phase='baking';bake=performance.now();__ovenDinged=false;paddle.dragging=false;paddle.carrying=false;message='';sfx.ovenIn();refresh();
}
}
cv.onpointerdown=e=>{
if(ladle.dragging||paddle.dragging||drag||finished)return;let [x,y]=local(e),w=cv.clientWidth,h=cv.clientHeight;
if(phase==='baking'){const o=oven(w,h);if(Math.pow((x-o.x)/o.rx,2)+Math.pow((y-o.y)/o.ry,2)<1){if(performance.now()-bake>=4500){phase='retrieve';message='';refresh()}else{message='Snart klar – vänta tills mätaren är grön!';refresh()}}return;}
if(phase==='boxed'){const b=boxPos(w,h);if(Math.abs(x-b.x)<b.r*1.2&&Math.abs(y-b.y)<b.r*2.2){phase='served';served=performance.now();sfx.handover();message='Tack för pizzan!';refresh();}return;}
if(phase==='sauce'){let p=homeLadle(w,h),t=tub(w,h);if(Math.hypot(x-p.x,y-p.y)<Math.max(39,w*.10)||Math.hypot(x-t.x,y-t.y)<t.r*1.3){e.preventDefault();ladle.dragging=true;ladle.pointer=e.pointerId;cv.setPointerCapture(e.pointerId);sauceMove(x,y)}}
else if(phase==='transfer'||phase==='retrieve'){let p=homePaddle(w,h);if(Math.hypot(x-p.x,y-p.y)<Math.max(45,w*.12)){e.preventDefault();paddle.dragging=true;paddle.pointer=e.pointerId;paddle.lastX=x;paddle.lastY=y;paddle.lastT=performance.now();paddle.slip=0;cv.setPointerCapture(e.pointerId);paddleMove(x,y,performance.now());}}
};
function move(e){
if(drag&&drag.p===e.pointerId){drag.x=e.clientX;drag.y=e.clientY;}
if(ladle.dragging&&ladle.pointer===e.pointerId){const [x,y]=local(e);sauceMove(x,y);}
if(paddle.dragging&&paddle.pointer===e.pointerId){const [x,y]=local(e);paddleMove(x,y,performance.now());}
}
function up(e){
if(ladle.pointer===e.pointerId){ladle.dragging=false;ladle.pointer=null;ladle.x=0;ladle.y=0;}
if(paddle.pointer===e.pointerId){
if(paddle.dragging&&paddle.carrying&&['transfer','retrieve'].includes(phase)){message='Håll kvar pizzan på spaden hela vägen in i ugnen!';refresh();}
paddle.dragging=false;paddle.carrying=false;paddle.pointer=null;paddle.slip=0;
}
if(!drag||drag.p!==e.pointerId)return;
let [x,y]=local(e);
if(e.type!=='pointercancel'&&phase==='top'&&(Math.hypot(x-geo.x,y-geo.y)<geo.r*(drag.touch?1.30:1.15)||(drag.touch&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<14))){
stack.push(drag.id);message='';
if(stack.length===orders[n].length&&orders[n].every(i=>stack.includes(i))){phase='transfer';sfx.topping(drag.id);}
else if(stack.length>=orders[n].length){sfx.wrong();message='Fel pålägg: '+stack.filter(i=>!orders[n].includes(i)).map(i=>names[i]).join(', ')+'. Tryck på fel ingrediens för att ta bort den.';}
else sfx.topping(drag.id);
refresh();
}
drag=null;
}
window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
function reset(){if(finished)return;phase='sauce';paint.clear();stack=[];drag=null;ladle.dragging=false;ladle.loaded=0;paddle.dragging=false;paddle.carrying=false;paddle.slip=0;message='';refresh();}
q('Reset').onclick=reset;
q('Undo').onclick=()=>{stack.pop();message='';refresh()};
q('Action').onclick=()=>{if(phase==='ready'){phase='served';served=performance.now();refresh()}};


function drawLadle(c,x,y,loaded){
c.save();c.translate(x,y);c.rotate(-.63);
c.shadowColor='#39291f66';c.shadowBlur=6;c.shadowOffsetY=3;
let metal=c.createLinearGradient(-7,0,7,0);metal.addColorStop(0,'#526169');metal.addColorStop(.24,'#c7d0d2');metal.addColorStop(.45,'#f9fcfb');metal.addColorStop(.65,'#a6b2b5');metal.addColorStop(1,'#56646b');
round(c,-5,9,10,49,5,metal);round(c,-7,42,14,24,6,metal);
c.shadowBlur=0;c.shadowOffsetY=0;round(c,-2,46,3,14,1,'#f5faf9');ellipse(c,0,60,2.4,3.8,'#46535a');
let rim=c.createLinearGradient(-21,-14,20,17);rim.addColorStop(0,'#f6fcff');rim.addColorStop(.32,'#aebdc1');rim.addColorStop(.6,'#52636b');rim.addColorStop(.82,'#e1e9e9');rim.addColorStop(1,'#74868c');
ellipse(c,0,3,22,18,'#596970');ellipse(c,0,0,22,17,rim);
let bowl=c.createRadialGradient(-7,-6,1,2,2,20);bowl.addColorStop(0,'#f3f8f7');bowl.addColorStop(.45,'#9baeb4');bowl.addColorStop(.8,'#53666f');bowl.addColorStop(1,'#c7d4d7');
ellipse(c,0,0,18.5,13.7,bowl);
if(loaded>0){let sauce=c.createRadialGradient(-5,-5,1,0,0,18);sauce.addColorStop(0,'#f08a50');sauce.addColorStop(.5,'#c9482b');sauce.addColorStop(1,'#8e251d');ellipse(c,0,2,17,11,sauce);for(let j=0;j<12;j++){let t=j*2.399,k=Math.sqrt(j/12);ellipse(c,Math.cos(t)*k*13,2+Math.sin(t)*k*8,1.1,.7,j%2?'#e98b55':'#923422');}}
c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,20,15,0,3.6,5.3);c.stroke();c.restore();
}
function drawPaddle(c,x,y,r){
c.save();c.translate(x,y);c.scale(r/70,r/70);c.rotate(-.16);
function blade(){c.beginPath();c.moveTo(-64,-47);c.quadraticCurveTo(-77,0,-64,47);c.quadraticCurveTo(-58,61,-38,62);c.lineTo(26,59);c.quadraticCurveTo(51,55,62,18);c.lineTo(77,10);c.lineTo(145,9);c.quadraticCurveTo(157,9,157,0);c.quadraticCurveTo(157,-9,145,-9);c.lineTo(77,-10);c.lineTo(62,-18);c.quadraticCurveTo(51,-55,26,-59);c.lineTo(-38,-62);c.quadraticCurveTo(-58,-61,-64,-47);c.closePath();}
c.save();c.translate(0,5);c.shadowColor='#38261e66';c.shadowBlur=8;blade();c.fillStyle='#77502f';c.fill();c.restore();
let wood=c.createLinearGradient(-60,-65,65,65);wood.addColorStop(0,'#f4d5a0');wood.addColorStop(.38,'#d7a86c');wood.addColorStop(.7,'#e8c38b');wood.addColorStop(1,'#a97642');blade();c.fillStyle=wood;c.fill();
c.save();blade();c.clip();for(let j=0;j<34;j++){let yy=-66+j*4; c.beginPath();c.moveTo(-80,yy);for(let xx=-80;xx<=165;xx+=5)c.lineTo(xx,yy+Math.sin(xx*.043+j*1.7)*1.8+Math.sin(xx*.11+j)*.6);c.strokeStyle=j%4===0?'#80512d45':'#fff0c72c';c.lineWidth=j%4===0?1.1:.7;c.stroke();}
let bevel=c.createLinearGradient(-75,0,-45,0);bevel.addColorStop(0,'#fff0c7');bevel.addColorStop(1,'#fff0c700');c.fillStyle=bevel;c.fillRect(-75,-65,30,130);
c.restore();blade();c.strokeStyle='#946337';c.lineWidth=1.5;c.stroke();
c.beginPath();c.moveTo(-62,-44);c.quadraticCurveTo(-70,0,-62,44);c.strokeStyle='#fff0c7';c.lineWidth=2;c.stroke();
ellipse(c,146,0,4,3,'#765132');ellipse(c,146,-.5,2.5,1.7,'#493522');c.restore();
}
function drawOpenBox(c,x,y,r){
c.save();c.translate(x,y);c.scale(r/70,r/70);
function poly(p,fill,stroke='#a98a60',lw=1){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function shade(x,y,X,Y,stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach(([p,k])=>g.addColorStop(p,k));return g;}
const board=shade(-70,-130,65,75,[[0,'#fff0d2'],[.5,'#e4cba3'],[1,'#c7a77b']]);
c.shadowColor='#39261966';c.shadowBlur=10;c.shadowOffsetY=7;poly([[-79,-64],[79,-64],[82,79],[-82,79]],'#a48259',null);c.shadowBlur=0;c.shadowOffsetY=0;
// The lid projects away from the viewer, with its hinge sharing the rear edge of the base.
poly([[-76,-64],[76,-64],[64,-155],[-64,-155]],board);
poly([[-76,-64],[-64,-155],[-70,-162],[-84,-67]],'#b89a70');
poly([[76,-64],[64,-155],[70,-162],[84,-67]],'#a98a62');
poly([[-70,-162],[70,-162],[64,-155],[-64,-155]],'#f7e5c4');
poly([[-64,-72],[64,-72],[55,-146],[-55,-146]],shade(0,-146,0,-72,[[0,'#ead5b2'],[1,'#c5a77e']]),'#c5aa81');
poly([[-76,-64],[-64,-72],[64,-72],[76,-64]],'#96764f');
c.strokeStyle='#795b3b';c.lineWidth=2;c.beginPath();c.moveTo(-72,-65);c.lineTo(72,-65);c.stroke();
// Deep tray: rear, left and right inner walls meet the recessed floor.
poly([[-79,-64],[79,-64],[79,73],[-79,73]],board);
poly([[-79,-64],[79,-64],[68,-54],[-68,-54]],'#a88a61');
poly([[-79,-64],[-68,-54],[-68,61],[-79,73]],shade(-79,0,-68,0,[[0,'#f3dfb9'],[1,'#ad8d61']]));
poly([[79,-64],[68,-54],[68,61],[79,73]],shade(68,0,79,0,[[0,'#9f8059'],[1,'#e6cda5']]));
poly([[-68,-54],[68,-54],[68,61],[-68,61]],shade(0,-54,0,61,[[0,'#c6a77d'],[.2,'#e0c49b'],[1,'#ead2ad']]),null);
for(let j=0;j<180;j++){let xx=Math.sin(j*12.9898)*65,yy=Math.cos(j*78.233)*55;ellipse(c,xx,yy+3,.65,.35,'#9c79542e');}
poly([[-79,73],[79,73],[79,81],[-79,81]],'#b09269');
poly([[-79,73],[-68,61],[68,61],[79,73]],'#f5e1bc');
poly([[-79,-64],[-68,-54],[-59,-59],[-65,-69]],'#e9d0a6');
poly([[79,-64],[68,-54],[59,-59],[65,-69]],'#d6b98e');
poly([[-79,73],[-68,61],[-59,65],[-65,73]],'#d2b58a');
poly([[79,73],[68,61],[59,65],[65,73]],'#d2b58a');
c.strokeStyle='#8c6b46';c.lineWidth=1;c.beginPath();c.moveTo(-65,76);c.lineTo(65,76);c.stroke();
c.fillStyle='#98784f';c.beginPath();c.arc(0,73,6,0,Math.PI,true);c.fill();
c.restore();}
function drawBox(c,x,y,r,closed){
if(!closed){drawOpenBox(c,x,y,r);return;}
c.save();c.translate(x,y);c.scale(r/70,r/70);
const paper=c.createLinearGradient(-70,-75,70,75);paper.addColorStop(0,'#fff6df');paper.addColorStop(.55,'#e9d8b8');paper.addColorStop(1,'#c7ab80');
c.shadowColor='#392a2266';c.shadowBlur=9;c.shadowOffsetY=5;round(c,-77,-76,154,154,5,'#92704b');c.shadowBlur=0;c.shadowOffsetY=0;
round(c,-75,-75,150,146,4,paper);round(c,-69,-69,138,134,3,closed?paper:'#bfa37a');
if(!closed){round(c,-75,-132,150,59,4,paper);round(c,-69,-127,138,48,3,'#e5d0ac');c.strokeStyle='#9f825d';c.lineWidth=2;c.beginPath();c.moveTo(-70,-74);c.lineTo(70,-74);c.stroke();}
c.fillStyle='#b2956c';c.fillRect(-75,65,150,9);c.fillRect(-75,-73,6,138);c.fillRect(69,-73,6,138);
for(let j=0;j<90;j++){let xx=Math.sin(j*12.9898)*68,yy=Math.cos(j*78.233)*62;ellipse(c,xx,yy,.6,.35,'#9b79502b');}
if(closed){c.strokeStyle='#315646';c.lineWidth=2;c.strokeRect(-63,-62,126,122);c.save();c.translate(0,-5);c.strokeStyle='#087a50';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-32,-32);c.lineTo(32,32);c.moveTo(32,-32);c.lineTo(-32,32);c.stroke();for(let j=0;j<3;j++){c.beginPath();c.moveTo(-35+j*6,-39-j*5);c.lineTo(-20+j*6,-24-j*5);c.stroke();}ellipse(c,0,0,35,35,'#087a50');ellipse(c,0,0,31,31,'#f7ca78');ellipse(c,0,0,28,28,'#e4a957');for(let j=0;j<8;j++){let a=j*Math.PI/4;ellipse(c,Math.cos(a)*21,Math.sin(a)*21,4,4,j%3===0?'#f8e9c8':'#d8492e');}c.fillStyle='#17291f';c.textAlign='center';c.font='900 19px Arial';c.fillText('ALFTA',0,4);c.font='900 5.5px Arial';c.fillText('RESTAURANG & PIZZERIA',0,11);c.restore();c.fillStyle='#a13f32';c.fillRect(-38,45,76,2);c.font='italic 8px Georgia';c.fillText('God jul!',0,55);}
else{c.fillStyle='#315646';c.textAlign='center';c.font='bold 11px Georgia';c.fillText('ALFTA RESTAURANG',0,-105);c.fillText('& PIZZERIA',0,-91);}
c.restore();}
function showVictoryModal(){
if(finished)return;finished=true;sfx.win();
window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'pizza'}}));
try{localStorage.setItem('juljakten.alftapizza.complete','1');}catch{}
q('Ticket').innerHTML='<div class="pz-head"><b>Alla pizzor klara!</b><span class="pz-guest">God jul!</span></div>';
q('Hint').textContent='Uppdrag slutfört!';
q('Action').disabled=true;q('Reset').disabled=true;q('Undo').disabled=true;
tiles.forEach(b=>b.disabled=true);__syncPizzaTray();
const modal=document.createElement('div');
modal.id='pzWinModal';
modal.innerHTML='<div class="pz-win-card"><div class="pz-win-stars">★ ★ ★</div><h2>Alla pizzor klara!</h2><p>'+guests.length+' nöjda kunder · God jul!</p><p>Alfta Restaurang &amp; Pizzeria tackar för hjälpen!</p><button type="button" id="pzWinBack">Tillbaka till Alfta</button></div>';
q('Stage').append(modal);
modal.querySelector('#pzWinBack').onclick=exit;
}
function draw(t){if(closed)return;if(phase==='baking'){if(t-bake<4500){sfx.ovenCrackle();__syncPizzaTray(t);}else{if(!__ovenDinged){__ovenDinged=true;sfx.ovenDing();}phase='retrieve';message='';refresh();}}else if(phase==='sauce'||(paddle.carrying&&['transfer','retrieve'].includes(phase))){__syncPizzaTray(t);}let w=cv.clientWidth,h=cv.clientHeight,d=getAdaptivePixelRatio({kind:'2d'});if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);g.fillStyle=grad(g,0,h,'#f1dfc7','#c7a58b');g.fillRect(0,0,w,h);let wall=h*.49;for(let y=0;y<wall;y+=27)for(let x=-40;x<w;x+=80){g.strokeStyle='#a8867140';g.strokeRect(x+(Math.floor(y/27)%2)*40,y,80,27)}round(g,w*.03,h*.07,w*.29,h*.31,12,'#805f50');round(g,w*.04,h*.085,w*.27,h*.28,9,'#3b3733');round(g,w*.06,h*.13,w*.23,h*.19,30,'#221d1b');if(phase==='baking'){ellipse(g,w*.175,h*.27,w*.10,h*.035,'#ed923b');for(let j=0;j<8;j++)ellipse(g,w*(.09+j*.024),h*.25+Math.sin(t/160+j)*5,6,12,'#ffb84e')}g.fillStyle='#fff0ce';g.font='bold '+Math.max(10,Math.min(h*.026,w*.030))+'px system-ui';g.textAlign='center';g.fillText('PIZZAUGN',w*.175,h*.11);round(g,w*.33,h*.025,w*.33,h*.09,8,'#365b47');g.fillStyle='#fff1d8';g.font='bold '+Math.max(9,Math.min(h*.035,w*.034))+'px Georgia';g.fillText('ALFTA PIZZERIA',w*.495,h*.078);
let __pzCustZ=Math.min(w*.105,h*.19)/100,__pzCustY=__kMob?.isMobile()&&h>w?wall-__pzCustZ*90:h*.34;g.save();g.translate(w*.47+(phase==='served'?Math.max(0,Math.min(1,(t-served-950)/850))*w*.65:0)-Math.max(0,1-(t-arrival)/600)*w*.22,__pzCustY+(phase==='served'?Math.sin(t/85)*Math.max(0,Math.min(1,(t-served-950)/850))*3:0));g.scale(__pzCustZ,__pzCustZ);g.globalAlpha=Math.min(1,(t-arrival)/450);portrait(g,guests[n][1],guests[n][2],['#e3b18a','#f0c4a0','#d3a17b','#e8b99a','#d7a47e'][n],t,n);g.restore();g.fillStyle=grad(g,wall,h-wall,'#c9a27b','#98734f');g.fillRect(0,wall,w,h-wall);g.fillStyle='#f5d6a5';g.fillRect(0,wall,w,5);
let x=w*.45,y=h*.75,r=Math.min(w*.24,h*.225);
geo={x,y,r};
if(phase==='retrieve'){const o=oven(w,h);geo={x:o.x,y:o.y,r:Math.min(w*.09,h*.07)};x=o.x;y=o.y;r=geo.r;}
if(['transfer','retrieve'].includes(phase)&&paddle.carrying){x=paddle.x;y=paddle.y;r=Math.min(w*.24,h*.225);}
if(phase==='baking'){x=w*.175;y=h*.255;r=Math.min(w*.09,h*.07);}
if(['retrieve','boxed'].includes(phase)){const b=boxPos(w,h);drawBox(g,b.x,b.y,b.r,false);if(phase==='boxed'){x=b.x;y=b.y;r=b.r*.86;}}
if(['ready','served'].includes(phase)){const b=boxPos(w,h),age=t-served,p=phase==='served'?Math.min(1,Math.max(0,age/650)):0,e=p*p*(3-2*p),leave=phase==='served'?Math.max(0,Math.min(1,(age-950)/850)):0;let bx=b.x+leave*w*.65,by=b.y+(h*.43-b.y)*e,br=b.r*(1-.45*e);if(phase==='served'&&age>350){let reach=Math.min(1,(age-350)/300);for(let side of [-1,1]){g.strokeStyle=guests[n][2];g.lineWidth=br*.34;g.lineCap='round';g.beginPath();g.moveTo(bx+side*br*1.25,h*.40);g.lineTo(bx+side*br*.85,by+br*.2*reach);g.stroke();}}drawBox(g,bx,by,br,true);if(phase==='served'&&age>500){for(let side of [-1,1])ellipse(g,bx+side*br*.92,by+br*.15,br*.15,br*.22,['#e3b18a','#f0c4a0','#d3a17b','#e8b99a','#d7a47e'][n]);}}
if(!['ready','served'].includes(phase)){
if(['transfer','retrieve'].includes(phase)&&paddle.carrying){drawPaddle(g,x,y,r);let k=Math.min(r*.32,Math.hypot(paddle.ox||0,paddle.oy||0));let a=Math.atan2(paddle.oy||0,paddle.ox||0);x+=Math.cos(a)*k;y+=Math.sin(a)*k;}
ellipse(g,x,y+5,r*1.1,r*1.1,'#70513b');ellipse(g,x,y,r*1.06,r*1.06,'#d7c6a9');ellipse(g,x,y,r,r,['retrieve','boxed','ready','served'].includes(phase)?'#c9863d':'#e9bd7d');ellipse(g,x,y,r*.9,r*.9,'#f4d49b');g.save();g.beginPath();g.arc(x,y,r*.88,0,7);g.clip();if(phase==='sauce'){for(let i of paint){let [a,b]=cells[i];ellipse(g,x+a*r*.88,y+b*r*.88,r*.16,r*.16,'#bd4935')}}else{ellipse(g,x,y,r*.88,r*.88,'#bc4933');for(let j=0;j<100;j++){let a=j*2.399,k=Math.sqrt(j/100)*r*.83;ellipse(g,x+Math.cos(a)*k,y+Math.sin(a)*k,r*.018,r*.012,'#e1764c')}}if(stack.includes(0)){let baked=phase==='retrieve'||phase==='boxed'||(phase==='baking'&&t-bake>2200);if(baked){for(let j=0;j<145;j++){let a=j*2.399,k=Math.sqrt((j+.5)/145)*r*.82,xx=x+Math.cos(a)*k,yy=y+Math.sin(a)*k;ellipse(g,xx,yy,r*(.075+.045*(.5+.5*Math.sin(j*3.1))),r*(.06+.04*(.5+.5*Math.cos(j*2.7))),['#f5d58b','#f9e3a8','#ffeab7','#efc879'][j%4]);}for(let j=0;j<38;j++){let a=j*2.399+.8,k=Math.sqrt((j+.5)/38)*r*.79;ellipse(g,x+Math.cos(a)*k,y+Math.sin(a)*k,r*(.012+j%3*.009),r*.015,j%3?'#dca456':'#b77a3b');}}else{for(let j=0;j<110;j++){let a=j*2.399,k=Math.sqrt((j+.5)/110)*r*.82;item(g,0,x+Math.cos(a)*k,y+Math.sin(a)*k,r*.085);}}}for(let id of stack){if(id===0)continue;let count=id===3?12:9;for(let j=0;j<count;j++){let a=j*2.399+id*.78,k=Math.sqrt((j+.5)/count)*r*.76;g.save();let xx=x+Math.cos(a)*k,yy=y+Math.sin(a)*k;g.translate(xx,yy);if(id===3)g.rotate(j*2.399);item(g,id,0,0,r*.13);g.restore();}}
g.restore();}
if(phase==='boxed'){const b=boxPos(w,h),ay=b.y-b.r*2.15+Math.sin(t/180)*5;g.save();g.shadowColor='#39291f66';g.shadowBlur=5;g.fillStyle='#ffcb59';g.strokeStyle='#65421e';g.lineWidth=2;g.beginPath();g.moveTo(b.x-7,ay-18);g.lineTo(b.x+7,ay-18);g.lineTo(b.x+7,ay);g.lineTo(b.x+17,ay);g.lineTo(b.x,ay+18);g.lineTo(b.x-17,ay);g.lineTo(b.x-7,ay);g.closePath();g.fill();g.stroke();g.restore();}
if(phase==='sauce'){
const b=tub(w,h),l=ladle.dragging?{x:ladle.x,y:ladle.y}:homeLadle(w,h);
ellipse(g,b.x,b.y+5,b.r*1.15,b.r*.72,'#77513a');
ellipse(g,b.x,b.y,b.r*1.2,b.r*.68,'#e1c4a4');
ellipse(g,b.x,b.y,b.r,b.r*.50,'#b5392a');
ellipse(g,b.x-b.r*.2,b.y-b.r*.13,b.r*.34,b.r*.1,'#e96b4a');
g.font='bold '+Math.max(11,Math.min(16,w*.035))+'px system-ui';g.textAlign='center';g.fillStyle='#fff7e6';g.fillText('TOMATSÅS',b.x,b.y-b.r*.9);
drawLadle(g,l.x,l.y,ladle.loaded);
}
if(['transfer','retrieve'].includes(phase)){
const p=paddle.dragging?{x:paddle.x,y:paddle.y}:homePaddle(w,h),__pzPadR=__kMob?.isMobile()&&h>w?Math.min(w*.14,h*.14):Math.min(w*.24,h*.225);
if(!paddle.carrying)drawPaddle(g,p.x,p.y,__pzPadR);
g.font='bold '+Math.max(11,Math.min(16,w*.037))+'px system-ui';g.textAlign='center';g.fillStyle='#fff8e4';
if(!paddle.carrying)g.fillText('PIZZASPADE',p.x,p.y-__pzPadR*.62);
else{g.fillText('BALANS',w*.76,h*.63);round(g,w*.65,h*.66,w*.23,12,5,'#4c493f');round(g,w*.65,h*.66,w*.23*Math.min(1,paddle.slip/1.1),12,5,'#f3a849');}
}
if(phase==='baking'){
const progress=Math.min(1,(t-bake)/4500),bx=w*.04,by=h*.405,bw=w*.27,bh=Math.max(17,h*.033);
round(g,bx-5,by-26,bw+10,bh+45,8,'#332b27e8');
round(g,bx,by,bw,bh,7,'#745543');
round(g,bx,by,Math.max(1,bw*progress),bh,7,progress>=1?'#70c875':'#f6b756');
g.textAlign='center';g.font='bold '+Math.max(10,Math.min(16,w*.033))+'px system-ui';g.fillStyle='#fffbe7';
g.fillText(progress>=1?'KLAR!':'GRÄDDAR '+Math.round(progress*100)+' %',bx+bw/2,by-7);
if(progress>=1){g.strokeStyle='#7bec82';g.lineWidth=5;g.strokeRect(w*.055,h*.125,w*.24,h*.25);}
}
if(drag){let b=cv.getBoundingClientRect();item(g,drag.id,drag.x-b.left,drag.y-b.top,28)}if(phase==='served'&&t-served>1850){if(n===guests.length-1){showVictoryModal();return}else{n++;arrival=t;reset()}}raf=requestAnimationFrame(draw)}
function exit(){if(closed)return;closed=true;__stopPizzaMusic?.();cancelAnimationFrame(raf);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('keydown',key);__kMob?.dispose();root.remove();onExit()}function key(e){if(e.key==='Escape')exit()}window.addEventListener('keydown',key);__kMob=attachKitchenContextualUI(root,{theme:'pizza',stageEl:q('Stage'),footerEl:q('Footer'),exitSelector:'#pzExit',onUndo:()=>q('Undo').onclick(),onReset:()=>q('Reset').onclick(),onCardPointerDown:(e,btn)=>{if(finished)return;if(phase==='top'&&!drag){const ord=orders[n]||[],extras=stack.filter(i=>!ord.includes(i));if(extras.length){const bad=extras[0];stack=stack.filter(k=>k!==bad);message='';if(stack.length===ord.length&&ord.every(k=>stack.includes(k)))phase='transfer';refresh();return;}const nid=ord.find(i=>!stack.includes(i));if(nid!==undefined){e.preventDefault();drag={id:nid,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,p:e.pointerId,touch:e.pointerType==='touch'};try{btn.setPointerCapture(e.pointerId)}catch{}}}else if(phase==='boxed'){phase='served';served=performance.now();sfx.handover();message='Tack för pizzan!';refresh();}else if(phase==='ready'){phase='served';served=performance.now();sfx.handover();refresh();}}});q('Exit').onclick=exit;refresh();raf=requestAnimationFrame(draw)
}
