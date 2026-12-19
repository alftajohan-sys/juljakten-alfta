// Open gusseted kraft-paper shopping bag; the front wall depth-occludes scanned goods.
export function buildCheckoutBag(T,scene,store){
 const bag=new T.Group();bag.name='Open kraft shopping bag';bag.position.set(2.6,1.22,1.15);scene.add(bag);
 const makeTexture=(branding=false)=>{
  const c=document.createElement('canvas');c.width=512;c.height=640;const g=c.getContext('2d');
  let shade=g.createLinearGradient(0,0,512,640);shade.addColorStop(0,'#e1bd85');shade.addColorStop(.4,'#cfa36d');shade.addColorStop(1,'#b98d58');g.fillStyle=shade;g.fillRect(0,0,512,640);
  let seed=314;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<14000;i++){g.fillStyle=r()<.5?'#69462b20':'#fff4d52c';g.fillRect(r()*512,r()*640,.5+r()*2,1+r()*3)}
  for(let x of [18,43,469,492]){const k=g.createLinearGradient(x-12,0,x+12,0);k.addColorStop(0,'#633b1900');k.addColorStop(.5,'#633b1935');k.addColorStop(1,'#fff2c62b');g.fillStyle=k;g.fillRect(x-12,0,24,640)}
  g.fillStyle='#77522b22';g.fillRect(0,573,512,3);g.fillStyle='#ffedb640';g.fillRect(0,577,512,2);g.fillRect(0,10,512,4);
  if(branding){
   const ica=store==='ica';g.textAlign='center';g.fillStyle=ica?'#b91d32':'#a32132';
   g.font=ica?'900 130px Arial':'900 87px Arial';g.fillText(ica?'ICA':'EKMANS',256,306);
   if(!ica){g.font='800 32px Arial';g.fillText('HEM & FÄRG',256,341)}
   g.font='800 43px Arial';g.fillText('God jul!',256,397);g.font='600 25px Arial';g.fillText('önskar',256,432);g.font='700 25px Arial';g.fillText(ica?'ICA Alftahallen':'Ekmans Hem & Färg',256,465);
   // Simple paper-printed festive sprig; not a separate floating decal.
   g.strokeStyle='#526e46';g.lineWidth=4;g.beginPath();g.moveTo(204,166);g.quadraticCurveTo(256,209,309,151);g.stroke();
   for(let j=0;j<7;j++){const x=207+j*16,y=175-0.8*(j-2)**2;g.fillStyle='#476849';g.beginPath();g.ellipse(x,y-8,6,16,-.6+j*.19,0,Math.PI*2);g.fill();g.fillStyle='#b42232';if(j%2===0){g.beginPath();g.arc(x+5,y+5,5,0,Math.PI*2);g.fill()}}
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
 };
 const paper=new T.MeshStandardMaterial({map:makeTexture(),roughness:.96,side:T.DoubleSide}),front=new T.MeshStandardMaterial({map:makeTexture(true),roughness:.96,side:T.DoubleSide}),inside=new T.MeshStandardMaterial({color:0x9d764d,roughness:1,side:T.DoubleSide}),rim=new T.MeshStandardMaterial({color:0xe4c090,roughness:.93}),rope=new T.MeshStandardMaterial({color:0xb18450,roughness:.95});
 const create=(verts,uv,indices,mat)=>{let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));geo.setIndex(indices);geo.computeVertexNormals();let m=new T.Mesh(geo,mat);bag.add(m);return m};
 // Slightly irregular opening, inward-folded sides, solid base.
 const bottom=[[-.36,.025,-.235],[.36,.025,-.235],[.36,.025,.235],[-.36,.025,.235]],top=[[-.40,.80,-.265],[.39,.81,-.26],[.40,.79,.263],[-.39,.81,.266]];
 for(let j=0;j<4;j++){let k=(j+1)%4,a=bottom[j],b=bottom[k],c=top[k],d=top[j];let center=[(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4,(a[2]+b[2]+c[2]+d[2])/4];if(j%2)center[0]*=.81;else center[2]*=1.025;
  create([a,b,c,d,center],(j===2?[[1,0],[0,0],[0,1],[1,1],[.5,.5]]:[[0,0],[1,0],[1,1],[0,1],[.5,.5]]),[0,1,4,1,2,4,2,3,4,3,0,4],j===2?front:paper);
  // Inner lining slightly inset, visible from above.
  const inset=v=>[v[0]*.97,v[1],v[2]*.94];create([inset(a),inset(b),inset(c),inset(d),inset(center)],[[0,0],[1,0],[1,1],[0,1],[.5,.5]],[0,1,4,1,2,4,2,3,4,3,0,4],inside);
  const pts=[new T.Vector3(...d),new T.Vector3(...c)];bag.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(...pts),1,.010,6,false),rim));
 }
 create(bottom,[[0,0],[1,0],[1,1],[0,1]],[0,1,2,0,2,3],inside);
 for(let z of [-.25,.25]){const curve=new T.CatmullRomCurve3([[-.245,.72,z],[-.22,.91,z],[-.12,1.03,z],[0,1.06,z],[.12,1.03,z],[.22,.91,z],[.245,.72,z]].map(v=>new T.Vector3(...v)));bag.add(new T.Mesh(new T.TubeGeometry(curve,24,.024,8,false),rope));
  for(let x of [-.245,.245]){let patch=new T.Mesh(new T.BoxGeometry(.074,.10,.011),paper);patch.position.set(x,.753,z*.97);bag.add(patch)}
 }
 return bag;
}
export function packCheckoutProduct(p,u){
 // First arc above the open mouth, then descend behind the actual front panel.
 const ease=t=>t*t*(3-2*t);
 if(u<.62){let v=u/.62,e=ease(v);p.position.set(2.6*e,1.43+.94*e+.44*Math.sin(Math.PI*v),1.25-.10*e);p.scale.setScalar(.9-.23*e);p.rotation.z=.24*Math.sin(v*Math.PI)}
 else{let v=ease((u-.62)/.38);p.position.set(2.6,2.37-.86*v,1.15);p.scale.setScalar(.67-.17*v);p.rotation.z=.12*v}
}
