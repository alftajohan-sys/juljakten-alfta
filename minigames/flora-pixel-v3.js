/* Interflora 3.17 — original raster art, interactive layered arrangements. */
const W=960,H=540;
const ART=new URL('./assets/flora-v2/',import.meta.url);
const bounds=[[6,19,148,122],[166,6,148,148],[326,6,147,148],[486,38,148,84],[6,168,148,143],[189,166,101,148],[344,166,112,148],[487,166,145,148],[6,342,148,116],[166,343,148,113],[326,335,148,130],[500,326,119,148],[7,486,145,148]];
const keys=['korg','vit','grön','jord','julstjärna','vit hyacint','rosa hyacint','amaryllis','mossa','gran','kotte','röd kula','guldkula'];
const names={korg:'Flätad korg',vit:'Vit kruka',grön:'Grön kruka',jord:'Jord',mossa:'Mossa',gran:'Grankvist',kotte:'Kotte',julstjärna:'Julstjärna','vit hyacint':'Vit hyacint','rosa hyacint':'Rosa hyacint',amaryllis:'Amaryllis','röd kula':'Röd kula',guldkula:'Guldkula'};
const orders=[['Klassisk jul','korg','jord','julstjärna','vit hyacint','mossa','gran','kotte','röd kula'],['Vinterdröm','vit','jord','vit hyacint','rosa hyacint','mossa','gran','kotte','guldkula'],['Julens prakt','grön','jord','amaryllis','julstjärna','mossa','gran','kotte','guldkula']];
const loadArt=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL(name,ART).href});
export function startFlora(T,renderer,onExit){
 const root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#101b16;display:grid;place-items:center;touch-action:none;overscroll-behavior:none';document.body.append(root);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='width:min(100vw,177.777777dvh);height:auto;max-height:100dvh;image-rendering:pixelated;touch-action:none;display:block';cv.setAttribute('aria-label','Interflora — julverkstaden. Dra blommor och dekorationer till arbetsbordet.');root.append(cv);
 const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 let bg,atlas,order=0,step=0,placed=[],drag=null,notice='',raf,closed=false,audio,loadError=false,burst=null,selected=null;
 const C={cream:'#f9e9c6',muted:'#bcbca2',gold:'#d5b675',green:'#24392f',dark:'#14251e'};
 const font=(s,z=16,c=C.cream,align='center',weight='600',family='system-ui')=>{g.font=weight+' '+z+'px '+family;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;};
 function txt(s,x,y,z=16,c=C.cream,align='center',weight='600',family='system-ui'){font(s,z,c,align,weight,family);g.fillText(s,x,y)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function panel(x,y,w,h,fill='#1d3229',stroke='#96794b',r=6){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
 function oval(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function sprite(k,x,y,w,h,flip=false){
  if(!atlas)return;const b=bounds[keys.indexOf(k)];if(!b)return;
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  g.drawImage(atlas,...b,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));g.restore()
 }
 function fit(k,x,y,maxW,maxH,flip=false){const b=bounds[keys.indexOf(k)];if(!b)return;const s=Math.min(maxW/b[2],maxH/b[3]);sprite(k,x,y,b[2]*s,b[3]*s,flip)}
 function sound(win=false){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();const now=audio.currentTime;[0,win?4:2,win?7:4].forEach((n,i)=>{const o=audio.createOscillator(),v=audio.createGain(),t=now+i*.045;o.type='sine';o.frequency.value=523.25*Math.pow(2,n/12);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.035,t+.016);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.23)})}catch{}}
 function pool(){return step===0?['korg','vit','grön']:step===1?['jord','mossa','gran']:step<4?['julstjärna','vit hyacint','rosa hyacint','amaryllis']:['mossa','gran','kotte','röd kula','guldkula']}
 function cards(){const a=pool(),cw=a.length===5?172:a.length===4?194:208;return a.map((k,i)=>({k,x:W/2+(i-(a.length-1)/2)*(cw+10)-cw/2,y:468,w:cw,h:64}))}
 function target(x,y){return x>=302&&x<=658&&y>=135&&y<=437}
 // The opening follows the actual silhouette of each illustrated container.
 // Normalized cubic curves (left, back, right, front) use the sprite's own dimensions.
 const openings={
  korg:{left:.075,right:.935,back:.078,front:.505,mid:.294},
  vit:{left:.068,right:.935,back:.053,front:.288,mid:.168},
  grön:{left:.068,right:.932,back:.054,front:.290,mid:.168}
 };
 function potGeo(){
  const k=placed[0]?.k||'korg',w=k==='korg'?235:185,h=k==='korg'?194:185,x=480,y=423,top=y-h;
  const o=openings[k],left=x-w/2+w*o.left,right=x-w/2+w*o.right,back=top+h*o.back,front=top+h*o.front;
  return{k,w,h,x,y,top,left,right,back,front,soilY:top+h*o.mid,rx:(right-left)/2,scale:(right-left)/(235*(.935-.075))}
 }
 function openingPath(p){
  const c=(p.left+p.right)/2,rx=p.rx,mid=p.soilY;
  g.beginPath();g.moveTo(p.left,mid);
  g.bezierCurveTo(p.left,mid-(mid-p.back)*.60,c-rx*.54,p.back,c,p.back);
  g.bezierCurveTo(c+rx*.54,p.back,p.right,mid-(mid-p.back)*.60,p.right,mid);
  g.bezierCurveTo(p.right,mid+(p.front-mid)*.60,c+rx*.54,p.front,c,p.front);
  g.bezierCurveTo(c-rx*.54,p.front,p.left,mid+(p.front-mid)*.60,p.left,mid);g.closePath()
 }
 function ground(p,k){
  // Use solid, detailed interior source texels from the atlas, not the mound's
  // transparent perimeter. Clip every pixel to the container's actual opening.
  const soil=k==='jord',src=soil?[520,70,83,34]:[35,385,90,49];
  g.save();openingPath(p);g.clip();
  rect(p.left-1,p.back-1,p.right-p.left+2,p.front-p.back+2,soil?'#4b3022':'#536027');
  g.drawImage(atlas,...src,Math.floor(p.left)-1,Math.floor(p.back)-1,Math.ceil(p.right-p.left)+2,Math.ceil(p.front-p.back)+2);
  // A subtle darker rear edge makes the material sit behind the rim.
  const shade=g.createLinearGradient(0,p.back,0,p.front);shade.addColorStop(0,'#1a120b60');shade.addColorStop(.28,'#1a120b00');shade.addColorStop(.83,'#1a120b00');shade.addColorStop(1,'#1a120b33');
  g.fillStyle=shade;g.fillRect(p.left,p.back,p.right-p.left,p.front-p.back);g.restore()
 }
 function frontAt(p,offset){return p.soilY+(p.front-p.soilY)*Math.sqrt(Math.max(0,1-(offset/p.rx)**2))}
 function bound(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
 function arrangement(){
  const p=potGeo();
  if(!placed.length)return;
  oval(p.x,424,p.w*.51,14,'#29170d55');oval(p.x,422,p.w*.42,9,'#301b1177');
  sprite(p.k,p.x,p.y,p.w,p.h);
  if(placed.some(q=>q.k==='jord'))ground(p,'jord');
  const moss=placed.some(q=>q.k==='mossa');
  if(moss)ground(p,'mossa');
  const plants=placed.filter(q=>['julstjärna','vit hyacint','rosa hyacint','amaryllis'].includes(q.k)).sort((a,b)=>a.y-b.y);
  for(const q of plants){
   const size=q.k==='julstjärna'?[150,147]:q.k==='amaryllis'?[146,177]:[111,180],s=.86+.14*p.scale;
   const offset=bound(q.x*p.scale,-p.rx*.60,p.rx*.60),x=p.x+offset;
   const front=frontAt(p,offset),contact=Math.min(front-10,p.soilY+(3+q.y*.48)*p.scale);
   const depth=10*p.scale,base=contact+depth;
   // A narrow occlusion shadow establishes the point where the stem enters the ground.
   g.save();openingPath(p);g.clip();oval(x,contact+1,19*p.scale,6*p.scale,'#1b140b66');g.restore();
   // Extend the stem under the ground surface, then draw material IN FRONT of it.
   // The front patch reuses the exact same ground mapping: no floating sprite edge,
   // detached soil decal, or dark horizontal cut across the leaves.
   fit(q.k,x,base,size[0]*s,size[1]*s);
   const r=(q.k==='julstjärna'?24:41)*s;
   g.save();g.beginPath();g.moveTo(x-r,contact+2);
   g.bezierCurveTo(x-r*.68,contact+1,x-r*.35,contact-2,x,contact);
   g.bezierCurveTo(x+r*.36,contact+2,x+r*.70,contact-1,x+r,contact+2);
   g.lineTo(x+r,base+5);g.lineTo(x-r,base+5);g.closePath();g.clip();
   ground(p,moss?'mossa':'jord');g.restore()
  }
  if(moss){
   // Low clumps nestle around the bases without painting over the rim.
   g.save();openingPath(p);g.clip();
   for(const f of [-.51,0,.51]){
    const x=p.rx*f,y=Math.min(frontAt(p,x)+1,p.soilY+(p.front-p.soilY)*.90);
    sprite('mossa',p.x+x,y,p.rx*.91,(p.front-p.back)*.40,f>0)
   }
   g.restore()
  }
  for(const q of placed.filter(q=>['gran','kotte','röd kula','guldkula'].includes(q.k))){
   const s=p.scale,w=q.k==='gran'?125:q.k==='kotte'?48:49,h=q.k==='gran'?70:54;
   const offset=bound(q.x*s,-p.rx+w*s*.36,p.rx-w*s*.36);
   const base=Math.min(frontAt(p,offset)-4,p.soilY+(18+q.y*.38)*s);
   fit(q.k,p.x+offset,base,w*s,h*s,q.k==='gran'&&offset<0)
  }
 }
 // Sparse falling flakes over the two panes only, not over the shop or arrangement.
 const flakes=Array.from({length:42},(_,i)=>({x:(i*83.29)%1,y:(i*73.61)%1,s:i%5===0?2:1,v:7+i%6*2.7,window:i%2}));
 function snowfall(t){for(const f of flakes){const pane=f.window?[591,125,146,147]:[274,185,69,225];const [x,w,y,h]=pane;const yy=y+((f.y*h+t*.001*f.v)%h);const xx=x+((f.x*w+Math.sin(t*.00065+f.x*13)*6+w)%w);if((f.window?Math.abs(xx-646)>4:Math.abs(xx-326)>4&&Math.abs(xx-399)>4)&&Math.abs(yy-190)>4&&Math.abs(yy-256)>4)rect(xx,yy,f.s,f.s,'#e6eeff9c')}}
 function header(){
  panel(15,13,258,41,'#15281fe8','#b49154',5);txt('INTERFLORA',31,27,17,C.cream,'left','700','Georgia');txt('Julverkstaden',31,42,11,'#d4ba91','left','600');
  if(order<orders.length){panel(330,13,300,41,'#15281fe8','#b49154',5);txt(orders[order][0]+'  ·  '+(order+1)+' av 3',480,25,14);for(let n=0;n<8;n++)rect(374+n*27,40,22,4,n<step?'#e4c384':'#4b5e4d')}
  panel(849,13,96,41,'#15281fe8','#b49154',5);txt('Gå ut',897,34,15)
 }
 function bottom(){
  rect(0,438,W,102,'#14271f');rect(0,438,W,2,'#b7965f');rect(0,440,W,1,'#546447');
  if(order>=orders.length||step===8){
   const done=order>=orders.length;txt(done?'Alla julgrupper är klara! God jul!':'Så vackert! Kunden kommer bli glad.',480,457,17);
   panel(344,478,272,46,'#d7ba81','#f5e1b5',6);txt(done?'Tillbaka till Alfta':'Leverera julgruppen',480,501,17,'#193124');return
  }
  const k=orders[order][step+1];txt(notice||('Dra '+names[k].toLowerCase()+' till arbetsbordet'),480,454,16,notice?'#ffcdab':C.cream);
  for(const c of cards()){
   const active=(drag?.k===c.k||selected===c.k);
   panel(c.x,c.y,c.w,c.h,active?'#42604a':'#263e31',active?'#e8c680':'#64745b',6);
   // Distinct darker cubby for each material. Large sprite, full Swedish label.
   panel(c.x+5,c.y+5,70,c.h-10,'#192e25','#4b5e46',4);fit(c.k,c.x+40,c.y+59,65,52);
   txt(names[c.k],c.x+82,c.y+c.h/2,13,C.cream,'left','600')
  }
 }
 function render(t){if(closed)return;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
  if(bg&&atlas){g.drawImage(bg,0,0,W,H);snowfall(t);if(!placed.length&&order<orders.length&&drag){oval(480,416,107,17,'#ead3ac55');}
   arrangement();if(burst&&t-burst.t<480){let a=1-(t-burst.t)/480;for(let i=0;i<8;i++){const ang=i*Math.PI/4;const r=25+(1-a)*36;g.globalAlpha=a;rect(burst.x+Math.cos(ang)*r,burst.y+Math.sin(ang)*r,3,3,'#ffecab')}g.globalAlpha=1}
   header();bottom();if(drag){g.globalAlpha=.92;fit(drag.k,drag.x,drag.y+32,128,112);g.globalAlpha=1}
  }else{rect(0,0,W,H,C.dark);txt(loadError?'Bilderna kunde inte laddas. Gå ut och försök igen.':'Julverkstaden öppnar…',W/2,H/2,23);header()}
  raf=requestAnimationFrame(render)
 }
 function point(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function place(k,x,y){if(!target(x,y)||step>=8||order>=orders.length)return;
  if(k!==orders[order][step+1]){notice='Kunden önskar '+names[orders[order][step+1]].toLowerCase();return}
  let px=Math.max(-74,Math.min(74,(x-480)*.61)),py=Math.max(-10,Math.min(12,(y-302)*.1));
  if(step===2)px=Math.max(-58,Math.min(-37,px));if(step===3)px=Math.min(58,Math.max(37,px));if(step===5&&Math.abs(px)<27)px=-56;if(step===6&&Math.abs(px)<19)px=40;if(step===7&&Math.abs(px)<19)px=-34;
  placed.push({k,x:px,y:py});step++;notice='';selected=null;burst={x:480+px,y:potGeo().soilY,t:performance.now()};sound(step===8)
 }
 function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);if(audio)audio.close().catch(()=>{});root.remove();window.removeEventListener('keydown',onKey,true);onExit()}
 function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
 window.addEventListener('keydown',onKey,true);
 cv.onpointerdown=e=>{if(closed)return;let[x,y]=point(e);if(x>=849&&y<=55){close();return}if(!bg||!atlas)return;
  if((step===8||order>=orders.length)&&x>=344&&x<=616&&y>=478&&y<=524){if(order>=orders.length){close();return}order++;step=0;placed=[];notice='';selected=null;if(order===orders.length)sound(true);return}
  if(step>=8||order>=orders.length)return;
  const c=cards().find(c=>x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);
  if(c){drag={k:c.k,x,y,id:e.pointerId,x0:x,y0:y};selected=null;cv.setPointerCapture(e.pointerId);e.preventDefault()}
  else if(selected&&target(x,y)){const k=selected;selected=null;place(k,x,y)}
 };
 cv.onpointermove=e=>{if(drag&&drag.id===e.pointerId)[drag.x,drag.y]=point(e)};
 cv.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 cv.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const[x,y]=point(e),d=drag;drag=null;if(target(x,y))place(d.k,x,y);else if(Math.hypot(x-d.x0,y-d.y0)<12)selected=d.k};
 Promise.all([loadArt('workshop.webp'),loadArt('materials.webp')]).then(([a,b])=>{if(!closed){bg=a;atlas=b}}).catch(()=>{loadError=true});
 raf=requestAnimationFrame(render)
}
