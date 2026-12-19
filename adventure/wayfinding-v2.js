/* Collision-aware local navigation on the existing world map (v2).
   Clearance-weighted A* with continuous lookahead smoothing; no new movement constraints. */
const STEP=20;
const DIST=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
class MinHeap{
 constructor(){this.a=[]}
 push(node){const a=this.a;a.push(node);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p].f<=node.f)break;a[i]=a[p];i=p}a[i]=node}
 pop(){const a=this.a;if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){let i=0;while(true){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1].f<a[c].f)c++;if(a[c].f>=last.f)break;a[i]=a[c];i=c}a[i]=last}return top}
 get length(){return this.a.length}
}
export const ENTRANCE_RADII={wash:[48],ica:[65],ekmans:[38],grill:[48],pizza:[48,48],school:[65],apotek:[48],rek:[38],lin:[45],flora:[55],permia:[55,50,50],napoli:[45],sport:[55,45],ok:[65,55,50],gnutt:[65,65],hem:[65,60]};
export function createWayfinder({blocked,minX,maxX,minZ,maxZ,clock=()=>performance.now(),step=STEP}){
 const ox=Math.ceil(minX/step)*step,oz=Math.ceil(minZ/step)*step,cols=Math.floor((maxX-ox)/step)+1,rows=Math.floor((maxZ-oz)/step)+1,N=cols*rows;
 let walkable=new Int8Array(N),clearance=new Uint8Array(N),edges=new Uint8Array(N),edgeKnown=new Uint8Array(N);
 let route=null,job=null,key='',version=-1,aim=null,cursor=0,retryAt=-Infinity,startedAt=-Infinity,lastAttempt=null,nextSampleAt=-Infinity;
 const idx=(c,r)=>r*cols+c;
 const point=n=>({x:ox+(n%cols)*step,z:oz+Math.floor(n/cols)*step});
 function pass(n){if(n<0||n>=N)return false;if(!walkable[n]){const p=point(n);walkable[n]=blocked(p.x,p.z)?-1:1}return walkable[n]===1}
 // Soft penalty near obstacles so routes prefer open roads/sidewalks over hugging walls, fences or the bus shelter.
 function wallPenalty(n){
  if(!clearance[n]){
   const p=point(n),r=14;
   const tight=blocked(p.x+r,p.z)||blocked(p.x-r,p.z)||blocked(p.x,p.z+r)||blocked(p.x,p.z-r);
   clearance[n]=tight?2:1;
  }
  return clearance[n]===2?step*1.1:0;
 }
 function freeLine(a,b,pad=0){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(d<1)return true;
  const n=Math.max(1,Math.ceil(d/4));
  const px=pad?-dz/d*pad:0,pz=pad?dx/d*pad:0;
  for(let i=1;i<=n;i++){
   const t=i/n,x=a.x+dx*t,z=a.z+dz*t;
   if(blocked(x,z))return false;
   if(pad&&i<n&&(blocked(x+px,z+pz)||blocked(x-px,z-pz)))return false;
  }
  return true;
 }
 function canEdge(n,next,dir){
  if(edgeKnown[n]&(1<<dir))return !!(edges[n]&(1<<dir));
  edgeKnown[n]|=1<<dir;if(!pass(next))return false;
  const [dx,dz]=DIRS[dir],col=n%cols,row=(n/cols)|0;
  if(dx&&dz&&(!pass(idx(col+dx,row))||!pass(idx(col,row+dz))))return false;
  const a=point(n),b=point(next);
  if(!freeLine(a,b,0))return false;edges[n]|=1<<dir;return true;
 }
 function nearestStart(pos){
  const c=Math.round((pos.x-ox)/step),r=Math.round((pos.z-oz)/step);let best=-1,dist=Infinity;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const x=c+dx,z=r+dz;if(x<0||x>=cols||z<0||z>=rows)continue;
   const n=idx(x,z),p=point(n),d=DIST(pos,p);if(d>=dist||!pass(n)||!freeLine(pos,p,0))continue;best=n;dist=d;
  }return best;
 }
 function start(pos,target,now,keepAim=false){
  job=null;if(!keepAim){route=null;cursor=0;aim=null}lastAttempt={...pos};startedAt=now;retryAt=now+850;
  const initial=nearestStart(pos);if(initial<0)return;
  const points=(target.locations||[[target.x,target.z]]).map(([x,z],i)=>({x,z,r:Math.max(14,(ENTRANCE_RADII[target.id]?.[i]||40)-5)}));
  const goals=new Set();
  for(const g of points){
   const c=Math.round((g.x-ox)/step),r=Math.round((g.z-oz)/step),pad=Math.ceil(g.r/step)+1;
   for(let dz=-pad;dz<=pad;dz++)for(let dx=-pad;dx<=pad;dx++){
    const x=c+dx,z=r+dz;if(x<0||x>=cols||z<0||z>=rows)continue;const n=idx(x,z),p=point(n);if(DIST(g,p)<g.r&&pass(n))goals.add(n)
   }
  }
  if(!goals.size)return;
  const heuristic=n=>{const p=point(n);let d=Infinity;for(const g of points)d=Math.min(d,Math.max(0,DIST(g,p)-g.r));return d};
  const heap=new MinHeap(),cost=new Float32Array(N),prev=new Int32Array(N),closed=new Uint8Array(N);
  cost.fill(Infinity);prev.fill(-1);cost[initial]=0;heap.push({n:initial,f:heuristic(initial)*1.20});
  job={heap,cost,prev,closed,goals,heuristic,initial};
 }
 function work(ms=6){
  if(!job)return;const stop=clock()+ms;let count=0;
  while(job.heap.length&&count<240){
   if(count&&count%6===0&&clock()>=stop)return;
   count++;const {heap,cost,prev,closed,goals,heuristic}=job,{n}=heap.pop();if(closed[n])continue;closed[n]=1;
   if(goals.has(n)){
    const list=[];for(let k=n;k>=0;k=prev[k])list.push(point(k));route=list.reverse();cursor=0;job=null;return;
   }
   const col=n%cols,row=(n/cols)|0;
   for(let i=0;i<DIRS.length;i++){
    const [dx,dz]=DIRS[i],c=col+dx,r=row+dz;if(c<0||c>=cols||r<0||r>=rows)continue;
    const next=idx(c,r),g=cost[n]+step*(dx&&dz?Math.SQRT2:1)+wallPenalty(next);
    if(closed[next]||g>=cost[next]||!canEdge(n,next,i))continue;
    cost[next]=g;prev[next]=n;heap.push({n:next,f:g+heuristic(next)*1.20})
   }
  }
  if(!job.heap.length)job=null;
 }
 // Advance smoothly along the resolved route polyline using continuous lookahead,
 // preventing discrete 20-unit grid-corner jumps while never cutting through walls.
 function sampleRoute(pos,target){
  if(!route||!route.length)return null;
  let nearest=cursor,nearestD=DIST(pos,route[cursor]);
  const scanEnd=Math.min(route.length-1,cursor+18);
  for(let i=cursor+1;i<=scanEnd;i++){
   const d=DIST(pos,route[i]);
   if(d<nearestD){nearest=i;nearestD=d}
  }
  if(nearest>cursor&&nearestD<step*6&&freeLine(pos,route[nearest],0))cursor=nearest;
  while(cursor<route.length-1&&DIST(pos,route[cursor])<step*1.1)cursor++;
  // If we drifted too far from the route with no clear line, signal replan.
  if(nearestD>step*7&&!freeLine(pos,route[cursor],0))return null;
  const lookahead=95;
  let acc=0,prev=pos,chosen=route[cursor];
  for(let i=cursor;i<route.length;i++){
   const pt=route[i],seg=DIST(prev,pt);
   if(acc+seg>=lookahead&&seg>1){
    const f=(lookahead-acc)/seg;
    const cand={x:prev.x+(pt.x-prev.x)*f,z:prev.z+(pt.z-prev.z)*f};
    if(freeLine(pos,cand,4))return cand;
    break;
   }
   if(freeLine(pos,pt,4)){chosen=pt;acc+=seg;prev=pt}
   else break;
  }
  if(cursor>=route.length-2&&DIST(pos,target)<lookahead&&freeLine(pos,target,2))return {x:target.x,z:target.z};
  return freeLine(pos,chosen,0)?chosen:null;
 }
 function clear(){key='';job=null;route=null;aim=null;cursor=0;lastAttempt=null;startedAt=-Infinity;nextSampleAt=-Infinity}
 function update(pos,target,now,colliderVersion=0){
  if(!target){if(key)clear();return null}
  if(colliderVersion!==version){walkable.fill(0);clearance.fill(0);edges.fill(0);edgeKnown.fill(0);version=colliderVersion;clear()}
  const nextKey=target.id||target.x+','+target.z;
  if(key!==nextKey){clear();key=nextKey;start(pos,target,now,false)}
  if(job)work();
  if(route&&now>=nextSampleAt){
   nextSampleAt=now+80;
   const nextAim=sampleRoute(pos,target);
   if(nextAim)aim=nextAim;
   else if(now>=retryAt&&!job)start(pos,target,now,true);
  }
  if(!route&&!job&&now>=retryAt&&(!lastAttempt||DIST(pos,lastAttempt)>step*3))start(pos,target,now,false);
  if(aim&&DIST(pos,aim)>2)return {x:aim.x,z:aim.z,routed:true,calculating:false};
  if(job&&now-startedAt<350)return {x:pos.x,z:pos.z,routed:false,calculating:true,wait:true};
  return {x:target.x,z:target.z,routed:false,calculating:!!job};
 }
 return {update,clear,get pending(){return !!job},get path(){return route?.map(p=>({...p}))||null}};
}
/* Screen-space placement is derived from the exact world projection of the
   player and next route point. When smoothHeading is supplied, orbit and rotation stay locked. */
export function guidePose(playerX,playerY,targetX,targetY,headHeight,ww,hh,smoothHeading=null){
 const dx=targetX-playerX,dy=targetY-playerY,d=Math.hypot(dx,dy);if(d<.5)return null;
 const rawAngle=Math.atan2(dx,-dy);
 const useAngle=smoothHeading!=null?smoothHeading:rawAngle;
 const nx=Math.sin(useAngle),ny=-Math.cos(useAngle);
 const gap=58+Math.max(0,-ny)*Math.min(48,Math.max(0,headHeight)*.75);
 return {angle:rawAngle,x:Math.max(32,Math.min(ww-32,playerX+nx*gap)),y:Math.max(36,Math.min(hh-35,playerY+ny*gap))};
}
