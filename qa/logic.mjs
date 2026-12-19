import assert from 'node:assert/strict';
import {load} from './release.mjs';
const {MISSION_LIST,createAdventureState}=await load('quest-v');
const nap=await load('napoli-boxes-'),hem=await load('hemkop-varumottagning-'),per=await load('permia-assembly-'),gn=await load('gnuttarna-julpynt-'),ok=await load('okq8-fritz-'),sport=await load('sporthall-straff-');
let raw={};const storage={getItem:k=>raw[k],setItem:(k,v)=>raw[k]=v};
let q=createAdventureState(storage);assert.equal(q.count,0);assert(!q.ready);assert(!q.win());assert(!q.earn('invalid'));assert(!q.advance([]));
for(const m of [...MISSION_LIST].reverse()){assert(q.earn(m.id));assert(!q.earn(m.id));q=createAdventureState(storage);assert(q.has(m.id))}
assert(q.ready);assert.equal(q.count,16);assert(!q.win());
for(let stage=0;stage<4;stage++){let ids=MISSION_LIST.filter(m=>m.stage===stage).map(m=>m.id);assert.equal(ids.length,4);assert(!q.advance(ids.slice(0,3)));assert(q.advance(ids));q=createAdventureState(storage);assert.equal(q.finalStage,stage+1)}
assert(q.win());q=createAdventureState(storage);assert(q.won);assert(!q.win());console.log('PASS 16 achievements in reverse order, reload each, duplicate and invalid rejection, 4 finale stages, win persistence');
let corrupt=createAdventureState({getItem:()=>'{broken'});assert.equal(corrupt.count,0);console.log('PASS invalid JSON recovery');
let n=nap.createFoldSession();let folds=0;while(!n.done){assert(!n.fold('invalid'));assert(n.fold(n.current.id));folds++}assert.equal(n.box,nap.BOX_COUNT);console.log('PASS Napoli',n.box,folds);
let h=hem.createDelivery();while(!h.done){assert(!h.deliver());assert(hem.canHook(hem.pickupPoint(h.count),h.count));assert(h.hook());assert(!h.hook());assert(hem.canDeliver(h.bay,h.count));assert(h.deliver())}console.log('PASS Hemkop',h.count);
for(const r of per.RECIPES){let s=per.createAssemblySession(r);while(!s.complete){let k=r.parts.find((p,i)=>!s.fitted.has(i)).key;assert(!s.select('wrong'));assert(s.select(k));assert(s.attach(s.slots()[0]))}console.log('PASS Permia',r.name,r.parts.length)}
let g=gn.createProgress();while(!g.done){assert(g.current);g.advance()}assert.equal(g.step,gn.STEPS.length);console.log('PASS Gnuttarna',g.step);
let o=ok.createScore();for(let i=0;i<ok.TARGET_HITS;i++)assert(o.hit());assert(o.done);assert(!o.hit());console.log('PASS OKQ8',o.hits);
let t=sport.createScore();t.record('miss');t.record('save');for(let i=0;i<5;i++)t.record('goal');assert(t.done);assert.equal(t.goals,5);assert(!t.record('goal'));console.log('PASS Sporthall',t.goals,t.attempts);
