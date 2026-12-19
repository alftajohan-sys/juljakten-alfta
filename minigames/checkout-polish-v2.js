// Shared visual language for both checkout games. All meshes remain original.
export const CUSTOMER_COUNT=10;
const faces=[
 ['#e7b895','#3e2d28','#a83c46','#e9c384','bob'],['#b97d58','#252829','#426f83','#f2d4a9','cap'],
 ['#efd0b0','#a77b45','#496e55','#c55a45','long'],['#d39b76','#583f31','#a58a56','#435968','beanie'],
 ['#85563d','#25262a','#5b496e','#e0ac68','curls'],['#eac0a0','#827c73','#3f515b','#a64242','glasses'],
 ['#c79473','#533329','#b45e47','#e5dbb6','ponytail'],['#f0c9a8','#8e6241','#577687','#b4444d','beanie'],
 ['#a97552','#3a2a27','#486251','#d5aa62','cap'],['#e8b18f','#ad7950','#6c526a','#f0c9a1','long']
];
export function buildCheckoutCustomer(T,scene,i,store){
 const v=faces[(i+(store==='ekmans'?4:0))%faces.length], [skin,hair,coat,accent,kind]=v;
 const root=new T.Group(),body=new T.Group();root.add(body);root.position.set(0,0,-4);scene.add(root);
 const mats=new Map(),fabric=detailMap(T,scene,'knit'),mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.82,...(c===coat||c===accent?{map:fabric,bumpMap:fabric,bumpScale:.012}:{})}));return mats.get(c)};
 const sphere=new T.SphereGeometry(1,20,14),boxGeo=new T.BoxGeometry(1,1,1);
 function obj(geo,c,x,y,z,sx=1,sy=1,sz=1,p=body){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);return m}
 const ball=(c,x,y,z,sx,sy,sz,p)=>obj(sphere,c,x,y,z,sx,sy,sz,p);
 const box=(c,x,y,z,w,h,d,p)=>obj(boxGeo,c,x,y,z,w,h,d,p);
 function ring(c,x,y,z,r,thick,p=body){return obj(new T.TorusGeometry(r,thick,8,24),c,x,y,z,1,1,1,p)}
 function limb(c,a,b,r1,r2,p=body){const x=new T.Vector3(...a),y=new T.Vector3(...b),d=y.clone().sub(x),mid=x.clone().lerp(y,.5);let m=obj(new T.CylinderGeometry(r2,r1,d.length(),12),c,...mid.toArray(),1,1,1,p);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 function tailored(c,rings){const verts=[],idx=[],N=24;for(let [y,rx,rz] of rings)for(let k=0;k<N;k++){let a=k*2*Math.PI/N;verts.push(rx*Math.cos(a),y,rz*Math.sin(a))}for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){let a=j*N+k,b=j*N+(k+1)%N;idx.push(a,b,a+N,b,b+N,a+N)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.setAttribute("uv",new T.Float32BufferAttribute(rings.flatMap((r,j)=>Array.from({length:N},(_,k)=>[k/N,j/(rings.length-1)]).flat()),2));g.computeVertexNormals();return obj(g,c,0,0,0)}
 const dark=new T.Color(coat).multiplyScalar(.73), lining='#ede1c8',legs=[];
 tailored(coat,[[.83,.24,.14],[.94,.34,.21],[1.22,.36,.25],[1.52,.34,.22],[1.69,.23,.17],[1.72,.12,.11]]);
 box(dark,0,1.26,.244,.025,.77,.024);for(let n=0;n<11;n++)box("#c6b8a1",0,.92+n*.055,.259,.013,.008,.004);for(let n=0;n<4;n++)ball('#d8cbb3',.023,1.04+n*.15,.258,.019,.019,.011);
 for(let k of [-1,1]){
  limb(coat,[k*.28,1.56,0],[k*.44,1.23,.035],.115,.13);
  limb(coat,[k*.44,1.23,.035],[k*.44,1.01,.12],.095,.11);
  ball(dark,k*.44,1.015,.12,.10,.045,.095);ball(skin,k*.44,.955,.14,.075,.105,.065);
  for(let n=0;n<3;n++)box(dark,k*.33,1.02+n*.022,.095,.07,.008,.035);let pocket=box(dark,k*.19,1.05,.212,.12,.025,.025);pocket.rotation.z=k*.22;
  const leg=new T.Group();leg.position.set(k*.14,.83,0);body.add(leg);legs.push(leg);limb('#394650',[0,0,0],[k*.02,-.67,0],.115,.135,leg);ball('#2c3438',k*.02,-.74,.08,.14,.09,.23,leg);
 }
 ball(skin,0,1.73,0,.115,.16,.11);
 const scarf=ring(accent,0,1.72,0,.147,.05);scarf.rotation.x=Math.PI/2;
 box(accent,.12,1.53,.20,.12,.29,.045);for(let n=0;n<4;n++)box(lining,.12,1.42+n*.065,.12,.014,.048);
 const head=new T.Group();head.position.set(0,2.025,0);body.add(head);
 ball(skin,0,0,0,.231,.285,.216,head);
 for(let k of [-1,1]){
  ball(skin,k*.226,-.025,-.005,.047,.079,.049,head);
  ball('#f6eee0',k*.085,.035,.194,.053,.041,.028,head);
  ball(i%3===0?'#647a69':'#5a422e',k*.085,.034,.218,.029,.031,.013,head);
  ball('#211e1a',k*.085,.034,.228,.014,.019,.008,head);ball('#fff',k*.085-.008,.045,.235,.006,.008,.005,head);
  let brow=ball(hair,k*.084,.103,.207,.058,.013,.012,head);brow.rotation.z=k*.08;
  ball('#d18c77',k*.145,-.057,.178,.038,.023,.013,head);
 }
 ball(skin,0,-.023,.211,.045,.063,.050,head);
 ball('#95534a',0,-.118,.191,.063,.015,.017,head);ball('#e6ad92',0,-.132,.19,.045,.009,.012,head);
 ball(hair,0,.15,-.025,.239,.16,.218,head);
 if(kind==='bob'||kind==='long'||kind==='ponytail'){
  for(let k of [-1,1]){ball(hair,k*.185,-.04,-.055,.084,kind==='long'?.255:.19,.131,head);for(let j=0;j<4;j++)ball(hair,k*(.065+j*.047),.16-j*.009,.13,.057,.086,.055,head)}
  if(kind==='ponytail')ball(hair,0,-.17,-.21,.11,.21,.10,head);
 }else if(kind==='curls'){for(let j=0;j<10;j++){let a=j*2.399;ball(hair,Math.cos(a)*.16,.19+Math.sin(j)*.04,Math.sin(a)*.14,.082,.08,.075,head)}}
 else if(kind==='cap'||kind==='beanie'){
  ball(coat,0,.20,-.025,.248,.17,.23,head);
  let band=ring(dark,0,.115,0,.227,.031,head);band.rotation.x=Math.PI/2;band.scale.y=.94;
  if(kind==='cap')ball(dark,0,.10,.22,.21,.025,.15,head);else ball(accent,0,.368,-.02,.067,.067,.067,head);
 }else for(let j=0;j<5;j++)ball(hair,(j-2)*.063,.19,.12,.067,.07,.07,head);
 if(kind==='glasses'){for(let k of [-1,1]){let m=ring('#3a302a',k*.085,.035,.239,.063,.008,head);m.scale.y=.82;}box('#3a302a',0,.045,.239,.055,.012,.014,head)}
 // Separate sole, heel, lacing and cuff seams give each outfit a tactile finish.
 for(let k=0;k<legs.length;k++){let leg=legs[k];ball('#171f24',0,-.791,.08,.14,.026,.228,leg);for(let n=0;n<3;n++)box('#b0a49a',0,-.699,.065+n*.045,.085,.009,.022,leg)}
 if(kind==='beanie'){for(let n=0;n<20;n++){let a=n*Math.PI/10;let b=ball(dark,Math.sin(a)*.222,.12,Math.cos(a)*.215,.012,.046,.015,head);b.rotation.z=-Math.sin(a)*.13}}
 if(i%3===1){const badge=box('#d2b988',-.20,1.43,.22,.07,.055,.018);badge.rotation.z=.12;}
 root.userData.animate=(time,walking,leaving)=>{body.position.y=walking?.019*Math.sin(time*12):.009*Math.sin(time*2.5);head.rotation.z=.022*Math.sin(time*1.3+i);head.rotation.y=.035*Math.sin(time*.95+i);for(let j=0;j<legs.length;j++)legs[j].rotation.x=walking?Math.sin(time*10+j*Math.PI)*.20:0;root.rotation.y+=( (leaving?Math.PI/2:0)-root.rotation.y)*.12;};
 root.scale.setScalar(.96+(i%4)*.025);
 return root;
}
export function disposeCheckoutObject(root,{textures=false}={}){
 const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(let m of (Array.isArray(o.material)?o.material:[o.material]))if(m){ms.add(m);if(textures)for(let val of Object.values(m))if(val?.isTexture)ts.add(val)}});
 gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());if(textures)for(const t of Object.values(root.userData.checkoutMaps||{}))ts.add(t);ts.forEach(t=>t.dispose());
}
export function addCheckoutRoomDetails(T,scene,store){
 const ica=store==='ica';const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.scale(2,2);
 let seed=8123;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 ctx.fillStyle=ica?'#c5cacc':'#b99b75';ctx.fillRect(0,0,256,256);
 for(let i=0;i<4400;i++){const x=rand()*256,y=rand()*256;ctx.fillStyle=ica?'#ffffff19':'#6c4a2d18';ctx.fillRect(x,y,ica?1+rand()*2:12+rand()*38,1+rand()*2)}
 ctx.strokeStyle=ica?'#9ca9aa':'#94734e';ctx.lineWidth=2;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,i*64);ctx.lineTo(256,i*64);ctx.stroke();if(ica){ctx.beginPath();ctx.moveTo(i*64,0);ctx.lineTo(i*64,256);ctx.stroke()}}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(5,5);tx.anisotropy=4;
 const floor=new T.Mesh(new T.PlaneGeometry(18,19),new T.MeshStandardMaterial({map:tx,roughness:.65}));floor.material.bumpMap=detailMap(T,scene,ica?'stone':'wood');floor.material.bumpScale=.035;floor.rotation.x=-Math.PI/2;floor.position.set(0,.014,-2);scene.add(floor);
 const mat=(color,roughness=.72)=>new T.MeshStandardMaterial({color,roughness});
 const trim=mat(ica?'#a9202c':'#3b5c49'),cream=mat(ica?'#f2eee5':'#e9d8b7'),steel=mat('#a0a9aa',.28),black=mat('#26363b');
 function box(m,x,y,z,w,h,d){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o}
 // Architectural trim, underside of counter and durable edge banding.
 box(trim,0,3.83,-7.68,16.9,.13,.16);box(cream,0,3.98,-7.70,16.9,.08,.12);
 for(let k of [-1,1]){box(trim,k*8.81,1.9,-4,.12,3.8,11.8);box(cream,k*8.72,3.2,-4,.13,.09,11.8)}
 box(black,0,.13,2.15,7.56,.21,.062);
 box(steel,0,1.13,2.205,7.7,.045,.045);
 for(let x of [-3.6,-.87,.67,3.6])box(trim,x,.66,2.19,.065,.75,.05);
 // Lit seasonal garland above the rear departments; stays behind the products.
 const green=mat('#284d3b'),gold=new T.MeshBasicMaterial({color:'#ffdc95'}),red=mat('#b6333f');
 const ge=new T.SphereGeometry(.11,8,6);
 for(let j=0;j<53;j++){let x=-7.8+j*.30,y=3.63-.15*Math.abs(Math.sin(j*.24));let b=new T.Mesh(ge,green);b.position.set(x,y,-6.62);b.scale.set(1.7,.59,.63);scene.add(b);if(j%3===0){let a=new T.Mesh(ge,j%2?gold:red);a.position.set(x,y-.05,-6.51);a.scale.setScalar(.52);scene.add(a)}}
 // Soft ambient pool, with luminous fixtures instead of costly live shadows.
 let lamp=new T.DirectionalLight('#ffe3b6',.72);lamp.position.set(3,5,0);scene.add(lamp);
 let fill=new T.DirectionalLight('#d8eaff',.38);fill.position.set(-5,3,-4);scene.add(fill);addFixtures(T,scene,ica);
}
export function frameCheckoutCamera(camera,w,h){
 const aspect=w/Math.max(1,h),extra=Math.max(0,1.38/aspect-1);
 camera.position.set(0,3.35+Math.min(3.2,extra*.95),5.9+Math.min(9,extra*2.9));
 camera.lookAt(0,1.35,-.65);camera.aspect=aspect;camera.fov=aspect<.9?Math.min(78,48+(1-aspect)*55):48;camera.updateProjectionMatrix();
}

