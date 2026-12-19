import {T} from './three-loader.mjs';import {active,instrument} from './release.mjs';import {createRequire} from 'node:module';const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');import assert from 'node:assert/strict';import fs from 'node:fs';
class E {
 constructor(t='div'){this.tagName=t.toUpperCase();this.style={cssText:'',setProperty(n,v){this[n]=v}};let s=new Set();this.classList={add(...a){a.forEach(x=>s.add(x))},remove(...a){a.forEach(x=>s.delete(x))},toggle(x,v){v?s.add(x):s.delete(x)},contains:x=>s.has(x)};this.els=new Map;this.children=[];this.listeners={};this.clientWidth=1000;this.clientHeight=700;if(t==='canvas')this.cv=createCanvas(1,1)}
 getContext(...a){return this.cv.getContext(...a)}set width(v){if(this.cv)this.cv.width=v}get width(){return this.cv?.width}set height(v){if(this.cv)this.cv.height=v}get height(){return this.cv?.height}
 get firstElementChild(){return this.querySelector('first')}get nextElementSibling(){return this.querySelector('next')}querySelector(s){if(!this.els.has(s)){let x=new E();x.parentElement=this;this.els.set(s,x)}return this.els.get(s)}querySelectorAll(s){return [this.querySelector(s)]}
 append(...a){for(let x of a){x.parentElement=this;this.children.push(x)}}after(){}remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this)}
 addEventListener(n,f){this.listeners[n]=f}removeEventListener(n){delete this.listeners[n]}setPointerCapture(){}setAttribute(){}getBoundingClientRect(){return{left:0,top:0,right:1000,width:1000,height:700}}
}
globalThis.innerWidth=1000;globalThis.innerHeight=700;globalThis.devicePixelRatio=1;let body=new E('body'),head=new E('head'),dom=new E('canvas');body.append(dom);globalThis.document={body,head,createElement:t=>new E(t),querySelector:s=>body.querySelector(s)};globalThis.window=new E('window');globalThis.localStorage={setItem(){}};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};

let clock=0;globalThis.performance={now:()=>clock};window.dispatchEvent=()=>{};globalThis.CustomEvent=class{constructor(n,d){this.detail=d.detail}};
class Renderer{constructor(){this.shadowMap={};this.domElement=dom}setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld(true);c.updateMatrixWorld(true)}dispose(){}}
const TT={...T,WebGLRenderer:Renderer};
const {startSchool}=await instrument(active('school-run-'),src=>src.replace(/raf=requestAnimationFrame\(draw\);\s*\}$/, 'raf=requestAnimationFrame(draw);return {draw,move,close,scene,player,elf,girl,begin(){phase="run"},end(){phase="ending";ending=0;dist=finish},state(){return {phase,dist,jump,slide,lane,lives,ending}}};}'));
let left=false;const game=startSchool(TT,{},()=>left=true);
function advance(n){for(let i=0;i<n;i++){clock+=50;game.draw(clock)}}
advance(5);assert(game.girl.p.visible);assert(game.girl.arms.length===2);game.begin();game.move('left');game.move('up');advance(5);assert(game.state().lane===-1);assert(game.state().jump>0);advance(20);game.move('down');advance(2);assert(game.state().slide>0);game.end();advance(220);assert.equal(game.state().phase,'win');game.close();assert(left);console.log('PASS school models, intro, lane/jump/slide, complete handover, cleanup');
