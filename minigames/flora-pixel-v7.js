/* Interflora 3.21 — original raster art, interactive layered arrangements. */
const W=960,H=540;
const ART=new URL('./assets/flora-v2/',import.meta.url);
const bounds=[[6,19,148,122],[166,6,148,148],[326,6,147,148],[486,38,148,84],[6,168,148,143],[189,166,101,148],[344,166,112,148],[487,166,145,148],[6,342,148,116],[166,343,148,113],[353,335,121,130],[500,326,119,148],[7,486,116,148]];
const keys=['korg','vit','grön','jord','julstjärna','vit hyacint','rosa hyacint','amaryllis','mossa','gran','kotte','röd kula','guldkula'];
const names={korg:'Flätad korg',vit:'Vit kruka',grön:'Grön kruka',jord:'Jord',mossa:'Mossa',gran:'Grankvist',kotte:'Kotte',julstjärna:'Julstjärna','vit hyacint':'Vit hyacint','rosa hyacint':'Rosa hyacint',amaryllis:'Amaryllis','röd kula':'Röd kula',guldkula:'Guldkula',kanel:'Kanelstänger'};
const orders=[
 ['Klassisk jul','korg','jord','julstjärna','vit hyacint','mossa','gran','kotte','röd kula','kanel'],
 ['Vinterdröm','vit','jord','vit hyacint','rosa hyacint','mossa','gran','kotte','guldkula','kanel'],
 ['Julens prakt','grön','jord','amaryllis','julstjärna','mossa','gran','kotte','guldkula','kanel'],
 ['Vinterglöd','korg','jord','amaryllis','rosa hyacint','mossa','gran','kotte','röd kula','kanel'],
 ['Julfröjd','vit','jord','vit hyacint','amaryllis','mossa','gran','kotte','guldkula','kanel']
];
// Customer positions are individually fitted to their illustrated proportions.
// The leftmost adult receives the arrangement for each group. Ingemar enters
// on the left so his signature, outstretched open hand faces the workbench.
const CUSTOMERS=[
 {name:'Anna',file:'anna',x:744,h:284,approach:652,carrier:.46,side:1,elbow:[.14,.72],skin:['#754631','#bc825e','#e7b997','#f4cbaa'],sleeve:['#361d24','#6c293a','#9d4e5e']},
 {name:'Amanda & Adde',file:'amanda-adde',x:744,h:290,approach:673,carrier:.23,side:1,elbow:[.12,.76],skin:['#8e5439','#cb9372','#eac3a0','#f4d0ad'],sleeve:['#252d21','#47573b','#71815a']},
 {name:'Johan, Saifon, Vilda & Vera',file:'johan-family',x:745,h:292,approach:700,carrier:.22,side:1,elbow:[.10,.66],skin:['#80503a','#b97855','#dca586','#ecc1a0'],sleeve:['#867459','#c3aa82','#e3cda9']},
 {name:'Tanya',file:'tanya',x:742,h:284,approach:649,carrier:.45,side:1,elbow:[.14,.76],skin:['#82513b','#bd805e','#e1aa87','#edc29e'],sleeve:['#462832','#92515c','#b97980']},
 {name:'Ingemar',file:'ingemar',x:221,h:286,approach:340,carrier:.69,side:-1,elbow:[.72,.66],skin:['#85503b','#cb8968','#efb796','#ffd2b2'],sleeve:['#14141e','#2b2939','#4f4b60']}
];
const FLOWERS=['julstjärna','vit hyacint','rosa hyacint','amaryllis'];
const loadArt=name=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL(name,ART).href});
export function startFlora(T,renderer,onExit){
 const root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:110;background:#101b16;display:grid;place-items:center;touch-action:none;overscroll-behavior:none';document.body.append(root);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cssText='width:min(100vw,177.777777dvh);height:auto;max-height:100dvh;image-rendering:pixelated;touch-action:none;display:block';cv.setAttribute('aria-label','Interflora — julverkstaden. Dra blommor och dekorationer till arbetsbordet.');root.append(cv);
 let g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 // A cached transparent arrangement layer lets objects cast shadows onto one
 // another without casting an artificial shadow onto the far-away shop wall.
 function artLayer(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
 const layer=artLayer(),shadow=artLayer(),backdrop=artLayer(),lg=layer.getContext('2d'),sg=shadow.getContext('2d');
 let cachedOrder=-1,cachedStep=-1;
 let bg,atlas,cinnamon,soilContact,mossContact,customers=[],order=0,step=0,placed=[],drag=null,notice='',raf,closed=false,audio,loadError=false,burst=null,selected=null,arrivedAt=0,delivery=null;
 const C={cream:'#f9e9c6',muted:'#bcbca2',gold:'#d5b675',green:'#24392f',dark:'#14251e'};
 const font=(s,z=16,c=C.cream,align='center',weight='600',family='system-ui')=>{g.font=weight+' '+z+'px '+family;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;};
 function txt(s,x,y,z=16,c=C.cream,align='center',weight='600',family='system-ui'){font(s,z,c,align,weight,family);g.fillText(s,x,y)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function panel(x,y,w,h,fill='#1d3229',stroke='#96794b',r=6){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
 function oval(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function contactArt(k,w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(atlas,...bounds[keys.indexOf(k)],0,0,w,h);return c
 }
 function source(k){if(k==='soil-contact'||k==='moss-contact'){const im=k==='soil-contact'?soilContact:mossContact;return im?{im,b:[0,0,im.width,im.height]}:null}return k==='kanel'?(cinnamon?{im:cinnamon,b:[0,0,cinnamon.width,cinnamon.height]}:null):{im:atlas,b:bounds[keys.indexOf(k)]}}
 function sprite(k,x,y,w,h,flip=false){
  const src=source(k);if(!src?.im||!src.b)return;
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1);
  g.drawImage(src.im,...src.b,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));g.restore()
 }
 function fit(k,x,y,maxW,maxH,flip=false){const b=source(k)?.b;if(!b)return;const s=Math.min(maxW/b[2],maxH/b[3]);sprite(k,x,y,b[2]*s,b[3]*s,flip)}
 function sound(win=false){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();const now=audio.currentTime;[0,win?4:2,win?7:4].forEach((n,i)=>{const o=audio.createOscillator(),v=audio.createGain(),t=now+i*.045;o.type='sine';o.frequency.value=523.25*Math.pow(2,n/12);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.035,t+.016);v.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+.23)})}catch{}}
 function totalSteps(){return order<orders.length?orders[order].length-1:0}
 function allDone(){return order>=orders.length}
 function complete(){return allDone()||step>=totalSteps()}
 function pool(){return step===0?['korg','vit','grön']:step===1?['jord','mossa','gran']:step<4?FLOWERS:['mossa','gran','kotte','röd kula','guldkula','kanel']}
 function cards(){const a=pool(),cw=a.length===6?148:a.length===5?172:a.length===4?194:208;return a.map((k,i)=>({k,x:W/2+(i-(a.length-1)/2)*(cw+10)-cw/2,y:468,w:cw,h:64}))}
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
  // The full soil/moss surface follows the individually fitted opening.
  const soil=k==='jord',src=soil?[520,70,83,34]:[35,385,90,49];
  g.save();openingPath(p);g.clip();
  rect(p.left-1,p.back-1,p.right-p.left+2,p.front-p.back+2,soil?'#4b3022':'#394920');
  if(!soil)g.filter='saturate(.76) brightness(.77)';
  g.drawImage(atlas,...src,Math.floor(p.left)-1,Math.floor(p.back)-1,Math.ceil(p.right-p.left)+2,Math.ceil(p.front-p.back)+2);
  g.filter='none';
  const shade=g.createLinearGradient(0,p.back,0,p.front);
  shade.addColorStop(0,soil?'#1a120b60':'#12201693');shade.addColorStop(.28,'#17180c12');shade.addColorStop(.72,'#17180c00');shade.addColorStop(1,'#15150c55');
  g.fillStyle=shade;g.fillRect(p.left,p.back,p.right-p.left,p.front-p.back);g.restore()
 }
 function frontAt(p,offset){return p.soilY+(p.front-p.soilY)*Math.sqrt(Math.max(0,1-(offset/p.rx)**2))}
 function bound(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
 function softShadow(x,y,rx,ry,alpha=.5){
  if(rx<=0||ry<=0)return;
  g.save();g.translate(x,y);g.scale(rx,ry);
  const a=g.createRadialGradient(0,0,.05,0,0,1);
  a.addColorStop(0,'rgba(22,16,8,'+alpha+')');a.addColorStop(.45,'rgba(22,16,8,'+(alpha*.78)+')');a.addColorStop(1,'rgba(22,16,8,0)');
  g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
 }
 function onSurface(p,fn){g.save();openingPath(p);g.clip();fn();g.restore()}
 function surfaceShadow(p,x,y,rx,ry,alpha){onSurface(p,()=>softShadow(x,y,rx,ry,alpha))}
 // Use each asset's real aspect ratio. The pivot is its planted/resting point,
 // not its visual center, so rotations leave stems and ornament bases anchored.
 function pose(k,x,y,maxW,maxH,opts={}){
  const b=source(k).b,s=Math.min(maxW/b[2],maxH/b[3]);
  return{k,x,y,w:b[2]*s,h:b[3]*s,px:.5,py:1,angle:0,flip:false,...opts}
 }
 function drawPose(v){
  const src=source(v.k);if(!src?.im||!src.b)return;g.save();g.translate(Math.round(v.x),Math.round(v.y));
  if(v.flip)g.scale(-1,1);if(v.angle)g.rotate(v.angle);
  if(v.filter)g.filter=v.filter;
  g.drawImage(src.im,...src.b,Math.round(-v.w*v.px),Math.round(-v.h*v.py),Math.round(v.w),Math.round(v.h));g.restore()
 }
 function cast(v,alpha=.18,dx=5,dy=6){
  // Warm lamps illuminate from above/left. Project the caster's silhouette a
  // little down/right, then limit it to surfaces already drawn in this layer.
  const receiver=g;g=sg;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
  drawPose({...v,x:v.x+dx,y:v.y+dy,filter:null});
  g.save();g.globalCompositeOperation='source-in';g.fillStyle='#211c0f';g.fillRect(0,0,W,H);g.restore();
  g=receiver;g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=alpha;g.drawImage(shadow,0,0);g.restore()
 }
 // Moss is composed from separate irregular tufts, not a single flattened
 // carpet. Back clumps are darker, front clumps get the warmer lamp highlights.
 function mossClump(p,u,d,w,h,bright,flip=false){
  const offset=u*p.rx,front=frontAt(p,offset),y=d<0?p.soilY+d*(p.soilY-p.back):p.soilY+d*(front-p.soilY);
  const width=p.rx*w,height=Math.max(12,(p.front-p.back)*h);
  onSurface(p,()=>{
   softShadow(p.x+offset+3,y-2,width*.64,Math.max(4,height*.26),.65);
   drawPose(pose('mossa',p.x+offset,y,width,height,{flip,filter:'saturate(.78) brightness('+bright+')'}))
  })
 }
 function mossRear(p){
  mossClump(p,-.60,-.04,.73,.47,.74);
  mossClump(p,-.10,-.18,.81,.56,.81,true);
  mossClump(p,.51,-.04,.79,.49,.73);
  mossClump(p,.15,.13,.71,.44,.88,true);
 }
 function mossFront(p){
  mossClump(p,-.68,.64,.54,.34,.91,true);
  mossClump(p,-.31,.86,.73,.39,.86);
  mossClump(p,.12,.87,.77,.45,.97,true);
  mossClump(p,.60,.69,.66,.36,.83);
 }
 // Each actual sprite has a different below-ground silhouette. Depth and
 // overlap widths follow the measured stem/leaf base, not a generic oval.
 // All future plants and decorations must hide their contact edge with the
 // appropriate foreground material and cast a shadow onto that surface.
 const profiles={
  'julstjärna':{w:141,h:141,burial:12,half:.13,heap:.31,rootShift:-.015},
  'vit hyacint':{w:104,h:177,burial:19,half:.32,heap:.68,rootShift:0},
  'rosa hyacint':{w:104,h:177,burial:19,half:.33,heap:.70,rootShift:-.025},
  'amaryllis':{w:131,h:168,burial:16,half:.24,heap:.48,rootShift:.02}
 };
 function buriedPatch(p,k,x,contact,depth,r){
  // Shape the leading soil edge as tiny asymmetric clods, so the cut ends
  // of individual leaves disappear unevenly into the ground, not a line.
  const contour=[[-1,4],[-.83,1],[-.65,2],[-.46,-2],[-.29,0],[-.12,-4],[.05,-2],[.24,1],[.40,-3],[.58,0],[.75,2],[1,4]];
  g.save();g.beginPath();g.moveTo(x-r,contact+4);
  for(const [u,v] of contour.slice(1))g.lineTo(Math.round(x+u*r),Math.round(contact+v*p.scale));
  g.lineTo(x+r,contact+depth+6);g.lineTo(x-r,contact+depth+6);g.closePath();g.clip();
  ground(p,k);g.restore()
 }
 function rootCover(p,k,x,contact,depth,r,heap,side){
  buriedPatch(p,k,x,contact,depth,r);
  // Alpha-cut lower-resolution swatches use the same earth/moss art and
  // similar pixel density as the pot surface; flattened mounds represent
  // perspective, rather than a miniature separate pile of material.
  onSurface(p,()=>{
   const soil=k==='jord',s=p.scale,material=soil?'soil-contact':'moss-contact';
   softShadow(x+2,contact+4,heap*.68,7*s,.65);
   const tint=soil?'brightness(.88) saturate(.91)':'brightness(.83) saturate(.78)';
   drawPose(pose(material,x+side*heap*.12,contact+9*s,heap,13*s,{w:heap*.77,h:13*s,angle:side*.055,filter:tint}));
   drawPose(pose(material,x-side*heap*.31,contact+7*s,heap*.53,10*s,{w:heap*.50,h:10*s,flip:true,filter:soil?'brightness(.94) saturate(.90)':'brightness(.93) saturate(.77)'}));
   drawPose(pose(material,x+side*heap*.37,contact+8*s,heap*.42,9*s,{w:heap*.40,h:9*s,filter:soil?'brightness(.81) saturate(.93)':'brightness(.78) saturate(.78)'}))
  })
 }
 function plant(p,q,moss){
  const s=.80+.20*p.scale,pr=profiles[q.k],side=q.x<0?-1:1;
  const offset=side*p.rx*bound(.50+(Math.abs(q.x)-37)/140,.50,.63);
  const x=p.x+offset,front=frontAt(p,offset);
  // Put the true buried point safely within the opening even in narrower
  // ceramic pots. Maintain flower height by extending its hidden base.
  const depth=pr.burial*p.scale;
  const contact=Math.min(front-depth-3,p.soilY-(p.soilY-p.back)*.18+q.y*.16);
  const v=pose(q.k,x,contact+depth,pr.w*s,pr.h*s+depth*.45,{angle:side*.045});
  const rootX=x+v.w*pr.rootShift;
  surfaceShadow(p,rootX+3,contact+3,Math.max(14,v.w*pr.half)*1.12,9*p.scale,.66);
  cast(v,.23,5,7);drawPose(v);
  rootCover(p,moss?'mossa':'jord',rootX,contact,depth,Math.max(15,v.w*pr.half),Math.max(25,v.w*pr.heap),side)
 }
 function greenery(p,q){
  const side=q.x<0?-1:1,s=p.scale,rootX=p.x+side*p.rx*.09,rootY=p.soilY+(p.front-p.soilY)*.18;
  // The sprite's cut stem starts at the left of the source. Pivot there
  // and mirror it for a left-facing sprig; the needles splay out from the soil.
  const v=pose('gran',rootX,rootY,113*s,73*s,{px:.065,py:.55,flip:side<0,angle:-.22,filter:'saturate(.91) brightness(.87)'});
  surfaceShadow(p,rootX+side*24*s,rootY+5,46*s,11*s,.65);
  cast(v,.21,4,6);drawPose(v);
  // A small tuft hides the cut stem rather than leaving a branch decal.
  onSurface(p,()=>drawPose(pose('mossa',rootX,rootY+7*s,33*s,16*s,{filter:'saturate(.80) brightness(.86)'})))
 }
 function ornament(p,q,offset,frontFraction){
  const s=p.scale,cone=q.k==='kotte',x=p.x+offset,front=frontAt(p,offset);
  const contact=Math.min(front-5*s,p.soilY+(front-p.soilY)*frontFraction+bound(q.y*.06,-1,1));
  // Sink the lowest few texels into a tuft; tilt the ornament slightly so
  // its base really touches the uneven moss rather than floating upright.
  const v=pose(q.k,x,contact+4*s,39*s,(cone?43:48)*s,{angle:cone?.11:-.12});
  surfaceShadow(p,x+3*s,contact+2,27*s,10*s,.77);
  surfaceShadow(p,x,contact+1,15*s,5*s,.75);
  cast(v,.24,4,5);drawPose(v);
  // Foreground moss overlaps the lower edge with a natural, alpha-cut tuft.
  onSurface(p,()=>drawPose(pose('mossa',x-3*s,contact+7*s,30*s,12*s,{angle:-.055,filter:'saturate(.78) brightness(.85)'})))
 }
 function cinnamonBundle(p,q){
  const s=p.scale,offset=bound(q.x/105,-.18,.18)*p.rx,x=p.x+offset,front=frontAt(p,offset);
  const contact=Math.min(front-5*s,p.soilY+(front-p.soilY)*.68);
  const v=pose('kanel',x,contact+3*s,61*s,27*s,{angle:q.x<0?-.09:.09,filter:'brightness(.92) saturate(.91)'});
  surfaceShadow(p,x+2,contact+1,36*s,9*s,.76);
  surfaceShadow(p,x,contact,24*s,4*s,.68);
  cast(v,.23,4,5);drawPose(v);
  // Moss crosses the lower rolled end and the underside, so the bundle
  // lies nestled on the greenery; never render it as a floating icon.
  onSurface(p,()=>{
   drawPose(pose('mossa',x-17*s,contact+5*s,24*s,10*s,{filter:'saturate(.77) brightness(.87)'}));
   drawPose(pose('mossa',x+19*s,contact+4*s,19*s,9*s,{flip:true,filter:'saturate(.78) brightness(.81)'}))
  })
 }
 function drawArrangement(){
  const p=potGeo();
  sprite(p.k,p.x,p.y,p.w,p.h);
  if(placed.some(q=>q.k==='jord'))ground(p,'jord');
  const moss=placed.some(q=>q.k==='mossa');
  if(moss){ground(p,'mossa');mossRear(p)}
  const plants=placed.filter(q=>FLOWERS.includes(q.k)).sort((a,b)=>a.y-b.y);
  for(const q of plants)plant(p,q,moss);
  const branch=placed.find(q=>q.k==='gran');if(branch)greenery(p,branch);
  if(moss)mossFront(p);
  const cinnamonQ=placed.find(q=>q.k==='kanel');if(cinnamonQ)cinnamonBundle(p,cinnamonQ);
  const cone=placed.find(q=>q.k==='kotte'),ball=placed.find(q=>q.k==='röd kula'||q.k==='guldkula');
  const slot=q=>p.rx*bound(q.x/105,-.57,.57);
  const coneX=cone?(Math.abs(slot(cone))<p.rx*.24?p.rx*.43:slot(cone)):0;
  let ballX=ball?slot(ball):0;
  if(ball&&(Math.abs(ballX)<p.rx*.23||cone&&Math.abs(ballX-coneX)<p.rx*.49))ballX=(coneX<0?1:-1)*p.rx*.42;
  // Choose different resting depths and sort back to front.
  const ornaments=[];
  if(cone)ornaments.push({q:cone,x:coneX,d:.48});
  if(ball)ornaments.push({q:ball,x:ballX,d:.75});
  for(const o of ornaments.sort((a,b)=>a.d-b.d))ornament(p,o.q,o.x,o.d)
 }
 function updateArrangement(){
  if(!placed.length)return;
  if(cachedOrder!==order||cachedStep!==step){
   const main=g;g=lg;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
   drawArrangement();g=main;cachedOrder=order;cachedStep=step
  }
 }
 const mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>{t=bound(t,0,1);return t*t*(3-2*t)};
 function customerPose(t){
  const c=CUSTOMERS[order],im=customers[order];if(!c||!im)return null;
  const elapsed=delivery?Math.max(0,t-delivery.started):0;
  const enter=smooth((t-arrivedAt)/850),approach=delivery?smooth(elapsed/640):0;
  const leave=delivery?smooth((elapsed-1780)/1250):0;
  const hh=c.h,ww=hh*im.width/im.height;
  const start=c.side>0?W+ww/2+12:-ww/2-12;
  const idle= mix(start,c.x,enter),pickup=mix(idle,c.approach,approach);
  const x=mix(pickup,start+c.side*110,leave),walking=enter<1||approach>0&&approach<1||leave>0&&leave<1;
  const bob=walking?Math.sin(t*.015)*2.1:Math.sin(t*.0029)*.55;
  const y=380+bob,top=y-hh;
  return{c,im,x,y,top,w:ww,h:hh,left:x-ww/2,elapsed,approach,leave,bob}
 }
 function drawCustomer(v){
  if(!v)return;
  // The actual counter edge masks the lower torso: no pasted-on floating
  // people, and the foreground workspace stays clear throughout the recipe.
  g.save();g.beginPath();g.rect(0,55,W,306);g.clip();
  g.drawImage(v.im,Math.round(v.left),Math.round(v.top),Math.round(v.w),Math.round(v.h));g.restore()
 }
 function customerName(v){
  if(!v||delivery||v.x<100||v.x>860)return;
  const textWidth=v.c.file==='johan-family'?192:Math.max(82,v.c.name.length*7+18),x=bound(v.x,textWidth/2+9,W-textWidth/2-9);
  panel(x-textWidth/2,65,textWidth,24,'#162a20e8','#8e8057',4);txt(v.c.name,x,77,v.c.file==='johan-family'?11:13,C.cream)
 }
 function potPose(v){
  const p=potGeo();if(!delivery||!v)return{x:p.x,y:p.y,s:1,grip:0};
  const t=v.elapsed,reach=smooth((t-250)/500),lift=smooth((t-750)/760);
  // Hands first touch the original container at the worktop. Then the
  // complete, unchanged arrangement lifts toward the customer's body.
  const cx=v.c.approach+(v.c.carrier-.5)*v.w;
  const holdX=cx-v.c.side*43;
  const carryX=holdX+(v.x-v.c.approach);
  const holdY=v.c.file==='ingemar'?307:v.c.file==='johan-family'?346:338;
  return{x:mix(p.x,carryX,lift),y:mix(p.y,holdY+v.bob,lift),s:mix(1,.58,lift),grip:reach,lift};
 }
 function paintArrangement(v){
  if(!placed.length)return;updateArrangement();
  const p=potGeo(),d=potPose(v),lift=d.lift||0;
  if(lift<.99){softShadow(d.x+7,422,p.w*.57*(1-.18*lift),15,.61*(1-lift));softShadow(d.x,422,p.w*.43,6,.71*(1-lift))}
  g.save();g.translate(Math.round(d.x),Math.round(d.y));g.scale(d.s,d.s);g.translate(-p.x,-p.y);g.drawImage(layer,0,0);g.restore()
 }
 // Short textured forearm and palm, anchored to the real customer's sleeve.
 // All animation coordinates refer to the current pot silhouette and size;
 // the hand follows the pot exactly as it is lifted, held, and carried away.
 function reachPose(v,d){
  if(!delivery||!v||!placed.length||d.grip<.02)return null;
  const p=potGeo(),side=v.c.side,scale=d.s;
  const elbow={x:v.left+v.c.elbow[0]*v.w,y:v.top+v.c.elbow[1]*v.h};
  let handX=d.x+side*p.w*(p.k==='korg'?.40:.35)*scale,handY=d.y-p.h*.27*scale;
  if(v.c.file==='ingemar'){handX=d.x-p.w*.34*scale;handY=d.y-p.h*.08*scale}
  const startX=elbow.x-side*5,startY=elbow.y+22;
  return{elbow,x:mix(startX,handX,d.grip),y:mix(startY,handY,d.grip),side,skin:v.c.skin,sleeve:v.c.sleeve,grip:d.grip,scale:mix(1,1.04,d.lift||0),v};
 }
 function drawSleeve(a){
  if(!a)return;const {elbow,x,y,side,sleeve,scale,v}=a,dx=x-elbow.x,dy=y-elbow.y,len=Math.hypot(dx,dy);if(len<2)return;
  const ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
  // Narrow toward the cuff, with a fabric seam and an illuminated ridge.
  const r0=11*scale,r1=8*scale,wx=x-ux*7*scale,wy=y-uy*7*scale;
  g.save();g.globalAlpha=Math.min(1,a.grip*2.7);g.beginPath();g.moveTo(elbow.x+nx*r0,elbow.y+ny*r0);g.quadraticCurveTo(elbow.x+dx*.53+nx*(r0+2),elbow.y+dy*.53+ny*(r0+2),wx+nx*r1,wy+ny*r1);g.lineTo(wx-nx*r1,wy-ny*r1);g.quadraticCurveTo(elbow.x+dx*.45-nx*r0,elbow.y+dy*.45-ny*r0,elbow.x-nx*r0,elbow.y-ny*r0);g.closePath();
  const shade=g.createLinearGradient(elbow.x-nx*r0,elbow.y-ny*r0,elbow.x+nx*r0,elbow.y+ny*r0);
  shade.addColorStop(0,sleeve[0]);shade.addColorStop(.4,sleeve[2]);shade.addColorStop(1,sleeve[1]);g.fillStyle=shade;g.fill();g.strokeStyle=sleeve[0];g.lineWidth=1;g.stroke();g.clip();
  // Sample the hand-painted jacket texture at its sleeve, so the new
  // articulated portion is tonally consistent instead of a flat color bar.
  const sx=bound(Math.round(v.c.elbow[0]*v.im.width)-7,0,v.im.width-16),sy=bound(Math.round(v.c.elbow[1]*v.im.height)-10,0,v.im.height-20);
  g.globalAlpha*=.25;g.drawImage(v.im,sx,sy,16,20,Math.min(elbow.x,wx)-13,Math.min(elbow.y,wy)-13,Math.abs(wx-elbow.x)+26,Math.abs(wy-elbow.y)+26);g.restore();
  g.save();g.globalAlpha=Math.min(1,a.grip*2.7);g.strokeStyle=sleeve[0];g.lineWidth=3*scale;g.beginPath();g.moveTo(wx+nx*r1,wy+ny*r1);g.lineTo(wx-nx*r1,wy-ny*r1);g.stroke();g.restore()
 }
 function drawGrip(a){
  if(!a)return;const {x,y,side,skin,scale}=a;
  g.save();g.globalAlpha=Math.min(1,a.grip*2.7);g.translate(Math.round(x),Math.round(y));g.scale(side*scale,scale);
  // Palm crosses the front of the pot, with four individually shaded
  // fingers curling over its side. A small occlusion shadow grounds them.
  softShadow(-4,4,13,9,.48*a.grip);
  const path=ps=>{g.beginPath();g.moveTo(...ps[0]);for(const p of ps.slice(1))g.lineTo(...p);g.closePath()};
  path([[9,-8],[3,-10],[-2,-8],[-5,-4],[-14,-3],[-16,0],[-13,3],[-10,3],[-14,6],[-12,9],[-8,10],[0,9],[7,6],[11,1]]);g.fillStyle=skin[0];g.fill();
  path([[8,-7],[3,-8],[-1,-6],[-4,-3],[-13,-2],[-14,0],[-12,2],[-4,3],[-12,5],[-11,7],[-8,8],[0,7],[7,5],[9,0]]);g.fillStyle=skin[1];g.fill();
  path([[7,-6],[2,-7],[-1,-5],[-3,-2],[-11,-1],[-12,1],[-4,2],[0,1],[4,3],[7,1]]);g.fillStyle=skin[2];g.fill();
  rect(-10,0,7,1,skin[3]);rect(-10,5,7,1,skin[2]);rect(-9,7,6,1,skin[0]);rect(2,-6,3,2,skin[3]);g.restore()
 }
 function advanceDelivery(t){
  if(!delivery||t-delivery.started<3030)return;
  order++;step=0;placed=[];notice='';selected=null;drag=null;delivery=null;burst=null;arrivedAt=t;
  if(allDone())sound(true)
 }
 // The original illustration is unchanged. Mask at its native 480x270
 // pixel resolution, fitting the new panorama behind the two windows rather
 // than repainting over their mullions, ivy, string lights or pendant lamps.
 const glassRects=[];
 for(const [x0,x1] of [[135,155],[158,176],[179,199]]){
  for(const [y0,y1] of [[33,64],[68,97],[100,128],[131,148]])glassRects.push([x0,y0,x1,y1]);
 }
 glassRects.push([202,33,230,64],[202,68,230,128],[202,131,230,148]);
 for(const [x0,x1] of [[294,333],[336,359]]){
  glassRects.push([x0,68,x1,108],[x0,111,x1,148]);
 }
 const topGlass=[
  [[294,32],[312,38],[312,64],[294,64]],
  [[315,39],[333,48],[333,64],[315,64]],
  [[336,49],[359,61],[359,64],[336,64]]
 ];
 const occluders=[
  // Left pendant: preserve its warm metal shade and bright lower lip.
  [[151,33],[156,29],[164,27],[175,27],[183,32],[188,36],[190,40],[191,43],[193,44],[192,46],[188,48],[182,49],[175,50],[160,50],[151,49],[145,47],[143,45],[143,43],[146,39],[148,35]],
  // Right pendant overlaps the sloping window head.
  [[319,38],[322,32],[326,28],[365,26],[369,36],[369,44],[361,46],[350,47],[336,47],[326,46],[320,45],[317,43],[317,41]],
  // Small ivy leaves and their silhouettes crossing the left window trim.
  [[130,57],[134,58],[139,59],[139,63],[136,65],[132,67],[130,65]],
  [[130,72],[135,73],[137,76],[140,78],[139,81],[136,84],[132,83]],
  [[130,88],[134,88],[136,90],[138,91],[136,94],[134,96],[130,95]],
  [[130,99],[135,100],[136,103],[135,106],[130,109]],
  [[229,60],[232,63],[234,66],[231,71],[229,68],[227,65]],
  [[228,73],[233,73],[233,80],[230,83],[227,79]],
  // The string-light bulbs intruding into the panes.
  [[201,31],[204,30],[206,33],[205,35],[201,35]],
  [[208,29],[211,28],[213,30],[212,34],[209,37],[208,35]]
 ];
 function polyPath(points){g.moveTo(points[0][0]*2,points[0][1]*2);for(let i=1;i<points.length;i++)g.lineTo(points[i][0]*2,points[i][1]*2);g.closePath()}
 function clipGlass(){
  g.beginPath();
  for(const [a,b,c,d] of glassRects)g.rect(a*2,b*2,(c-a)*2,(d-b)*2);
  for(const poly of topGlass)polyPath(poly);g.clip();
  // Subtract the foreground silhouette from the pane union.
  g.beginPath();g.rect(0,0,W,H);for(const poly of occluders)polyPath(poly);g.clip('evenodd')
 }
 function makeBackdrop(interior,outside){
  const main=g;g=backdrop.getContext('2d');g.imageSmoothingEnabled=false;
  g.clearRect(0,0,W,H);g.drawImage(interior,0,0,W,H);
  g.save();clipGlass();
  // One continuous perspective across both windows. The park and river lie
  // on the left; the real bridge and cream building lie on the right.
  g.drawImage(outside,180,58,584,310);
  // A faint cool window glaze and warm local lamp reflections tie the new
  // exterior to the old interior without obscuring the recognizable view.
  g.fillStyle='rgba(37,49,85,.08)';g.fillRect(268,58,452,240);
  for(const [x,y,r] of [[335,92,62],[688,85,56]]){
   const glow=g.createRadialGradient(x,y,2,x,y,r);glow.addColorStop(0,'rgba(255,195,102,.16)');glow.addColorStop(1,'rgba(255,195,102,0)');g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)
  }
  g.restore();g=main
 }
 function backgroundDepth(){
  // The wreath is part of the original backdrop. Recede that wall into
  // atmospheric shadow, leaving the lamps and tabletop luminous. Preserve
  // the shop illustration instead of replacing it or obscuring the game.
  g.save();g.translate(521,178);g.scale(1,1.27);
  const a=g.createRadialGradient(0,0,14,0,0,157);
  a.addColorStop(0,'rgba(13,25,20,.75)');a.addColorStop(.43,'rgba(13,25,20,.59)');a.addColorStop(.72,'rgba(17,29,25,.25)');a.addColorStop(1,'rgba(17,29,25,0)');
  g.fillStyle=a;g.fillRect(-157,-157,314,314);g.restore()
 }
 // Sparse falling flakes over the two panes only, not over the shop or arrangement.
 const flakes=Array.from({length:42},(_,i)=>({x:(i*83.29)%1,y:(i*73.61)%1,s:i%5===0?2:1,v:7+i%6*2.7,window:i%2}));
 function snowfall(t){
  g.save();clipGlass();
  for(const f of flakes){
   const pane=f.window?[588,130,62,233]:[270,190,66,229];
   const [x,w,y,h]=pane,yy=y+((f.y*h+t*.001*f.v)%h),xx=x+((f.x*w+Math.sin(t*.00065+f.x*13)*6+w)%w);
   rect(xx,yy,f.s,f.s,'#e6eeff8c')
  }
  g.restore()
 }
 function header(){
  panel(15,13,258,41,'#15281fe8','#b49154',5);txt('INTERFLORA',31,27,17,C.cream,'left','700','Georgia');txt('Julverkstaden',31,42,11,'#d4ba91','left','600');
  if(order<orders.length){panel(330,13,300,41,'#15281fe8','#b49154',5);txt(orders[order][0]+'  ·  '+(order+1)+' av '+orders.length,480,25,14);const count=totalSteps(),gap=5,w=22,start=480-(count*w+(count-1)*gap)/2;for(let n=0;n<count;n++)rect(start+n*(w+gap),40,w,4,n<step?'#e4c384':'#4b5e4d')}
  panel(849,13,96,41,'#15281fe8','#b49154',5);txt('Gå ut',897,34,15)
 }
 function bottom(){
  rect(0,438,W,102,'#14271f');rect(0,438,W,2,'#b7965f');rect(0,440,W,1,'#546447');
  if(delivery){txt(CUSTOMERS[order].name+' hämtar julgruppen…',480,483,17);return}
  if(complete()){
   const done=allDone();txt(done?'Alla fem julgrupper är levererade! God jul!':'Så vackert! Dags att leverera julgruppen.',480,457,17);
   panel(344,478,272,46,'#d7ba81','#f5e1b5',6);txt(done?'Tillbaka till Alfta':'Leverera julgruppen',480,501,17,'#193124');return
  }
  const k=orders[order][step+1];txt(notice||('Dra '+names[k].toLowerCase()+' till arbetsbordet'),480,454,16,notice?'#ffcdab':C.cream);
  for(const c of cards()){
   const active=(drag?.k===c.k||selected===c.k);
   panel(c.x,c.y,c.w,c.h,active?'#42604a':'#263e31',active?'#e8c680':'#64745b',6);
   // Distinct darker cubby for each material. Large sprite, full Swedish label.
   const compact=c.w<160,iconW=compact?50:70;
   panel(c.x+5,c.y+5,iconW,c.h-10,'#192e25','#4b5e46',4);
   const b=source(c.k).b,scale=Math.min((iconW-5)/b[2],52/b[3]),hh=b[3]*scale;
   fit(c.k,c.x+5+iconW/2,c.y+c.h/2+hh/2,iconW-5,52);
   let fs=compact?12:13;const labelW=c.w-iconW-18;
   font(names[c.k],fs,C.cream,'left','600');while(fs>10&&g.measureText(names[c.k]).width>labelW){fs-=.5;font(names[c.k],fs,C.cream,'left','600')}
   txt(names[c.k],c.x+iconW+12,c.y+c.h/2,fs,C.cream,'left','600')
  }
 }
 function render(t){if(closed)return;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
  if(bg&&atlas){advanceDelivery(t);g.drawImage(backdrop,0,0);backgroundDepth();snowfall(t);const v=customerPose(t);drawCustomer(v);if(!placed.length&&order<orders.length&&drag){oval(480,416,107,17,'#ead3ac55');}
   const a=v&&delivery?reachPose(v,potPose(v)):null;drawSleeve(a);paintArrangement(v);drawGrip(a);customerName(v);if(burst&&!delivery&&t-burst.t<480){let a=1-(t-burst.t)/480;for(let i=0;i<8;i++){const ang=i*Math.PI/4;const r=25+(1-a)*36;g.globalAlpha=a;rect(burst.x+Math.cos(ang)*r,burst.y+Math.sin(ang)*r,3,3,'#ffecab')}g.globalAlpha=1}
   header();bottom();if(drag){g.globalAlpha=.92;fit(drag.k,drag.x,drag.y+32,128,112);g.globalAlpha=1}
  }else{rect(0,0,W,H,C.dark);txt(loadError?'Bilderna kunde inte laddas. Gå ut och försök igen.':'Julverkstaden öppnar…',W/2,H/2,23);header()}
  raf=requestAnimationFrame(render)
 }
 function point(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function place(k,x,y){if(!target(x,y)||complete())return;
  if(k!==orders[order][step+1]){notice='Kunden önskar '+names[orders[order][step+1]].toLowerCase();return}
  let px=Math.max(-74,Math.min(74,(x-480)*.61)),py=Math.max(-10,Math.min(12,(y-302)*.1));
  if(step===2)px=Math.max(-58,Math.min(-37,px));if(step===3)px=Math.min(58,Math.max(37,px));if(step===5&&Math.abs(px)<27)px=-56;if(step===6&&Math.abs(px)<19)px=40;if(step===7&&Math.abs(px)<19)px=-34;
  placed.push({k,x:px,y:py});step++;notice='';selected=null;burst={x:480+px,y:potGeo().soilY,t:performance.now()};sound(complete())
 }
 function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);if(audio)audio.close().catch(()=>{});root.remove();window.removeEventListener('keydown',onKey,true);onExit()}
 function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
 window.addEventListener('keydown',onKey,true);
 cv.onpointerdown=e=>{if(closed)return;let[x,y]=point(e);if(x>=849&&y<=55){close();return}if(!bg||!atlas)return;
  if(delivery)return;
  if(complete()&&x>=344&&x<=616&&y>=478&&y<=524){if(allDone()){close();return}delivery={started:performance.now()};selected=null;drag=null;sound(true);return}
  if(complete())return;
  const c=cards().find(c=>x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h);
  if(c){drag={k:c.k,x,y,id:e.pointerId,x0:x,y0:y};selected=null;cv.setPointerCapture(e.pointerId);e.preventDefault()}
  else if(selected&&target(x,y)){const k=selected;selected=null;place(k,x,y)}
 };
 cv.onpointermove=e=>{if(drag&&drag.id===e.pointerId)[drag.x,drag.y]=point(e)};
 cv.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 cv.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const[x,y]=point(e),d=drag;drag=null;if(target(x,y))place(d.k,x,y);else if(Math.hypot(x-d.x0,y-d.y0)<12)selected=d.k};
 Promise.all([loadArt('workshop.webp'),loadArt('materials.webp'),loadArt('alfta-winter-view.webp'),loadArt('cinnamon.webp'),...CUSTOMERS.map(c=>loadArt('customers/'+c.file+'.webp'))]).then(([a,b,c,d,...people])=>{if(!closed){makeBackdrop(a,c);atlas=b;cinnamon=d;customers=people;arrivedAt=performance.now();soilContact=contactArt('jord',32,18);mossContact=contactArt('mossa',32,24);bg=a}}).catch(()=>{loadError=true});
 raf=requestAnimationFrame(render)
}
