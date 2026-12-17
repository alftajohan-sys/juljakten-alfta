export function startLin(T,renderer,onExit){
const root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#30251e;touch-action:none';document.body.append(root);const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;touch-action:none';root.append(cv);const g=cv.getContext('2d');let raf,scale=1,ox=0,oy=0,drag=null,brush=null,stage=0,closed=false,audio,finish=0,notice='',noticeAt=0;const items=[],dust=[],spark=[];let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function rr(x,y,w,h,r,c){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()}function lg(x,y,X,Y,a,b){let q=g.createLinearGradient(x,y,X,Y);q.addColorStop(0,a);q.addColorStop(1,b);return q}function text(t,x,y,size=16,c='#fff3d8',weight=600){g.font=weight+' '+size+'px system-ui';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}function ellipse(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=c;g.fill()}function shade(x,y,r,a,b){let q=g.createRadialGradient(x-r*.35,y-r*.45,2,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q}function shadow(fn){g.save();g.shadowColor='#26150c66';g.shadowBlur=15;g.shadowOffsetY=8;fn();g.restore()}


const defs=[['Kavel','roll',125,174,330,365],['Visp','whisk',200,174,560,420],['Slev','spoon',275,174,710,350],['Mjöl','flour',755,180,185,420],['Skål','bowl',850,180,445,335],['Plåt','tray',850,260,805,470],['Degskrapa','scraper',125,260,620,340],['Bröd','bread',200,260,350,490]];
defs.forEach(([name,kind,tx,ty,x,y])=>items.push({name,kind,tx,ty,x,y,angle:(rand()-.5)*1.5,done:false,stage:0}));
for(let i=0;i<6;i++)items.push({name:'Skräp',kind:i%2?'paper':'dough',x:170+i*125,y:565+rand()*40,tx:890,ty:590,angle:rand()*2,stage:2,done:false});
[['Krans','wreath',660,165,240,420],['Julstjärna','star',500,130,440,440],['Girlang','garland',500,245,700,430]].forEach(([name,kind,tx,ty,x,y])=>items.push({name,kind,tx,ty,x,y,angle:.4,stage:3,done:false}));
for(let j=0;j<9;j++){let cx=120+rand()*760,cy=330+rand()*190;for(let i=0;i<85;i++){let a=rand()*6.283,r=Math.sqrt(rand());dust.push({x:cx+Math.cos(a)*r*65,y:cy+Math.sin(a)*r*35,r:1+rand()*5,a:.25+rand()*.65,done:false})}}
function sound(good=true){try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();audio.resume();let o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.setValueAtTime(good?520:160,audio.currentTime);o.frequency.exponentialRampToValueAtTime(good?850:110,audio.currentTime+.12);v.gain.setValueAtTime(.055,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+.19)}catch{}}
function line(x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function obj(kind,x,y,a=0,k=1){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.shadowColor='#36201355';g.shadowBlur=6;g.shadowOffsetY=4;
switch(kind){
case 'roll':rr(-43,-5,86,10,5,'#87512b');rr(-29,-13,58,26,10,lg(0,-13,0,13,'#e9c28a','#9d6234'));for(let i=0;i<4;i++)line(-23,-8+i*5,23,-8+i*5,'#9b683844',1);break;
case 'whisk':rr(-6,0,12,36,5,lg(-6,0,6,0,'#805033','#d5a26b'));for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,-15,6+i*4,24,0,0,7);g.strokeStyle='#cbd3d0';g.lineWidth=2;g.stroke()}break;
case 'spoon':rr(-5,-4,10,43,5,'#a46b3c');ellipse(0,-17,16,23,shade(0,-17,24,'#edc28a','#956039'));ellipse(0,-17,10,16,'#b67e48');break;
case 'flour':rr(-26,-32,52,64,5,lg(-26,0,26,0,'#d0b48b','#fff1d2'));rr(-26,-32,52,8,2,'#aa8d64');rr(-22,-7,44,26,3,'#b55c48');text('MJÖL',0,6,12);break;
case 'bowl':ellipse(0,8,35,23,shade(0,0,36,'#d8e4de','#527b7b'));ellipse(0,-5,35,15,'#d8e3dd');ellipse(0,-5,29,11,'#648985');break;
case 'tray':rr(-43,-27,86,54,7,lg(0,-27,0,27,'#d1d6d3','#66716e'));rr(-36,-20,72,40,4,'#596361');rr(-32,-16,64,32,3,'#78827e');break;
case 'scraper':rr(-25,-20,50,43,4,lg(-25,0,25,0,'#aab8b7','#f2f3e9'));rr(-28,-25,56,12,4,'#795039');break;
case 'bread':ellipse(0,0,35,22,shade(0,0,35,'#e8ad55','#88491e'));for(let i=-1;i<=1;i++)line(i*15-5,-9,i*15+5,9,'#f4d18c',3);break;
case 'paper':g.beginPath();for(let i=0;i<10;i++){let a=i*6.283/10,r=15+(i%3)*4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle='#e8dfcb';g.fill();line(-10,-6,9,8,'#b6a58b',2);line(7,-9,-3,10,'#c2b49c',2);break;
case 'dough':ellipse(0,0,24,17,shade(0,0,25,'#d9b477','#9e7447'));ellipse(-7,-5,8,6,'#e8c68b');break;
case 'wreath':for(let i=0;i<28;i++){let a=i*6.283/28;g.save();g.rotate(a);ellipse(0,-29,9,17,i%2?'#426b47':'#254d38');g.restore()}for(let i=0;i<7;i++){let a=i*6.283/7;ellipse(Math.cos(a)*29,Math.sin(a)*29,4,4,'#bd493b')}break;
case 'star':g.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?13:32;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle=shade(0,0,32,'#fff0ac','#c58b32');g.fill();break;
case 'garland':for(let i=0;i<19;i++){let x=-65+i*7,y=18*Math.sin(i/18*Math.PI);ellipse(x,y,10,7,i%2?'#426b47':'#254d38');if(i%3===0)ellipse(x,y+5,3,3,'#e5ad55')}break;
}g.restore()}
function slot(it){g.save();g.globalAlpha=.22;obj(it.kind,it.tx,it.ty,0,.8);g.restore();text(it.name,it.tx,it.ty+43,11,'#ead8ba')}
function advance(){if(stage===0&&items.filter(i=>i.stage===0).every(i=>i.done)||stage===1&&dust.every(d=>d.done)||stage===2&&items.filter(i=>i.stage===2).every(i=>i.done)||stage===3&&items.filter(i=>i.stage===3).every(i=>i.done)){stage++;sound();if(stage===4)finish=performance.now();}}
function clean(x,y){let n=0;for(let d of dust)if(!d.done&&Math.hypot(d.x-x,d.y-y)<38){d.done=true;n++}if(n&&rand()<.12)sound();advance()}
function draw(t){if(closed)return;let w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}scale=Math.min(w/1000,h/700);ox=(w-1000*scale)/2;oy=(h-700*scale)/2;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#30251e';g.fillRect(0,0,w,h);g.translate(ox,oy);g.scale(scale,scale);
g.fillStyle=lg(0,0,0,700,'#d8c0a0','#8b593b');g.fillRect(0,0,1000,700);for(let i=0;i<14;i++)rr(i*74,75,70,230,2,i%2?'#c5ad8b':'#d0b899');
rr(365,85,270,140,8,'#63442e');rr(374,94,252,122,4,lg(0,94,0,216,'#233c55','#7594a1'));g.save();g.beginPath();g.rect(374,94,252,122);g.clip();for(let i=0;i<55;i++){let z=i%5/4;ellipse(374+(i*79+t*.003*(1+z))%252,94+(i*37+t*.012*(1+z))%122,1+z,1+z,'#eef5f3bb')}g.restore();rr(496,94,7,122,0,'#9c7953');rr(374,152,252,6,0,'#9c7953');
for(let x of [65,715]){shadow(()=>rr(x,100,220,195,8,'#694831'));rr(x+8,108,204,179,4,'#4e3829');rr(x+8,211,204,8,2,'#a3784c');rr(x+8,285,204,8,2,'#a3784c')}
g.fillStyle=lg(0,300,0,550,'#d3a875','#a46c40');g.fillRect(0,300,1000,245);for(let i=0;i<24;i++)line(0,304+i*10,1000,304+i*10,'#754a2c25',1);rr(0,539,1000,13,2,'#70472d');g.fillStyle=lg(0,552,0,700,'#ad9a81','#75634e');g.fillRect(0,552,1000,148);for(let i=0;i<12;i++)line(500+(i-6)*55,552,(i-6)*140+500,700,'#66584655',1);line(0,610,1000,610,'#66584655',1);
if(stage>=2){rr(852,557,76,76,8,lg(852,0,928,0,'#607b70','#354d45'));ellipse(890,558,40,11,'#273b35');text('SKRÄP',890,601,12)}
for(let it of items){if(it.stage===stage&&!it.done&&it.stage!==2)slot(it);if(it.done&&it.stage!==2)obj(it.kind,it.tx,it.ty,0,.8)}
for(let d of dust)if(!d.done){g.globalAlpha=d.a;ellipse(d.x,d.y,d.r,d.r*.65,'#fff5dc')}g.globalAlpha=1;
for(let it of items)if(!it.done&&it!==drag&&it.stage<=stage+1)obj(it.kind,it.x,it.y,it.angle);
if(drag)obj(drag.kind,drag.x,drag.y,drag.angle*.2,1.08);
if(stage===1){let p=brush||{x:940,y:480};g.save();g.translate(p.x,p.y);g.rotate(-.16);shadow(()=>rr(-29,-20,58,40,7,lg(0,-20,0,20,'#a6c8bc','#538879')));for(let i=0;i<6;i++)line(-23,-15+i*6,23,-15+i*6,'#e2f1e655',1);g.restore()}
if(stage===4){for(let i=0;i<26;i++){let x=40+i*36,y=87+14*Math.sin(i*.45);ellipse(x,y,9,9,'#ffcf6430');ellipse(x,y,3,5,i%2?'#ffd88a':'#eab65d')}g.fillStyle='#ffc86b13';g.fillRect(0,75,1000,575)}
rr(0,0,1000,74,0,'#402c23');text('Linbageriet',112,25,24);text('Grinchens bagerikaos',112,51,13);['Ordna','Torka','Städa','Pynta'].forEach((v,i)=>{rr(250+i*132,16,120,40,9,i<stage?'#64815b':i===stage?'#f0d39a':'#66503c');text(v,310+i*132,36,15,i===stage?'#513725':'#fff1d8')});rr(907,16,77,40,8,'#f3e3c4');text('Gå ut',945,36,14,'#513725');
let count=stage===1?Math.round(dust.filter(d=>d.done).length/dust.length*100)+' %':stage===4?'Klart!':items.filter(i=>i.stage===stage&&i.done).length+' / '+items.filter(i=>i.stage===stage).length;text(count,835,36,17);
rr(190,654,620,35,10,'#493326');text(['Dra sakerna till rätt plats.','Dra trasan över allt mjöl.','Släng skräpet i papperskorgen.','Sätt tillbaka julpyntet.','God jul! Bageriet är räddat!'][stage],500,671,16);
if(finish&&t-finish>900){rr(280,235,440,205,20,'#fff0d0');text('God jul från Linbageriet!',500,282,27,'#4b3828');text('Du räddade bageriet från Grinchen!',500,325,17,'#4b3828');rr(370,365,260,48,10,'#426749');text('Tillbaka till Alfta',500,389,17)}
raf=requestAnimationFrame(draw)}
function point(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left-ox)/scale,(e.clientY-r.top-oy)/scale]}
cv.onpointerdown=e=>{let [x,y]=point(e);if(x>907&&y<74||stage===4&&x>370&&x<630&&y>365&&y<413){close();return}if(stage===1&&y>300&&y<545){brush={x,y};clean(x,y)}else{let best=55;for(let it of items)if(it.stage===stage&&!it.done){let d=Math.hypot(x-it.x,y-it.y);if(d<best){best=d;drag=it}}if(drag){drag.sx=drag.x;drag.sy=drag.y}}if(drag||brush)cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{let [x,y]=point(e);if(drag){drag.x=x;drag.y=y}if(brush){let dx=x-brush.x,dy=y-brush.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));for(let i=1;i<=n;i++)clean(brush.x+dx*i/n,brush.y+dy*i/n);brush={x,y}}};
cv.onpointerup=e=>{let [x,y]=point(e);if(drag){if(Math.hypot(x-drag.tx,y-drag.ty)<(stage===2?65:48)){drag.done=true;sound();advance()}else{drag.x=drag.sx;drag.y=drag.sy;sound(false)}drag=null}brush=null};cv.onpointercancel=()=>{if(drag){drag.x=drag.sx;drag.y=drag.sy}drag=null;brush=null};function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);if(audio)audio.close();root.remove();onExit()}raf=requestAnimationFrame(draw)}
