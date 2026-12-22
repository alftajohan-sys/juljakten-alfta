/* Juljakten i Alfta — v3.91 Input Comfort Helpers (CW & CCW forced-landscape aware + pointer-isolated). */
import {gamePoint} from './mobile-orientation-v2.js';
export const isTouch=e=>e?.pointerType==='touch'||e?.pointerType==='pen';
export function stickValue(dx,dy,radius=30,dead=3){
 const d=Math.hypot(dx,dy);if(d<=dead)return{x:0,y:0};
 const m=Math.min(1,(d-dead)/(radius-dead)),v=m**.82;
 return{x:dx/d*v,y:dy/d*v};
}
// First contact is neutral; the origin follows overshoot to permit immediate reversal.
// One independent pointer per stick; stops propagation so stick touches never trigger canvas taps.
export function floatingStick({zone,knob,root=null,radius=30,dead=3,value,enabled=()=>true,onEnd=()=>{}}){
 let id=null,ox=0,oy=0,last={x:0,y:0};
 function xy(e){const p=gamePoint(root,zone,e.clientX,e.clientY);return{x:p.x*zone.clientWidth,y:p.y*zone.clientHeight}}
 function paint(dx,dy){if(knob)knob.style.transform='translate('+dx+'px,'+dy+'px)';zone.classList.toggle('jul-stick-active',id!==null)}
 function release(e){if(e&&id!==e.pointerId)return;const was=id!==null;id=null;last={x:0,y:0};paint(0,0);value(0,0);if(was)onEnd()}
 function down(e){e.stopPropagation();if(id!==null||!enabled()||e.button>0)return;const p=xy(e);id=e.pointerId;ox=p.x;oy=p.y;try{zone.setPointerCapture(id)}catch{};paint(0,0);value(0,0);e.preventDefault()}
 function move(e){if(id!==e.pointerId)return;e.stopPropagation();if(!enabled()){release(e);return}const p=xy(e),dx=p.x-ox,dy=p.y-oy,d=Math.hypot(dx,dy);if(d>radius){ox=p.x-dx/d*radius;oy=p.y-dy/d*radius}const x=p.x-ox,y=p.y-oy;last=stickValue(x,y,radius,dead);paint(x,y);value(last.x,last.y);e.preventDefault()}
 function up(e){if(id===e.pointerId)e.stopPropagation();release(e)}
 zone.onpointerdown=down;zone.onpointermove=move;zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=up;
 return {release,get id(){return id},get value(){return last}};
}
export function instantPress(button,action){
 button.onpointerdown=e=>{e.stopPropagation();if(e.button>0||button.disabled)return;e.preventDefault();button.classList.add('jul-pressed');try{button.setPointerCapture(e.pointerId)}catch{};action(e)};
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>button.classList.remove('jul-pressed');
 button.onclick=e=>{if(!e||e.detail===0)action(e)};
}
