import {T} from './three-loader.mjs';
import {active,instrument} from './release.mjs';
import {createRequire} from 'node:module'; const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
import fs from 'node:fs';
import assert from 'node:assert/strict';
class Element{
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.style={setProperty(n,v){this[n]=v}};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.children=[];this.els=new Map();this.clientWidth=1000;this.clientHeight=700;this.listeners={};this.textContent='';this.dataset={};if(tag==='canvas')this.cv=createCanvas(1,1)}
 setAttribute(){}
 getAttribute(){return null}
 removeAttribute(){}
 closest(){return null}
 set width(v){if(this.cv)this.cv.width=v}get width(){return this.cv?.width}
 set height(v){if(this.cv)this.cv.height=v}get height(){return this.cv?.height}
 getContext(...a){const ctx=this.cv.getContext(...a);if(ctx&&!ctx._julWrapped){ctx._julWrapped=true;const orig=ctx.drawImage.bind(ctx);ctx.drawImage=(img,...rest)=>orig(img?.cv||img,...rest)}return ctx}
 querySelector(s){if(!this.els.has(s))this.els.set(s,new Element());return this.els.get(s)}
 querySelectorAll(s){return [this.querySelector(s)]}
 append(...xs){for(let x of xs){this.children.push(x);x.parentElement=this}}
 prepend(...xs){for(let x of xs.reverse()){this.children.unshift(x);x.parentElement=this}}
 appendChild(x){this.append(x);return x}
 get parentNode(){return this.parentElement||body}
 insertBefore(x){this.append(x);return x}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this)}
 addEventListener(k,f){this.listeners[k]=f}removeEventListener(k){delete this.listeners[k]}
 getBoundingClientRect(){return {left:0,top:0,width:globalThis.innerWidth,height:globalThis.innerHeight}}
 setPointerCapture(){}
}
const body=new Element('body'),head=new Element('head'),dom=new Element('canvas');body.append(dom);
globalThis.document={body,head,documentElement:new Element('html'),getElementById:()=>null,createElement:t=>new Element(t),addEventListener(){},removeEventListener(){}};
let clock=0;globalThis.performance={now:()=>clock};globalThis.innerWidth=process.argv[2]==='desktop'?1280:390;globalThis.innerHeight=process.argv[2]==='desktop'?720:844;globalThis.devicePixelRatio=1;
globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};globalThis.localStorage={setItem(){}};
globalThis.Image=class {set src(v){this.width=1536;this.height=1024;this.onload?.()}};let completed=[];globalThis.window={innerWidth:globalThis.innerWidth,innerHeight:globalThis.innerHeight,matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),addEventListener(){},removeEventListener(){},dispatchEvent(e){completed.push(e.detail.id)}};globalThis.CustomEvent=class{constructor(n,v){this.detail=v.detail}};
let renderer={domElement:dom,capabilities:{getMaxAnisotropy:()=>4},initTexture(){},resetState(){},setSize(){},render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true);let npc=s.getObjectByName("illustrated-checkout-customer");if(npc){let mesh=npc.children.find(x=>x.isMesh&&x.material.map?.image?.width===1536);assert(mesh,"illustrated mesh should be active");assert(mesh.material.depthWrite);assert(mesh.geometry.attributes.uv.count>100);}}};
for(const [id,file,fn] of [['ica',active('ica-checkout-'),'startICA'],['ekmans',active('ekmans-checkout-'),'startEkmans']]){
 const mod=await instrument(file,src=>src.replace('return exit}',"return {exit,frame,get products(){return products},get phase(){return phase},get total(){return total},get customer(){return customer},camera,ui,click}}"));
 let game=mod[fn](T,renderer,()=>{});
 let advance=(seconds)=>{for(let i=0;i<Math.ceil(seconds/.05);i++){clock+=50;game.frame(clock)}};
 for(let cust=0;cust<10;cust++){
  advance(1);assert.equal(game.phase,'scan');assert.equal(game.customer,cust);
  // Real pointer raycast at the visible products, not a bypass of the payment workflow.
  while(game.products.length){
   let prev=game.products.length;
   for(let p of [...game.products]){const b=new T.Box3().setFromObject(p),center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());for(let x of [0,-.3,.3,-.45,.45])for(let y of [0,-.3,.3,-.45,.45]){if(game.products.length<prev)break;const pt=center.clone().add(new T.Vector3(x*size.x,y*size.y,0)).project(game.camera);if(Math.abs(pt.x)<=1&&Math.abs(pt.y)<=1)game.click({clientX:(pt.x+1)*innerWidth/2,clientY:(1-pt.y)*innerHeight/2})}if(game.products.length<prev)break}
   assert(game.products.length<prev,'could not click product '+game.products.map(p=>p.userData.name).join(','));advance(.8);
  }
  advance(.9);assert.equal(game.phase,'cardEntry');let pad=game.ui.querySelector('.pad');
  game.ui.querySelector('.cardconfirm').onclick();assert.equal(game.phase,'cardEntry');
  for(let n of String(game.total))pad.children.find(b=>b.textContent===n).onclick();
  game.ui.querySelector('.cardconfirm').onclick();assert.equal(game.phase,'card');advance(2.4);
 }
 assert.equal(game.phase,'done');assert.equal(game.customer,10);assert(completed.includes(id));game.exit();
 console.log('PASS',id,'10 customers, actual raycasts, wrong-payment rejection, correct keypad, completion and exit');
}
globalThis.innerWidth=1000;globalThis.innerHeight=700;
const apMod=await instrument(active('apotek-sort-'),src=>src.replace(/((?:raf=requestAnimationFrame\(draw\)|invalidate\(true\));)\s*\}\s*$/, '$1return {pills,cv,draw,close,get done(){return done},counts};\n}'));
let ap=apMod.startApotek(T,renderer,()=>{});
assert.equal(ap.pills.length,60);assert.deepEqual([0,1,2].map(c=>ap.pills.filter(p=>p.c===c).length),[20,20,20]);ap.draw(clock);
for(let p of [...ap.pills].reverse()){assert(!p.sorted);ap.cv.onpointerdown({clientX:p.x,clientY:p.y,pointerId:1});ap.cv.onpointerup({clientX:[270,500,730][p.c],clientY:240,pointerId:1});assert(p.sorted)}
assert.equal(ap.done,60);assert.deepEqual(ap.counts,[20,20,20]);await new Promise(r=>setTimeout(r,500));assert(completed.includes('apotek'));ap.close();console.log('PASS apotek 60 actual pointer drags, 20 per color and completion');
