/* Compass-style navigation (v3).
   Only major terrain is passed in as `blocked` (river, railway barriers, snow walls, snow banks, map bounds).
   Ordinary buildings are ignored. The guide aims straight at the destination when the line is clear,
   otherwise at a few stable waypoints (bridges, railway crossings, passages) that are planned once. */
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
 let walkable=new Int8Array(N),edges=new Uint8Array(N),edgeKnown=new Uint8Array(N);
 let key='',tx=NaN,tz=NaN,wps=null,wi=0,job=null,retryAt=-Infinity,directAt=-Infinity,goal=null,pstart={x:0,z:0};
 const idx=(c,r)=>r*cols+c;
 const point=n=>({x:ox+(n%cols)*step,z:oz+Math.floor(n/cols)*step});
 function pass(n){if(n<0||n>=N)return false;if(!walkable[n]){const p=point(n);walkable[n]=blocked(p.x,p.z)?-1:1}return walkable[n]===1}
 function freeLine(a,b,pad=0){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<1)return true;
  const n=Math.max(1,Math.ceil(d/6)),px=pad?-dz/d*pad:0,pz=pad?dx/d*pad:0;
  for(let i=1;i<=n;i++){const t=i/n,x=a.x+dx*t,z=a.z+dz*t;if(blocked(x,z))return false;if(pad&&i<n&&(blocked(x+px,z+pz)||blocked(x-px,z-pz)))return false}
  return true;
 }
 function canEdge(n,next,dir){
  if(edgeKnown[n]&(1<<dir))return !!(edges[n]&(1<<dir));
  edgeKnown[n]|=1<<dir;if(!pass(next))return false;
  const [dx,dz]=DIRS[dir],col=n%cols,row=(n/cols)|0;
  if(dx&&dz&&(!pass(idx(col+dx,row))||!pass(idx(col,row+dz))))return false;
  if(!freeLine(point(n),point(next),0))return false;edges[n]|=1<<dir;return true;
 }
 function nearestStart(pos){
  const c=Math.round((pos.x-ox)/step),r=Math.round((pos.z-oz)/step);let best=-1,dist=Infinity;
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
   const x=c+dx,z=r+dz;if(x<0||x>=cols||z<0||z>=rows)continue;
   const n=idx(x,z),p=point(n),d=DIST(pos,p);if(d>=dist||!pass(n)||!freeLine(pos,p,0))continue;best=n;dist=d;
  }return best;
 }
 function plan(pos,now){
  job=null;retryAt=now+2000;pstart={x:pos.x,z:pos.z};
  const target={x:tx,z:tz};
  if(freeLine(pos,target,6)){wps=[target];wi=0;return}
  const initial=nearestStart(pos);if(initial<0)return;
  const goals=new Set(),gr=Math.max(14,(goal?.r||40)-5),c0=Math.round((tx-ox)/step),r0=Math.round((tz-oz)/step),pad=Math.ceil(gr/step)+1;
  for(let dz=-pad;dz<=pad;dz++)for(let dx=-pad;dx<=pad;dx++){const x=c0+dx,z=r0+dz;if(x<0||x>=cols||z<0||z>=rows)continue;const n=idx(x,z);if(DIST(target,point(n))<gr&&pass(n))goals.add(n)}
  if(!goals.size)return;
  const heuristic=n=>Math.max(0,DIST(target,point(n))-gr);
  const heap=new MinHeap(),cost=new Float32Array(N),prev=new Int32Array(N),closed=new Uint8Array(N);
  cost.fill(Infinity);prev.fill(-1);cost[initial]=0;heap.push({n:initial,f:heuristic(initial)*1.2});
  job={heap,cost,prev,closed,goals,heuristic};
 }
 // Reduce the grid path to a handful of stable waypoints (string-pulling with a safety margin).
 function simplify(list,target){
  const out=[];let i=0;
  while(i<list.length-1){
   let j=list.length-1;while(j>i+1&&!freeLine(list[i],list[j],8))j--;
   out.push(list[j]);i=j;
  }
  if(!out.length||DIST(out[out.length-1],target)>1)out.push(target);else out[out.length-1]=target;
  return out;
 }
 function work(ms=6){
  if(!job)return;const stop=clock()+ms;let count=0;
  while(job.heap.length&&count<300){
   if(count&&count%6===0&&clock()>=stop)return;
   count++;const {heap,cost,prev,closed,goals,heuristic}=job,{n}=heap.pop();if(closed[n])continue;closed[n]=1;
   if(goals.has(n)){
    const list=[];for(let k=n;k>=0;k=prev[k])list.push(point(k));list.reverse();job=null;
    wps=simplify(list,{x:tx,z:tz});wi=0;return;
   }
   const col=n%cols,row=(n/cols)|0;
   for(let i=0;i<DIRS.length;i++){
    const [dx,dz]=DIRS[i],c=col+dx,r=row+dz;if(c<0||c>=cols||r<0||r>=rows)continue;
    const next=idx(c,r),g=cost[n]+step*(dx&&dz?Math.SQRT2:1);
    if(closed[next]||g>=cost[next]||!canEdge(n,next,i))continue;
    cost[next]=g;prev[next]=n;heap.push({n:next,f:g+heuristic(next)*1.2})
   }
  }
  if(!job.heap.length)job=null;
 }
 function deviation(pos){const pts=[pstart,...wps];let best=Infinity;for(let k=Math.max(0,wi);k<pts.length-1;k++){const a=pts[k],b=pts[k+1],dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((pos.x-a.x)*dx+(pos.z-a.z)*dz)/l2));best=Math.min(best,Math.hypot(pos.x-a.x-u*dx,pos.z-a.z-u*dz))}return best}
 function clear(){key='';tx=tz=NaN;wps=null;wi=0;job=null;retryAt=-Infinity;directAt=-Infinity;goal=null}
 function update(pos,target,now,colliderVersion=0){
  if(!target){if(key)clear();return null}
  const nextKey=target.id||target.x+','+target.z;
  if(key!==nextKey||tx!==target.x||tz!==target.z){
   clear();key=nextKey;tx=target.x;tz=target.z;
   const loc=(target.locations||[]).findIndex(([x,z])=>x===tx&&z===tz);
   goal={r:ENTRANCE_RADII[target.id]?.[Math.max(0,loc)]||40};
   plan(pos,now);
  }
  if(job)work();
  if(wps){
   while(wi<wps.length-1&&DIST(pos,wps[wi])<40)wi++;
   if(now>=directAt){
    directAt=now+400;
    const t={x:tx,z:tz},direct=wps.length===1&&wps[0].x===tx&&wps[0].z===tz;
    if(!direct){if(freeLine(pos,t,10)){wps=[t];wi=0}else if(!job&&now>=retryAt&&deviation(pos)>220)plan(pos,now)}
    else if(!job&&!freeLine(pos,t,0)&&now>=retryAt)plan(pos,now);
   }
  }
  if(wps){const a=wps[Math.min(wi,wps.length-1)];if(DIST(pos,a)>2)return {x:a.x,z:a.z,routed:true,calculating:false}}
  return {x:tx,z:tz,routed:false,calculating:!!job};
 }
 return {update,clear,get pending(){return !!job},get path(){return wps?wps.map(p=>({...p})):null}};
}
/* Screen-space placement is derived from the exact world projection of the
   player and the guide target. When smoothHeading is supplied, orbit and rotation stay locked. */
export function guidePose(playerX,playerY,targetX,targetY,headHeight,ww,hh,smoothHeading=null){
 const dx=targetX-playerX,dy=targetY-playerY,d=Math.hypot(dx,dy);if(d<.5)return null;
 const rawAngle=Math.atan2(dx,-dy);
 const useAngle=smoothHeading!=null?smoothHeading:rawAngle;
 const nx=Math.sin(useAngle),ny=-Math.cos(useAngle);
 const gap=58+Math.max(0,-ny)*Math.min(48,Math.max(0,headHeight)*.75);
 return {angle:rawAngle,x:Math.max(32,Math.min(ww-32,playerX+nx*gap)),y:Math.max(36,Math.min(hh-35,playerY+ny*gap))};
}
