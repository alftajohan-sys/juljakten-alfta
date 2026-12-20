import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas');
import {html,load,active,root} from './release.mjs';
const {createWayfinder,ENTRANCE_RADII}=await load('wayfinding-');
const questMod=await load('quest-v');
const {MISSION_LIST,createGuideState}=questMod;
assert.equal(typeof createGuideState,'function','active quest module must export createGuideState');
function chunk(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Collision source anchor changed: '+start+' / '+end);return html.slice(a,b)}
const dims=html.match(/W=(\d+),H=(\d+),WEST=(\d+),NORTH=(\d+),SECRET_NORTH=(\d+)/);const [W,H,WEST,NORTH,SECRET_NORTH]=dims.slice(1).map(Number);
const riverHit=createCanvas(1,1).getContext('2d');
const code=chunk('const river=new Path2D();','t.save();t.lineJoin=')+chunk('function waterBlocked(','// Bus turning loop')+chunk('const buildings=','const p={')+chunk('function schoolContains(','function rect(');
const {blocked,majorBlocked}=new Function('W','H','WEST','NORTH','SECRET_NORTH','Path2D','riverHit','let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}'+code+';return {blocked,majorBlocked}')(W,H,WEST,NORTH,SECRET_NORTH,Path2D,riverHit);

// 1. Napoli: single main-road entrance, quest location, trigger and radii agree; old parking-side door removed.
const nap=MISSION_LIST.find(m=>m.id==='napoli');
assert.deepEqual(nap.locations,[[3103,728]],'Napoli must have exactly one main-road entrance');
assert(html.includes('Math.hypot(p.x-3103,p.y-728)<45'),'nearNapoli trigger must match quest location');
assert(!html.includes('3182')||!/nearNapoli[^}]*3182/.test(html),'old parking-side Napoli trigger must be gone');
assert.equal(ENTRANCE_RADII.napoli.length,1);
assert(!blocked(3103,728),'Napoli entrance point blocked');
for(let dz=0;dz<=40;dz+=4)assert(!blocked(3103,728-dz),'Napoli approach blocked at z='+(728-dz));
assert(blocked(3103,775),'Napoli building body must remain solid');
console.log('PASS Napoli main-road entrance, trigger, quest location and approach clearance');

// 2. Arrival at every destination following the compass guide across major terrain only (buildings are ignored by design).
assert.equal(typeof majorBlocked,'function','build must define majorBlocked terrain');
const planner=createWayfinder({blocked:majorBlocked,minX:12-WEST,maxX:W-12,minZ:12-SECRET_NORTH,maxZ:H-12,clock:()=>0});
const start={x:680,z:590};
for(const m of MISSION_LIST){
 planner.clear();let pos={...start},t=0,arrived=false,jumps=0,prev=null,plans=0,wasPending=false,maxWps=0;
 for(let i=0;i<4000&&!arrived;i++){
  t+=50;const target={id:m.id,x:m.locations[0][0],z:m.locations[0][1],locations:m.locations};
  const aim=planner.update(pos,target,t,0);
  if(planner.pending&&!wasPending)plans++;wasPending=planner.pending;maxWps=Math.max(maxWps,planner.path?.length||0);
  if(aim.wait)continue;
  const dx=aim.x-pos.x,dz=aim.z-pos.z,d=Math.hypot(dx,dz)||1,sp=Math.min(d,465*.05);
  const ang=Math.atan2(dx,dz);if(prev!==null&&Math.abs(Math.atan2(Math.sin(ang-prev),Math.cos(ang-prev)))>Math.PI*.75)jumps++;prev=ang;
  const nx=pos.x+dx/d*sp,nz=pos.z+dz/d*sp;
  if(!majorBlocked(nx,pos.z))pos.x=nx;if(!majorBlocked(pos.x,nz))pos.z=nz;
  m.locations.forEach(([x,z],k)=>{if(Math.hypot(pos.x-x,pos.z-z)<(ENTRANCE_RADII[m.id][k]||40))arrived=true});
 }
 assert(arrived,'Guided walk did not reach '+m.id);
 assert(jumps<=3,'Arrow direction reverses too often for '+m.id+': '+jumps);
 assert(plans<=4,'Too many route recalculations for '+m.id+': '+plans);
 assert(maxWps<=16,'Too many waypoints for '+m.id+': '+maxWps);
}
const hem=MISSION_LIST.find(m=>m.id==='hem');planner.clear();planner.update(start,{id:'hem',x:hem.locations[0][0],z:hem.locations[0][1],locations:hem.locations},0,0);
for(let i=0;i<400&&planner.pending;i++)planner.update(start,{id:'hem',x:hem.locations[0][0],z:hem.locations[0][1],locations:hem.locations},i*20,0);
assert(planner.path.length>=2,'Hemköp (across the river) must route via intermediate waypoints');
console.log('PASS compass guidance reaches all 16 destinations across river/railway/snow walls with stable heading and few recalculations');

// 3. Guide state: hide on arrival, restore after leaving, reset, smooth heading.
const g=createGuideState({holdMs:280});
const pose={angle:1};
let s=g.update(pose,false,1000);assert(s.visible&&!s.arrived,'arrow visible while travelling');
s=g.update(pose,true,1020);assert(!s.visible&&s.arrived,'arrow hides when entrance interaction available');
s=g.update(pose,false,1100);assert(!s.visible,'arrow stays hidden through brief boundary flicker');
s=g.update(pose,true,1150);assert(!s.visible);
s=g.update(pose,false,1200);s=g.update(pose,false,1600);assert(s.visible&&!s.arrived,'arrow restored after leaving interaction zone');
const before=g.update({angle:1},false,1700).heading;const after=g.update({angle:-2.5},false,1716).heading;
assert(Math.abs(after-before)<1.2,'heading change must be smoothed, not snapped');
g.reset();s=g.update({angle:2},false,2000);assert.equal(s.heading,2,'reset snaps heading to new route');
console.log('PASS arrow hides on entrance availability, restores after leaving, smooths and resets');

// 4. Entering a mission clears its waypoint; v6 wiring present.
const questSrc=fs.readFileSync(root+'/'+active('quest-v'),'utf8');
assert(/introResolve=null;activeMission=id;inGame=true;if\(waypoint===id\)\{waypoint=null/.test(questSrc),'starting a mission must clear its navigation');
assert(html.includes('quest.heading'),'build must pass smoothed heading to guidePose');
assert(html.includes("registerOccluder('napoli-north'"),'Napoli must use the localized building fade');
assert(html.includes('o.userData.keep=1'),'Napoli door and steps must be excluded from the fade');
console.log('PASS entering mission clears navigation; build wired to smoothed guide');
