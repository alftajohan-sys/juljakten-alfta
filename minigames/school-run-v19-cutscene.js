import {attachActivityMobileUI} from './activity-mobile-ui-v1.js';
import {applyRendererQuality} from './display-quality-v1.js';
import {styleInstructions,drawInstruction} from './instruction-ui-v3.js';
export const SLIDE_DURATION=0.68;
export const SLIDE_CLEAR_THRESHOLD=0.12;
export function slideWeight(rem){const e=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};return e((SLIDE_DURATION-rem)/.10)*e(rem/.13);}
export function startSchool(T,renderer,onExit,opts={}){
const __aud=typeof window!=='undefined'?window.__julAudio:null;
let __stopSchoolMusic=null,__slideHandle=null;
const stopSlide=(fadeMs=65)=>{try{__slideHandle?.stop?.(fadeMs)}catch{}__slideHandle=null;};
const sfx={
 lane:()=>__aud?.playNoise?.(0.07,{freq:1250,q:1.1,gain:0.032}),
 jump:()=>{const sx=window.__julSfx;if(sx?.playGroup)sx.playGroup('school-jump');else __aud?.playTone?.(290,0.16,{type:'sine',gain:0.065,slideTo:540});},
 slide:()=>{stopSlide(30);const sx=window.__julSfx;if(sx?.startGroupVoice)__slideHandle=sx.startGroupVoice('school-slide');else __aud?.playNoise?.(0.22,{freq:920,q:0.7,gain:0.048});},
 stopSlide,
 hit:()=>{stopSlide(40);const sx=window.__julSfx;if(sx)sx.play('boing-wink');else{__aud?.playTone?.(150,0.16,{type:'triangle',gain:0.08,slideTo:78});__aud?.playNoise?.(0.11,{freq:420,q:0.8,gain:0.06});}},
 lose:()=>{stopSlide(40);[330,277.18,220].forEach((hz,i)=>__aud?.playTone?.(hz,0.22,{type:'triangle',gain:0.055,delay:i*0.14}));},
 win:()=>{stopSlide(40);const sx=window.__julSfx;if(sx)sx.play('success-chime');else[523.25,659.25,783.99,987.77,1046.5].forEach((hz,i)=>__aud?.playTone?.(hz,i===4?0.6:0.22,{type:'sine',gain:0.065,delay:i*0.10}));}
};
window.__julSfx?.preloadGroups?.(['school-jump','school-slide']);
const startMusic=()=>{};
const stopMusic=()=>{__stopSchoolMusic?.();__stopSchoolMusic=null;};
const root=document.createElement('div');root.style.cssText='position:fixed;inset:0;z-index:100;background:#152b35;touch-action:none;font:16px system-ui;color:white';document.body.append(root);
const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block';root.append(cv);let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(err){root.remove();throw err}applyRendererQuality(gl,{kind:'webgl'});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.outputColorSpace=T.SRGBColorSpace;
const hud=document.createElement('div');hud.className='school-legacy-hud';hud.style.cssText='position:absolute;inset:12px 12px auto;display:flex;justify-content:space-between;align-items:center;pointer-events:none';root.append(hud);
const title=document.createElement('div');title.style.cssText='background:#173c42ed;padding:12px;border-radius:12px;font-weight:800';hud.append(title);const hearts=document.createElement('div');hearts.style.cssText='background:#173c42ed;padding:8px 14px;border-radius:12px;font-size:25px;letter-spacing:5px';hud.append(hearts);const flash=document.createElement('div');flash.style.cssText='position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 85px #e32d45;opacity:0';root.append(flash);const exit=document.createElement('button');exit.textContent='Gå ut';exit.style.cssText='position:static;pointer-events:auto;background:#173c42;padding:12px';hud.append(exit);
const panel=document.createElement('div');panel.style.cssText='position:absolute;left:50%;bottom:8%;transform:translateX(-50%);width:min(90%,460px);background:#fff5e3;color:#263a39;border-radius:18px;padding:20px;text-align:center;box-shadow:0 8px 40px #0005';root.append(panel);styleInstructions(root,{"accent":"#e2b875"});panel.classList.add('jul-dialog');title.classList.add('jul-progress');hearts.classList.add('jul-progress');exit.classList.add('jul-exit');
let phase='intro',lane=0,x=0,jump=0,slide=0,dist=0,stun=0,raf,last=performance.now(),start=null,closed=false,score=0,lives=3,invul=0,ending=0;const finish=720;
function button(label,fn){panel.innerHTML='';if(phase==='intro'){const h=document.createElement('h2');h.textContent='Fånga tomtenissen';panel.append(h);}const p=document.createElement('p');p.textContent=label;panel.append(p);if(phase==='intro'){const help=document.createElement('div');help.className='jul-controls';help.innerHTML='<span class="jul-control"><kbd>←</kbd><kbd>→</kbd> Byt bana</span><span class="jul-control"><kbd>↑</kbd> Hoppa</span><span class="jul-control"><kbd>↓</kbd> Glid</span><span class="jul-control">Svep eller använd knapparna på mobil</span>';panel.append(help);}const b=document.createElement('button');b.style.cssText='position:static;background:#a5323e;color:white;font-weight:bold;width:100%;padding:14px';b.textContent=phase==='intro'?'Starta':phase==='win'?'Tillbaka till Alfta':'Försök igen';b.onclick=fn;panel.append(b)}
button('Byt bana, hoppa över hinder och glid under dem. Fånga tomtenissen!',()=>{phase='run';panel.style.display='none';last=performance.now();startMusic()});
let __mob=null;function close(){if(closed)return;closed=true;__mob?.dispose();stopSlide(0);stopMusic();cancelAnimationFrame(raf);window.removeEventListener('keydown',key);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});for(let m of fabrics.values())m.map?.dispose();gl.dispose();root.remove();onExit()}exit.onclick=close;__mob=attachActivityMobileUI(root,{id:'school',showBottom:false,onExit:close});
function move(k){if(phase!=='run')return;if(k==='left'){if(lane>-1){lane=Math.max(-1,lane-1);sfx.lane();}}if(k==='right'){if(lane<1){lane=Math.min(1,lane+1);sfx.lane();}}if(k==='up'&&!jump&&!slide){jump=.82;sfx.jump();}if(k==='down'&&!jump&&!slide){slide=SLIDE_DURATION;sfx.slide();}}
function key(e){const k={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',' ':'up',ArrowDown:'down',s:'down',Control:'down'}[e.key];if(k){e.preventDefault();if(!e.repeat)move(k)}}window.addEventListener('keydown',key);
cv.onpointerdown=e=>{if(start||phase!=='run')return;start=[e.clientX,e.clientY,e.pointerId,false];cv.setPointerCapture(e.pointerId)};
function swipe(e,finish=false){if(!start||start[2]!==e.pointerId)return;let dx=e.clientX-start[0],dy=e.clientY-start[1],limit=e.pointerType==='touch'?13:18;if(!start[3]&&Math.max(Math.abs(dx),Math.abs(dy))>=limit){move(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');start[3]=true}if(finish)start=null}
cv.onpointermove=e=>swipe(e);cv.onpointerup=e=>swipe(e,true);
cv.onpointercancel=cv.onlostpointercapture=e=>{if(start?.[2]===e.pointerId)start=null};
const controls=document.createElement('div');controls.className='school-touch';controls.innerHTML='<div><button data-move="left" aria-label="Vänster">◀</button><button data-move="right" aria-label="Höger">▶</button></div><div><button data-move="up">Hoppa</button><button data-move="down">Glid</button></div>';controls.hidden=true;root.append(controls);const controlStyle=document.createElement('style');controlStyle.textContent=`
.school-touch{display:none;position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:12px;right:12px;justify-content:space-between;pointer-events:none}
.school-touch>div{display:flex;gap:7px}.school-touch button{pointer-events:auto;background:#173c42e8;color:#fff4d8;border:1px solid #e6d4ad;border-radius:12px;min-width:57px;min-height:57px;font:bold 16px system-ui;touch-action:none;box-shadow:0 3px 6px #0005}.school-touch button:active{background:#52756c}.school-touch[hidden]{display:none!important}
@media(any-pointer:coarse),(max-width:700px){.school-touch:not([hidden]){display:flex}}
@media(max-width:390px){.school-touch{left:6px;right:6px}.school-touch button{min-width:49px;min-height:52px;padding:8px}}
`;root.append(controlStyle);for(let b of controls.querySelectorAll('button'))b.onpointerdown=e=>{e.preventDefault();move(b.dataset.move)};

const scene=new T.Scene();scene.background=new T.Color('#d9e3e5');scene.fog=new T.Fog('#d9e3e5',38,85);const camera=new T.PerspectiveCamera(63,1,.1,110);
scene.add(new T.HemisphereLight(0xfffaf0,0xd5e1e7,2.7),new T.AmbientLight(0xffffff,.65));const sun=new T.DirectionalLight(0xffefd9,1.25);sun.position.set(-2,3.7,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;scene.add(sun,sun.target);
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return mats.get(c)}
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,20,14),cylGeo=new T.CylinderGeometry(1,1,1,16);
function mesh(parent,geo,c,x,y,z,sx,sy,sz){let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(p,c,x,y,z,a,b,d){return mesh(p,boxGeo,c,x,y,z,a,b,d)}function ball(p,c,x,y,z,a,b,d){return mesh(p,sphereGeo,c,x,y,z,a,b,d)}function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
// Fabric shading maps are shared by all three rigged actors.
const fabrics=new Map();
function fabric(color,kind='knit',pattern=false){
 const key=color+kind+pattern;if(fabrics.has(key))return fabrics.get(key);
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const g=cv.getContext('2d');g.fillStyle=color;g.fillRect(0,0,256,512);
 if(pattern){
  // Nordic knitted snowflake and chevron bands, drawn into the garment rather than floating blocks.
  const stitch=(x,y)=>{g.fillStyle='#f0dbc2';g.fillRect(x,y,3.8,4.7)};
  for(let y of [145,188,340,380])for(let x=0;x<256;x+=8){stitch(x,y+((x/8)%4===0?6:0));stitch(x,y+8)}
  for(let cx=20;cx<256;cx+=43){let cy=259;for(let i=-4;i<=4;i++){stitch(cx+i*4,cy);stitch(cx,cy+i*5);if(Math.abs(i)<4){stitch(cx+i*4,cy+i*5);stitch(cx+i*4,cy-i*5)}}}
 }
 for(let y=0;y<512;y+=kind==='denim'?4:6)for(let x=0;x<256;x+=kind==='denim'?4:6){
  g.strokeStyle=(x+y)%3?'#151d2429':'#ffffff21';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+4);g.lineTo(x+4,y);g.stroke();
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const m=new T.MeshStandardMaterial({map:tex,roughness:.92});fabrics.set(key,m);return m;
}
function cloth(p,col,x,y,z,sx,sy,sz,kind='knit',pattern=false){const m=ball(p,col,x,y,z,sx,sy,sz);m.material=fabric(col,kind,pattern);return m}
function seam(p,col,pts,r=.008){let curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));return mesh(p,new T.TubeGeometry(curve,Math.max(8,pts.length*5),r,6,false),col,0,0,0,1,1,1)}
function person(elf=false,vilda=false){
 const p=group(scene),body=group(p,0,.92,0),skin=elf?'#e7b891':'#e6b28e',shirt=elf?'#247450':vilda?'#b32c43':'#355f80',trim=elf?'#18583e':vilda?'#832236':'#24435d',hair=vilda?'#50372b':elf?'#9c6338':'#684832';
 // Soft tapered torso and a ribbed collar; preserve all existing animation pivots.
 cloth(body,shirt,0,.25,0,.305,.415,.205,'knit',vilda);
 cloth(body,trim,0,-.055,0,.262,.074,.18);ball(body,skin,0,.585,0,.120,.105,.112);
 cloth(body,elf?'#d8b15c':trim,0,.57,0,.155,.066,.132);
 if(!vilda&&!elf){seam(body,'#a4b9c3',[[0,.54,-.14],[0,.32,-.205],[0,.04,-.18]],.008);for(let a of [-1,1])seam(body,trim,[[a*.12,.16,-.18],[a*.21,.22,-.15]],.012)}
 if(elf){cloth(body,'#3b3b32',0,.055,0,.293,.051,.207);box(body,'#e3bc5c',0,.055,-.209,.104,.09,.028);box(body,'#6e5633',0,.055,-.227,.061,.05,.01)}
 let head=group(body,0,.85,0);
 ball(head,skin,0,0,0,.252,.304,.230);ball(head,skin,0,-.12,-.065,.205,.168,.186);
 ball(head,hair,0,.128,.051,.263,.222,.218);
 for(let a of [-1,1]){
  ball(head,skin,a*.242,-.025,.008,.046,.069,.046);ball(head,'#c38b71',a*.257,-.025,-.022,.019,.036,.012);
  // Smaller almond-shaped eyes with lids, iris, highlights and expressive brows.
  let eye=ball(head,'#fff0dd',a*.088,.020,-.207,.060,.036,.026);eye.rotation.z=-a*.045;
  ball(head,vilda?'#79533b':'#59776f',a*.089,.018,-.227,.027,.030,.013);ball(head,'#252526',a*.089,.018,-.238,.015,.022,.008);ball(head,'#fffae9',a*.089-.009,.032,-.245,.007,.008,.006);
  seam(head,'#74534a',[[a*.145,.03,-.198],[a*.091,.058,-.226],[a*.032,.035,-.213]],.006);
  let brow=ball(head,hair,a*.091,.089,-.208,.055,.012,.014);brow.rotation.z=a*.12;
  ball(head,'#d99681',a*.156,-.063,-.186,.042,.022,.010);
 }
 ball(head,skin,0,-.039,-.225,.039,.061,.045);ball(head,'#eabd9e',0,-.069,-.261,.031,.023,.016);
 const mouth=group(head,0,-.126,-.229);seam(mouth,'#9b6157',[[-.055,.006,0],[0,-.009,-.008],[.055,.006,0]],.008);
 const smile=group(head,0,-.118,-.229);seam(smile,'#823e36',[[-.078,.011,0],[0,-.032,-.014],[.078,.011,0]],.010);ball(smile,'#fff0de',0,-.012,-.014,.05,.013,.008);smile.visible=false;
 if(vilda){
  // Long layered hair with a center part and swept fringe; not disconnected hairballs.
  for(let a of [-1,1]){
   ball(head,hair,a*.214,-.075,.045,.080,.315,.145);
   for(let j=0;j<7;j++){let color=['#684836','#50372b','#5b3e30','#76543e'][j%4],x=a*(.13+j*.016);seam(head,color,[[a*.09,.27,.005],[x,.13,-.10+j*.020],[a*(.21+j*.006),-.08,-.09+j*.027],[a*(.195+j*.004),-.325,.02+j*.018]],.021-j*.001)}
   for(let j=0;j<5;j++){let strand=ball(head,j%2?'#684836':'#50372b',a*(.038+j*.038),.17-j*.009,-.18+j*.014,.067,.137,.067);strand.rotation.z=a*(.32+j*.055)}
  }
  ball(head,hair,0,-.085,.170,.212,.303,.121);
 }else{for(let a of [-1,1])for(let j=0;j<5;j++){let h=ball(head,j%2?hair:'#80533b',a*(.04+j*.04),.16+j*.009,-.15+j*.016,.062,.105,.074);h.rotation.z=a*.4}}
 const bag=group(body,0,.23,.27);
 if(elf){
  const hat=group(head,0,.25,0),rings=[[.27,0],[.29,.046],[.26,.11],[.23,.23],[.15,.39],[.073,.52],[.012,.60]].map(v=>new T.Vector2(...v));const hg=new T.LatheGeometry(rings,32),hp=hg.attributes.position;
  for(let i=0;i<hp.count;i++)hp.setX(i,hp.getX(i)+.18*(hp.getY(i)/.6)**2);hg.computeVertexNormals();
  let h=mesh(hat,hg,'#27865a',0,0,0,1,1,1);h.material=fabric('#297d54');mesh(hat,new T.TorusGeometry(.267,.043,12,32),'#dcba66',0,.025,0,1,1,1).rotation.x=Math.PI/2;ball(hat,'#f1deb3',.18,.60,0,.065,.065,.065);
  cloth(bag,'#ad4167',0,0,0,.23,.25,.13,'denim');cloth(bag,'#df7795',0,-.11,.12,.17,.10,.045,'denim');for(let a of [-1,1]){seam(bag,'#f2b1c2',[[a*.17,.22,-.10],[a*.22,.03,-.12],[a*.17,-.22,-.10]],.023)}seam(bag,'#e6a1b5',[[-.075,.22,.02],[-.045,.30,.02],[.045,.30,.02],[.075,.22,.02]],.017);seam(bag,'#f2b1c2',[[-.125,-.075,.16],[0,-.055,.17],[.125,-.075,.16]],.007);
 }
 const arms=[],legs=[],knees=[];
 for(let a of [-1,1]){
  let arm=group(body,a*.286,.43,0);arm.rotation.z=a*.12;cloth(arm,shirt,0,-.11,0,.109,.195,.109);cloth(arm,shirt,0,-.235,0,.092,.146,.094);cloth(arm,trim,0,-.337,0,.086,.049,.083);ball(arm,skin,0,-.398,0,.071,.091,.064);ball(arm,skin,-a*.054,-.381,-.024,.029,.045,.034);arms.push(arm);
  let leg=group(p,a*.13,.91,0);cloth(leg,elf?'#335f45':'#354c65',0,-.132,0,.112,.187,.117,'denim');let knee=group(leg,0,-.27,0);knees.push(knee);cloth(knee,elf?'#335f45':'#354c65',0,-.115,0,.103,.176,.107,'denim');seam(knee,'#5b7182',[[a*.085,.01,-.005],[a*.088,-.13,0],[a*.068,-.24,0]],.006);
  let shoe=group(knee,0,-.26,-.065),shoeCol=elf?'#963a42':'#ece9e0';ball(shoe,shoeCol,0,.008,-.064,.129,.100,.198);ball(shoe,shoeCol,0,.055,.058,.114,.111,.111);ball(shoe,'#4e5e60',0,-.078,-.055,.135,.034,.206);ball(shoe,'#d1d2c8',0,-.049,-.055,.136,.022,.206);
  for(let j=0;j<4;j++)seam(shoe,'#fff5df',[[-.056,.087-j*.006,-.025-j*.037],[0,.105-j*.006,-.035-j*.037],[.056,.087-j*.006,-.025-j*.037]],.006);
  for(let k of [-1,1])seam(shoe,elf?'#e9bd73':'#a3b4b6',[[k*.104,.012,.08],[k*.114,.025,-.06],[k*.075,.02,-.16]],.008);
  legs.push(leg);
 }
 return {p,body,arms,legs,knees,mouth,smile,bag};
}
// Exact overworld Winter Child reused directly inside Alftaskolan runner.
function buildWinterRunner(factory){
 const wc=factory(T),p=new T.Group(),holder=wc.root;
 const SCALE=0.039;
 holder.scale.setScalar(SCALE);holder.rotation.y=Math.PI;p.add(holder);scene.add(p);
 const torso=holder.getObjectByName('Coat body'),scarfTail=holder.getObjectByName('Scarf tails');
 const pelvis=wc.pelvis,head=wc.head,arms=wc.arms,legs=wc.legs;
 // Hide contact shadow disc group slightly only where it'd clash; keep soft floor grounding + cast real shadow.
 holder.traverse(o=>{if(!o.isMesh)return;if(o.material?.transparent&&o.material?.opacity<.1){o.visible=false;return;}o.castShadow=true;o.receiveShadow=true;});
 const up=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z);
 function aimSeg(o,a,b){const d=b.clone().sub(a);const len=Math.max(.001,d.length());o.position.copy(a).lerp(b,.5);o.scale.y=len+.3;o.quaternion.setFromUnitVectors(up,d.normalize().negate());}
 function ikLeg(L,hipY,ankleX,ankleY,ankleZ,footPitch){
  const hip=V(L.k*4.3,hipY,0),ankle=V(ankleX,ankleY,ankleZ);
  const l1=9.8,l2=9.3,dy=ankle.y-hip.y,dz=ankle.z-hip.z,actual=Math.max(.5,Math.hypot(dy,dz)),d=Math.min(actual,l1+l2-.08);
  const uy=dy/actual,uz=dz/actual,a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  const K=V(L.k*4.3,hip.y+uy*a+uz*h,hip.z+uz*a-uy*h);
  aimSeg(L.thigh,hip,K);aimSeg(L.shin,K,ankle);
  L.knee.position.copy(K);L.foot.position.copy(ankle);L.foot.rotation.set(footPitch,0,0);
 }
 // Direct explicit knee placement for the ground-hugging knee power slide (zero clipping, zero stretch!).
 function poseSlideLeg(L,hipY,kneeZ,footOffsetZ){
  const x=L.k*4.3,hip=V(x,hipY,0),K=V(x,2.45,kneeZ);
  const vHK=K.clone().sub(hip),dHK=vHK.length();
  if(dHK>9.85){K.copy(hip).addScaledVector(vHK,9.85/dHK);if(K.y<2.35)K.y=2.35;}
  const A=V(x,3.15,K.z-footOffsetZ);
  const vKA=A.clone().sub(K),dKA=Math.max(.5,vKA.length());
  A.copy(K).addScaledVector(vKA,9.2/dKA);if(A.y<3.05)A.y=3.05;
  aimSeg(L.thigh,hip,K);aimSeg(L.shin,K,A);
  L.knee.position.copy(K);L.foot.position.copy(A);L.foot.rotation.set(-1.42,0,0);
 }
 const resetArmEuler=()=>{for(const A of arms){A.upper.quaternion.identity();A.lower.quaternion.identity();}};
 const lerpN=(a,b,t)=>a+(b-a)*t;
 const pose=(t,{mode='run',slideW=0,jumpU=0,bank=0,landW=0,stunW=0,speed=1}={})=>{
  const isRun=mode==='run'||mode==='walk';
  const freq=mode==='walk'?9.5:12.5*speed;
  const cyc=(t*freq/(Math.PI*2))%1,sw=cyc*Math.PI*2;
  const breath=Math.sin(t*2.4)*.14;
  // Base hip height & torso posture
  let hipY=21.2+breath-(mode==='run'?1.5:mode==='walk'?.8:0);
  let bob=isRun?Math.abs(Math.sin(sw))*.95*(mode==='walk'?.55:1):0;
  let tx=mode==='run'?.20:mode==='walk'?.08:0;
  let tz=isRun?Math.sin(sw)*.045:0;
  let hx=-tx*.55,hz=-tz*.7,hy=0;
  let scarfX=mode==='run'?.68:mode==='walk'?.24:.08,scarfZ=Math.sin(sw+.7)*(isRun?.16:.04);
  if(landW>0){hipY-=landW*3.0;tx+=landW*.16;hx-=landW*.08;}
  if(jumpU>0){
   const arc=Math.sin(jumpU*Math.PI);
   hipY=lerpN(hipY,22.2,arc);tx=lerpN(tx,.14,arc);scarfX=lerpN(scarfX,.92,arc);
  }
  if(slideW>0){
   hipY=lerpN(hipY,9.6,slideW);
   tx=lerpN(tx,-.76,slideW);
   tz=lerpN(tz,0,slideW);
   hx=lerpN(hx,.42,slideW);
   scarfX=lerpN(scarfX,1.22,slideW);
   scarfZ=lerpN(scarfZ,Math.sin(t*14)*.14,slideW);
   bob*=1-slideW;
  }
  if(stunW>0){
   tx-=Math.sin(t*22)*.14*stunW+.18*stunW;
   hz+=Math.sin(t*18)*.12*stunW;
   hy+=Math.sin(t*14)*.16*stunW;
  }
  pelvis.position.y=hipY+bob;
  torso.rotation.set(tx,isRun?Math.sin(sw)*.07*(1-slideW):0,tz);
  head.rotation.set(hx,hy,hz);
  if(scarfTail)scarfTail.rotation.set(scarfX+Math.cos(sw+.4)*(isRun?.11:.02),0,scarfZ);
  holder.rotation.set(0,Math.PI,bank*.22*(1-slideW));
  // Legs: idle / run / walk / jump / power slide
  if(slideW>.5){
   poseSlideLeg(legs[0],pelvis.position.y,6.4,9.0);
   poseSlideLeg(legs[1],pelvis.position.y,4.8,9.0);
  }else if(jumpU>0){
   const arc=Math.sin(jumpU*Math.PI);
   for(const L of legs){
    const lead=L.k<0?1:-.6;
    const z=lead*4.2*arc,lift=(L.k<0?6.8:4.4)*arc;
    ikLeg(L,pelvis.position.y,L.k*4.3,3.55+lift,z,(L.k<0?-.32:.38)*arc);
   }
  }else if(isRun){
   const stance=.52,stride=mode==='walk'?15:21;
   for(const L of legs){
    const ph=(cyc+(L.k>0?.5:0))%1;
    let z=0,lift=0,pitch=0;
    if(ph<stance){z=(.5-ph/stance)*stride;}
    else{
     const u=(ph-stance)/(1-stance),w=Math.sin(Math.PI*u);
     z=stride*(-.5+ease(u));lift=(mode==='walk'?3.2:5.8)*w*w;pitch=(mode==='walk'?-.20:-.36)*w;
    }
    ikLeg(L,pelvis.position.y,L.k*4.3,3.55+lift,z,pitch);
   }
  }else{
   for(const L of legs)ikLeg(L,pelvis.position.y,L.k*4.3,3.55,0,0);
  }
  // Arms: reset quaternions then set expressive pose
  resetArmEuler();
  for(const A of arms){
   const ph=sw+(A.k>0?Math.PI:0),s=Math.cos(ph);
   if(slideW>.01){
    const ax=lerpN(isRun?s*.58:-.06,.52,slideW);
    const az=A.k*lerpN(.14,.62,slideW);
    const el=lerpN(isRun?-1.05:-.18,-.52,slideW);
    A.upper.rotation.set(ax,0,az);A.lower.rotation.set(el,0,0);
   }else if(jumpU>0){
    const arc=Math.sin(jumpU*Math.PI);
    A.upper.rotation.set(lerpN(s*.45,-.95*arc,arc),0,A.k*(.14+.30*arc));
    A.lower.rotation.set(-.65-.35*arc,0,0);
   }else if(stunW>0){
    A.upper.rotation.set(-.55*stunW+Math.sin(t*19+A.k)*.2*stunW,0,A.k*(.55*stunW+.16));
    A.lower.rotation.set(-.55,0,0);
   }else if(isRun){
    A.upper.rotation.set(s*(mode==='walk'?.35:.62),0,A.k*.14);
    A.lower.rotation.set(mode==='walk'?-.32:-.95-.28*(.5+.5*Math.sin(ph)),0,0);
   }else{
    A.upper.rotation.set(-.06+Math.sin(t*2.1+A.k)*.03,0,A.k*.11);
    A.lower.rotation.set(-.18,0,0);
   }
  }
  // Re-evaluate eye blink nicely via update's own cadence approximation
  if(head){head.traverse(ch=>{if(ch.name==='Eye'){const bl=(t+2.7)%4.65;ch.scale.y=.85*(bl<.13?Math.max(.09,Math.abs(bl-.065)/.065):1);}});}
 };
 const aimCutsceneArm=(idx,targetWorld,weight)=>{
  if(weight<=0)return;
  const upper=arms[idx]?.upper;if(!upper)return;
  upper.parent.updateWorldMatrix(true,false);
  const local=upper.parent.worldToLocal(targetWorld.clone()).sub(upper.position).normalize();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),local);
  upper.quaternion.slerp(q,weight);
 };
 pose(0,{mode:'idle'});
 return {p,body:pelvis,arms:arms.map(a=>a.upper),legs:legs.map(l=>l.thigh),knees:legs.map(l=>l.knee),isWinterChild:true,pose,aimCutsceneArm,holder,resetArmEuler,setFacing(ry){holder.rotation.y=ry;}};
}
const player=opts?.createPlayer?buildWinterRunner(opts.createPlayer):person(),elf=person(true),girl=person(false,true);girl.p.visible=false;
const width=8.8, length=finish+45;let ceiling=box(scene,'#f5f2e9',0,4.12,-length/2+12,width,.22,length+24);ceiling.castShadow=false;ceiling.material=new T.MeshStandardMaterial({color:0xf5f2e9,emissive:0xd9d5c9,emissiveIntensity:.23});box(scene,'#aebdb9',0,-.12,-length/2+12,width,.24,length+24);for(let a of [-1,1]){box(scene,'#e8dfcb',a*4.5,2,-length/2+12,.20,4,length+24);box(scene,'#89958c',a*4.38,.13,-length/2+12,.08,.26,length+24)}
for(let i=-2;i<Math.ceil((finish+54)/6);i++){let z=-i*6;box(scene,'#93a7a5',0,.008,z,8.7,.015,.025);let lamp=box(scene,'#fff5df',0,3.98,z,1.8,.08,1.5);lamp.material=new T.MeshStandardMaterial({color:0xfff5df,emissive:0xffe6b8,emissiveIntensity:.8});lamp.castShadow=false;for(let a of [-1,1])box(scene,'#d4d9d4',a*2.2,4.005,z, .025,.025,6);for(let a of [-1,1]){let x=a*4.22;if(i%4===0){box(scene,'#765c45',x,1.23,z,.16,2.5,1.48);box(scene,'#b58e65',x-a*.09,1.2,z,.10,2.35,1.30);box(scene,'#91bac6',x-a*.08,1.65,z,.04,.65,.90);ball(scene,'#d7c8a4',x-a*.15,1.05,z+.48,.05,.05,.05)}else{box(scene,'#c79a65',x-a*.24,1.85,z,.65,.12,3.8);box(scene,'#e2bc88',x-a*.57,1.85,z,.035,.11,3.8);box(scene,'#c8bda8',x,1.55,z,.08,.23,3.8);box(scene,'#b28757',x-a*.24,.32,z,.65,.10,3.8);for(let j=0;j<5;j++)box(scene,'#b28757',x-a*.24,.16,z-1.9+j*.95,.65,.32,.055);for(let j=0;j<4;j++){let zz=z-1.45+j*.95;box(scene,'#b58b5d',x-a*.24,2.05,zz,.65,.40,.07);let hook=mesh(scene,cylGeo,'#697b7d',x-a*.12,1.65,zz,.035,.18,.035);hook.rotation.z=a*.6;if((i+j)%3!==0){let c=['#476c86','#a84e4d','#72895b','#d3a25c'][(i+j+4)%4];let coat=group(scene,x-a*.26,1.22,zz);coat.rotation.y=-a*Math.PI/2;cloth(coat,c,0,0,0,.24,.39,.115,'denim');cloth(coat,c,0,.34,-.025,.16,.17,.13,'denim');ball(coat,'#394950',0,.37,.075,.105,.095,.025);for(let k of [-1,1]){let sleeve=ball(coat,c,k*.24,-.035,0,.095,.30,.105);sleeve.rotation.z=k*.26;ball(coat,'#46525a',k*.31,-.29,0,.075,.055,.085);let pocket=box(coat,'#b7b9b1',k*.12,-.14,.105,.095,.025,.012);pocket.rotation.z=k*.35}box(coat,'#e0ddd0',0,-.015,.116,.018,.64,.018);for(let q=0;q<3;q++)box(coat,c,0,-.22+q*.17,.114,.34,.018,.018);ball(coat,'#394950',0,-.36,0,.19,.035,.10)}for(let k of [-1,1]){let boot=group(scene,x-a*.27,.44,zz+k*.14);boot.rotation.y=-a*Math.PI/2;ball(boot,'#46525a',0,.015,.045,.105,.10,.19);ball(boot,'#46525a',0,.12,-.055,.10,.16,.105);ball(boot,'#26383e',0,-.055,.045,.11,.035,.195);box(boot,'#b8c2c1',0,.12,.04,.13,.025,.025)}}}if(i%5===1){let wreath=group(scene,x-a*.1,2.8,z);for(let j=0;j<12;j++){let q=j*Math.PI/6;ball(wreath,'#3b7650',0,Math.sin(q)*.23,Math.cos(q)*.23,.10,.11,.11);if(j%3===0)ball(wreath,'#c54b43',-a*.08,Math.sin(q)*.23,Math.cos(q)*.23,.06,.06,.06)}}}}
const obstacles=Array.from({length:72},(_,i)=>({d:22+i*9.5,l:[-1,1,0,1,-1,0][i%6],kind:i%3,hit:false}));for(let o of obstacles){let p=group(scene,o.l*2.15,0,-o.d);if(o.kind===0){box(p,'#c79a64',0,.55,0,1.55,.14,.55);for(let a of [-1,1]){box(p,'#53656b',a*.58,.25,0,.10,.50,.10);box(p,'#53656b',a*.58,.05,0,.25,.10,.45)}}else if(o.kind===1){for(let a of [-1,1]){box(p,'#657a80',a*.72,.85,0,.08,1.7,.08);box(p,'#657a80',a*.72,.05,0,.22,.1,.65)}box(p,'#b83c45',0,1.65,0,1.55,.22,.13);for(let j=0;j<4;j++)box(p,'#f4dfbd',-.57+j*.38,1.65,.075,.14,.22,.015)}else{for(let a of [-1,1])box(p,'#557a82',a*.65,.65,0,.08,1.3,.55);for(let j=0;j<3;j++){box(p,'#557a82',0,.15+j*.48,0,1.3,.08,.55);if(j<2)for(let k=0;k<7;k++)box(p,['#c98256','#e5c77e','#8b9b68','#a66c77'][k%4],-.52+k*.17,.35+j*.48,0,.13,.31,.38)}for(let a of [-1,1])ball(p,'#303a3e',a*.53,.10,.12,.12,.12,.12)}}
function animate(p,t){for(let i=0;i<2;i++){let v=Math.sin(t*12+i*Math.PI);p.legs[i].rotation.x=v*.70;p.arms[i].rotation.x=-v*.65}p.body.position.y=.92+Math.abs(Math.sin(t*12))*.055}
const dust=Array.from({length:12},()=>{let m=ball(scene,'#e1e4dc',0,0,0,.045,.025,.045);m.visible=false;m.castShadow=false;return m});function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}function aim(arm,target,weight=1){arm.parent.updateWorldMatrix(true,false);let local=arm.parent.worldToLocal(target.clone()).sub(arm.position).normalize();let q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),local);arm.quaternion.slerp(q,weight)}let prevJump=0,landTimer=0,prevX=0;
function draw(now){if(closed)return;let dt=Math.min(.04,(now-last)/1000);last=now;let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h){raf=requestAnimationFrame(draw);return}if(camera.aspect!==w/h){gl.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}let t=now/1000;
if(phase==='run'){dist+=dt*(stun>0?7:13+dist*.009);stun=Math.max(0,stun-dt);invul=Math.max(0,invul-dt);prevJump=jump;jump=Math.max(0,jump-dt);if(prevJump>0&&jump===0)landTimer=.15;landTimer=Math.max(0,landTimer-dt);const _ps=slide;slide=Math.max(0,slide-dt);if(_ps>0&&slide===0)sfx.stopSlide(70);prevX=x;x+=(lane-x)*Math.min(1,dt*12);for(let o of obstacles){if(!o.hit&&dist>=o.d){o.hit=true;if(invul===0&&Math.abs(x-o.l)<.55&&!(o.kind===0&&jump>.12)&&!(o.kind===1&&slide>SLIDE_CLEAR_THRESHOLD)){stun=1.1;invul=1.15;score++;lives--;sfx.hit();if(lives===0){stopMusic();sfx.lose();phase='lose';panel.style.display='block';button('Oj! Du har slut på liv. Försök fånga nissen igen!',()=>{dist=0;lane=0;x=0;jump=0;slide=0;landTimer=0;stun=0;invul=0;score=0;lives=3;for(let o of obstacles)o.hit=false;phase='run';panel.style.display='none';last=performance.now();startMusic()});break}}}}if(phase==='run'&&dist>=finish){stopSlide(60);stopMusic();phase='ending';ending=0;dist=finish;panel.style.display='none'}}
if(phase==='run'){girl.p.visible=false;player.p.visible=elf.p.visible=true;const jy=jump?Math.sin(jump/.82*Math.PI)*1.5:0;let sl=slideWeight(slide);if(player.isWinterChild){player.p.position.set(x*2.15,jy,-dist);player.p.rotation.set(0,0,0);const bank=Math.max(-1,Math.min(1,(x-prevX)/Math.max(.004,dt)*0.22));const ju=jump?1-jump/.82:0;player.pose(t,{mode:'run',slideW:sl,jumpU:ju,bank,landW:landTimer/.15,stunW:stun>0?Math.min(1,stun):0,speed:stun>0?.72:1});}else{player.p.position.set(x*2.15,jy,-dist);player.p.scale.y=1;animate(player,t);player.p.position.y-=.61*sl;player.body.rotation.x=-.25*sl;for(let i=0;i<2;i++){player.legs[i].rotation.x=T.MathUtils.lerp(player.legs[i].rotation.x,.15,sl);player.knees[i].rotation.x=-1.52*sl;player.arms[i].rotation.x=T.MathUtils.lerp(player.arms[i].rotation.x,.65,sl)}}elf.p.position.set(Math.sin(dist*.035)*1.3,0,-dist-7-stun*4);for(let i=0;i<dust.length;i++){let d=dust[i],q=(t*4+i/12)%1;d.visible=sl>.15;d.position.set(x*2.15+Math.sin(i*2.4)*q*.45,.035+q*.10,-dist+.35+q*1.5);d.scale.setScalar(.035*(1-q)+.015)}animate(elf,t*1.1);camera.position.set(x*.65,3.0,-dist+5.4);camera.lookAt(x*.45,1.25,-dist-6);sun.position.set(-2,3.7,-dist+3);sun.target.position.set(0,0,-dist-3)}else if(phase==='ending'||phase==='win'){if(phase==='ending')ending+=dt;let e=ending,z=-finish-5;let smooth=ease;for(let d of dust)d.visible=false;player.p.visible=elf.p.visible=girl.p.visible=true;player.p.scale.y=1;let approach=smooth(e/1.1),turn=smooth((e-2.5)/.65),walk=smooth((e-3.1)/.9),give=smooth((e-4.1)/.7);player.p.position.set(-1.25+walk*.85,0,z+1.6*(1-approach));elf.p.position.set(.05,0,z);girl.p.position.set(1.45,0,z+.1);player.p.rotation.set(0,-Math.PI/2,0);elf.p.rotation.set(0,-Math.PI/2,0);girl.p.rotation.set(0,Math.PI/2,0);if(player.isWinterChild){player.setFacing(Math.PI);player.pose(t,{mode:(e<1.1||(e>3.1&&e<4))?'walk':'idle'});if(e>5.0)player.p.position.y=Math.max(0,Math.sin((e-5.0)*7))*.08*(1-smooth((e-5.7)/.5));}else{player.body.position.y=.92;player.body.rotation.x=0;for(let l of player.legs)l.rotation.x=0;for(let k of player.knees)k.rotation.x=0;for(let a of player.arms)a.rotation.set(0,0,0);if(e<1.1||e>3.1&&e<4)animate(player,t)}for(let q of [elf,girl]){q.body.position.y=.92;q.body.rotation.x=0;for(let l of q.legs)l.rotation.x=0;for(let k of q.knees)k.rotation.x=0;for(let a of q.arms)a.rotation.set(0,0,0)}let reach=smooth((e-.65)/.55);let trip=smooth((e-1.25)/.55),recover=smooth((e-2.35)/.8),fall=trip*(1-recover);elf.p.rotation.x=-1.48*fall;elf.p.position.x=.05+.85*trip;elf.p.position.y=.12*Math.sin(trip*Math.PI)+.16*fall;elf.arms[0].rotation.x=-1.6*fall;elf.arms[1].rotation.x=-1.35*fall;elf.legs[0].rotation.x=.65*fall;elf.legs[1].rotation.x=-.45*fall;if(e>3.2){elf.p.rotation.set(0,0,0);elf.p.position.z=z-5*smooth((e-3.2)/1.8);animate(elf,t);elf.p.visible=e<5.05}if(e>=1.25&&elf.bag.parent!==scene){scene.attach(elf.bag);elf.bag.userData.start=elf.bag.position.clone()}if(elf.bag.parent===scene){let grab=smooth((e-1.25)/.45);let hold=new T.Vector3(player.p.position.x+.43,1.20,z+.08);let receive=new T.Vector3(1.05,1.20,z+.10);elf.bag.position.copy(elf.bag.userData.start).lerp(hold,grab).lerp(receive,give);elf.bag.rotation.set(0,Math.PI*give,0)}girl.mouth.visible=e<4.75;girl.smile.visible=e>=4.75;if(e>4.75){girl.p.rotation.y=Math.PI;girl.p.position.y=Math.max(0,Math.sin((e-4.75)*8))*.15*(1-smooth((e-5.5)/.5));if(elf.bag.parent===scene)elf.bag.position.set(1.45,1.18+girl.p.position.y,z+.32)}let bp=elf.bag.getWorldPosition(new T.Vector3());if(e<4.8){const aimFn=player.isWinterChild?((idx,tgt,w)=>player.aimCutsceneArm(idx,tgt,w)):((idx,tgt,w)=>aim(player.arms[idx],tgt,w));aimFn(1,bp.clone().add(new T.Vector3(0,.23,0)),reach*(1-smooth((e-4.65)/.15)));if(e>3.7)aimFn(0,bp.clone().add(new T.Vector3(0,-.08,.08)),smooth((e-3.7)/.4)*(1-smooth((e-4.65)/.15)))}if(e>4){for(let i=0;i<2;i++)aim(girl.arms[i],bp.clone().add(new T.Vector3((i?1:-1)*.18,0,0)),smooth((e-4)/.6))}camera.position.set(-.6+smooth(e/5)*.8,2.0,z+5.7-smooth(e/5)*.6);camera.lookAt(.15,1.1,z);sun.position.set(-2,3.7,z+3);sun.target.position.set(0,0,z);if(e>=6.1&&phase==='ending'){phase='win';sfx.win();window.dispatchEvent(new CustomEvent('juljakten:mission-complete',{detail:{id:'school'}}));try{localStorage.setItem('juljakten.alftaskolan.complete','1');}catch{}panel.style.display='block';button('Vilda: Tack snälla! Nu har jag min ryggsäck igen. God jul!',close)}}else{for(let d of dust)d.visible=false;player.p.visible=elf.p.visible=false;girl.p.visible=true;girl.p.position.set(0,0,-dist-3);girl.p.rotation.y=Math.PI;camera.position.set(0,1.6,-dist+1);camera.lookAt(0,1.15,-dist-3)}
controls.hidden=phase!=='run';hearts.textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);hearts.style.color='#ff7885';flash.style.opacity=String(Math.max(0,invul-.85)*2);const __spct=Math.min(100,Math.floor(dist/finish*100));title.textContent=phase==='run'?'ALFTASKOLAN · '+__spct+'%'+(stun?' · Oj!':''):'ALFTASKOLAN · Vildas ryggsäck';__mob?.update({badge:phase==='run'?(stun?'Oj!':''):phase==='win'?'Klar!':'Ryggsäck',count:phase==='run'?__spct+'%':phase==='win'?'100%':'Redo',pct:phase==='run'?__spct:phase==='win'?100:0,extra:'♥'.repeat(lives)+'♡'.repeat(3-lives),extraColor:'#ff808e'});gl.render(scene,camera);raf=requestAnimationFrame(draw)}raf=requestAnimationFrame(draw);
}