import {buildCheckoutCustomer,disposeCheckoutObject} from './checkout-polish-v2.js';
// Original transparent artwork. Tight per-character atlas regions, all feet aligned.
const rects=[[90,2,204,498],[381,2,208,498],[677,15,188,485],[953,3,199,497],[1245,1,204,500],[88,518,205,500],[380,516,213,502],[667,517,204,502],[948,511,213,508],[1253,512,196,506]];
const orderICA=[0,1,2,3,4,5,6,7,8,9],orderEkmans=[7,5,8,2,3,9,0,6,1,4];
const W=1536,H=1024,atlasURL=new URL('./assets/checkout-customers-v1.webp',import.meta.url).href;
let atlas=null,ready=false,failed=false,subscribers=new Set();
function preload(){
 if(atlas||failed||typeof Image==='undefined')return;
 atlas=new Image();atlas.onload=()=>{ready=true;for(let cb of subscribers)cb();subscribers.clear()};atlas.onerror=()=>{failed=true;subscribers.clear()};atlas.src=atlasURL;
}
preload();
function sceneMap(T,scene){const maps=scene.userData.checkoutMaps||(scene.userData.checkoutMaps={});if(maps.illustratedCustomers)return maps.illustratedCustomers;const tex=new T.Texture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=4;maps.illustratedCustomers=tex;return tex}
function shadow(T,scene){
 let maps=scene.userData.checkoutMaps||(scene.userData.checkoutMaps={});if(!maps.customerShadow){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const grad=g.createRadialGradient(32,32,1,32,32,30);grad.addColorStop(0,'#1c252c80');grad.addColorStop(1,'#1c252c00');g.fillStyle=grad;g.fillRect(0,0,64,64);maps.customerShadow=new T.CanvasTexture(c)}
 const o=new T.Mesh(new T.PlaneGeometry(1.05,.60),new T.MeshBasicMaterial({map:maps.customerShadow,transparent:true,opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));o.rotation.x=-Math.PI/2;o.position.y=.024;return o
}
export function buildIllustratedCustomer(T,scene,i,store){
 preload();const index=(store==='ekmans'?orderEkmans:orderICA)[i%10],rect=rects[index];
 // A real depth-tested plane ensures the counter and products occlude the illustration correctly.
 // The fallback remains available on devices where image decoding fails.
 const root=new T.Group();root.name='illustrated-checkout-customer';root.position.set(0,0,-4);scene.add(root);
 let fallback=null,mesh=null,base=null,disposed=false;const groundShadow=shadow(T,scene);root.add(groundShadow);
 function mount(){if(disposed||mesh||!ready||!root.parent)return;
  if(fallback){root.remove(fallback);disposeCheckoutObject(fallback);fallback=null}
  const [x,y,w,h]=rect,ht=[2.42,2.52,2.43,2.49,2.50,2.36,2.45,2.48,2.52,2.40][index],wd=ht*w/h;
  const geo=new T.PlaneGeometry(wd,ht,12,24),uv=geo.attributes.uv;
  for(let n=0;n<uv.count;n++)uv.setXY(n,(x+.5+uv.getX(n)*(w-1))/W,1-(y+.5+(1-uv.getY(n))*(h-1))/H);
  mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:sceneMap(T,scene),transparent:true,alphaTest:.035,depthWrite:true,toneMapped:false,side:T.DoubleSide}));
  mesh.position.y=ht/2;root.add(mesh);base=Float32Array.from(geo.attributes.position.array);root.userData.height=ht;
 }
 if(ready)mount();else{
  fallback=buildCheckoutCustomer(T,scene,i,store);root.add(fallback);fallback.position.set(0,0,0);subscribers.add(mount);
 }
 root.userData.animate=(time,walking,leaving)=>{
  if(fallback){fallback.userData.animate?.(time,walking,leaving);return}
  if(!mesh||!base)return;
  const pos=mesh.geometry.attributes.position,ht=root.userData.height,step=time*11,breath=Math.sin(time*2.15+i);
  for(let n=0;n<pos.count;n++){let x=base[n*3],y=base[n*3+1],z=base[n*3+2],level=(y+ht/2)/ht;
   let legs=Math.max(0,1-level/.36),torso=Math.max(0,Math.sin(level*Math.PI));
   const phase=step+(x<0?Math.PI:0);
   if(walking){x+=Math.sin(phase)*legs*.05;y+=Math.max(0,Math.sin(phase))*legs*.055+Math.sin(step*2)*.012*level;}else{y+=breath*.009*torso;x*=1+breath*.009*torso}
   pos.setXYZ(n,x,y,z)
  }pos.needsUpdate=true;
  mesh.rotation.y+=( (leaving?-.22:0)-mesh.rotation.y)*.15;
  mesh.rotation.z=walking?.019*Math.sin(step):.006*breath;groundShadow.scale.setScalar(walking?1+.045*Math.sin(step*2):1);
 };
 // Prevent late load callbacks from mounting into a removed customer's root.
 root.userData.cancelIllustrated=()=>{disposed=true;subscribers.delete(mount)};
 return root;
}
// Scale about the feet, limiting the portrait when the head would intersect the HUD.
export function fitCheckoutCustomer(T,person,camera,w,h,top){
 if(!person)return;
 const desired=1.22,ht=person.userData.height||2.45;
 camera.updateMatrixWorld(true);
 let margin=top?.getBoundingClientRect?.().bottom;
 // The actual HUD height is used on real devices, with a safe fallback for initial layout.
 if(!Number.isFinite(margin)||margin<0||margin>h*.55)margin=Math.min(120,h*.23);
 const headY=scale=>{const p=new T.Vector3(person.position.x,person.position.y+ht*scale,person.position.z).project(camera);return (1-p.y)*h*.5};
 let lo=.65,hi=desired;
 if(headY(hi)<margin+12){for(let i=0;i<9;i++){let mid=(lo+hi)/2;if(headY(mid)>=margin+12)lo=mid;else hi=mid}hi=lo}
 person.scale.setScalar(hi);
}
