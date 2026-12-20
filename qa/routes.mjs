import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas');
import {html,load} from './release.mjs';
const {createWayfinder}=await load('wayfinding-');
const {MISSION_LIST}=await load('quest-v');
function chunk(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Collision source anchor changed: '+start+' / '+end);return html.slice(a,b)}
const dims=html.match(/W=(\d+),H=(\d+),WEST=(\d+),NORTH=(\d+),SECRET_NORTH=(\d+)/);
assert(dims,'World bounds anchor changed; inspect test adapter');const [W,H,WEST,NORTH,SECRET_NORTH]=dims.slice(1).map(Number);
const riverHit=createCanvas(1,1).getContext('2d');
const code=chunk('const river=new Path2D();','t.save();t.lineJoin=')+chunk('function waterBlocked(','// Bus turning loop')+
 chunk('const buildings=','const p={')+chunk('function schoolContains(','function rect(');
const {blocked}=new Function('W','H','WEST','NORTH','SECRET_NORTH','Path2D','riverHit','let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}'+code+';return {blocked}')(W,H,WEST,NORTH,SECRET_NORTH,Path2D,riverHit);
const start={x:680,z:590};assert(!blocked(start.x,start.z),'Spawn blocked');
const planner=createWayfinder({blocked,minX:12-WEST,maxX:W-12,minZ:12-SECRET_NORTH,maxZ:H-12,clock:()=>0});
let time=0;
for(const m of MISSION_LIST){planner.clear();const [x,z]=m.locations[0];for(let i=0;i<1200;i++){planner.update(start,{id:m.id,x,z,locations:m.locations},time+=20,0);if(!planner.pending)break};assert(planner.path,'No route to '+m.id);console.log('PASS route',m.id)}
const points=[[1990,-1880],[2010,-2030],[2160,-2230],[2340,-2470],[2525,-2700],[2690,-2840]];
const hasDanWall=html.includes('danWallCheck');
if(hasDanWall){
 assert(blocked(2495,-2470),'Dan snow wall must block NE passage before rescue');
 const {blocked:blockedOpen}=new Function('W','H','WEST','NORTH','SECRET_NORTH','Path2D','riverHit','let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}'+code+';danRescuedState=true;return {blocked}')(W,H,WEST,NORTH,SECRET_NORTH,Path2D,riverHit);
 for(let i=1;i<points.length;i++){let [x,z]=points[i-1],[a,b]=points[i];for(let j=0;j<=100;j++){let t=j/100;assert(!blockedOpen(x+(a-x)*t,z+(b-z)*t),'Secret passage blocked after rescue')}}
}else{
 for(let i=1;i<points.length;i++){let [x,z]=points[i-1],[a,b]=points[i];for(let j=0;j<=100;j++){let t=j/100;assert(!blocked(x+(a-x)*t,z+(b-z)*t),'Secret passage blocked')}}
}
assert(blocked(2700,-3030)&&blocked(3100,-2850)&&blocked(300,-2450),'Snow boundary leak');
assert(!blocked(1190,867)&&!blocked(1190,890)&&blocked(1190,830)&&blocked(1369,820),'Grillhuset collision wrong');
for(let z=920;z>=859;z-=2)assert(!blocked(1190,z),'Blocked kiosk approach');
assert.deepEqual(MISSION_LIST.find(x=>x.id==='grill').locations,[[1190,867]]);
console.log('PASS northeast passage, closed perimeter and new Grillhuset entrance. Mock canvas; live decorative collision still requires testing.');