// Reusable original material maps, no additional network requests.
function detailMap(T,scene,kind){
 const maps=scene.userData.checkoutMaps||(scene.userData.checkoutMaps={});if(maps[kind])return maps[kind];
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let n=57;const rnd=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 g.fillStyle=kind==='knit'?'#dcdcdc':'#a6a6a6';g.fillRect(0,0,256,256);
 if(kind==='knit'){for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=6){g.strokeStyle=(x+y)%3?'#bcbcbc':'#efefef';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+5);g.lineTo(x+6,y);g.stroke()}}
 else for(let j=0;j<3200;j++){let v=Math.floor(110+rnd()*90);g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(rnd()*256,rnd()*256,kind==='wood'?5+rnd()*50:1+rnd()*2,1+rnd()*2)}
 const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(kind==='knit'?1:4,kind==='knit'?1:4);return maps[kind]=tx;
}
function addFixtures(T,scene,ica){
 const group=new T.Group();scene.add(group);
 const M=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const steel=M('#bfc8c8',.29,.55),black=M('#28363b',.5),rubber=M('#111e23',.95),wood=M('#a78155',.67,0,{bumpMap:detailMap(T,scene,'wood'),bumpScale:.025}),cream=M('#efe5cc'),red=M(ica?'#c32939':'#395e48'),glass=M('#71999b',.2,.25);
 const box=(m,x,y,z,w,h,d)=>{let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);group.add(o);return o};
 const cyl=(m,x,y,z,r,h)=>{let o=new T.Mesh(new T.CylinderGeometry(r,r,h,12),m);o.position.set(x,y,z);group.add(o);return o};
 // Recessed scanner bezel, brushed metal conveyor edges and counter fasteners.
 for(let k of [-1,1]){box(steel,k*.397,1.313,1.25,.04,.034,.89);box(steel,0,1.313,1.25+k*.427,.80,.034,.04);box(steel,-2.2,1.245,1.25+k*.79,2.88,.045,.035)}
 for(let x of [-3.65,-.77,.67,3.65]){box(steel,x,1.15,2.215,.09,.08,.025);for(let y of [.22,.92]){let bolt=cyl(steel,x,y,2.224,.022,.015);bolt.rotation.x=Math.PI/2}}
 // Shelf-edge pricing printed as a single texture / mesh per aisle shelf.
 let c=document.createElement('canvas');c.width=1024;c.height=64;let g=c.getContext('2d');g.fillStyle=ica?'#ac2833':'#41634c';g.fillRect(0,0,1024,64);for(let i=0;i<9;i++){let x=i*113+8;g.fillStyle='#fff9e6';g.fillRect(x,6,78,52);g.fillStyle='#283638';g.font='bold 22px Arial';g.fillText((ica?12+i*7:79+i*25)+':-',x+7,32);for(let k=0;k<12;k++){g.fillRect(x+6+k*2,39,1+(k%2),11)}}let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let prices=new T.MeshBasicMaterial({map:tex});
 for(let a of (ica?[-5.8,0,5.8]:[-5.7,0,5.7]))for(let h of [.3,1,1.7,2.4]){let o=new T.Mesh(new T.PlaneGeometry(4.65,.085),prices);o.position.set(a,h+.025,-6.61);group.add(o)}
 // End-cap props sit off the interactive belt and outside the customer's walking lane.
 if(ica){
 for(let k=0;k<3;k++){let y=.21+k*.12,x=-4.85,z=-.35;box(red,x,y,z,.72,.10,.53);for(let a of [-1,1]){box(red,x+a*.37,y+.105,z,.055,.19,.53);box(red,x,y+.10,z+a*.28,.72,.18,.045)}for(let i=0;i<5;i++)box(cream,x-.29+i*.145,y+.11,z+.306,.025,.09,.012)}
 let handle=new T.Mesh(new T.TorusGeometry(.34,.026,8,24,Math.PI),black);handle.position.set(-4.85,.64,-.35);group.add(handle);
 // Produce counter: shallow slatted crates with individual fruit models.
 for(let j=0;j<2;j++){let x=4.8+j*.8,z=-3.6;box(wood,x,.56,z,.78,1.1,.62);box(cream,x,1.14,z,.79,.06,.64);for(let k of [-1,1]){box(wood,x+k*.37,1.23,z,.04,.19,.64);box(wood,x,1.23,z+k*.30,.77,.19,.04)}for(let k=0;k<12;k++){let fruit=new T.Mesh(new T.SphereGeometry(.10,12,8),M(j?'#a1a64d':'#c84933',.5));fruit.position.set(x-.26+(k%4)*.17,1.25,-3.78+Math.floor(k/4)*.17);group.add(fruit)}}
 }else{
 // Timber sample stand, paint colour fan and rolled wallpaper at an end cap.
 box(wood,-4.9,.65,-1.7,.74,1.3,.60);box(cream,-4.9,1.34,-1.7,.82,.08,.68);
 for(let j=0;j<7;j++){let sw=box(M(['#d5bb92','#9caf9b','#708893','#a4524d','#e3d6c1','#c78d60','#60705d'][j]),-4.9+(j-3)*.07,1.44,-1.7,.11,.015,.42);sw.rotation.y=(j-3)*.16}
 for(let i=0;i<3;i++){let roll=cyl(cream,4.9+i*.22,.72,-3.0,.10,1.43);roll.rotation.z=(i-1)*.09;let core=cyl(wood,4.9+i*.22,1.44,-3,.065,.016);core.rotation.z=(i-1)*.09}
 // A small gift display, ribbon loops and wrapping paper.
 for(let i=0;i<3;i++){let x=4.6+i*.35,y=.30+i*.12,z=-.9;box(i%2?red:cream,x,y,z,.31,.29,.30);box(steel,x,y+.147,z,.035,.01,.30);box(steel,x,y+.147,z,.31,.01,.035);for(let k of [-1,1]){let r=new T.Mesh(new T.TorusGeometry(.067,.011,7,16),steel);r.position.set(x+k*.045,y+.19,z);r.scale.y=.5;r.rotation.z=k*.4;group.add(r)}}
 }
}
