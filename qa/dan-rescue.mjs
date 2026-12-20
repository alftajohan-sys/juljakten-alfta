import assert from 'node:assert/strict';
import fs from 'node:fs';
import {T} from './three-loader.mjs';
import {html,load,active,root} from './release.mjs';

if(!html.includes('dan-rescue-v1.js')){
 console.log('SKIP dan-rescue.mjs (build predates v3.64)');
 process.exit(0);
}

const questMod=await load('quest-v');
const danMod=await load('dan-rescue-');
const {MISSION_LIST,createAdventureState,DAN_DIALOGUES,CHECKPOINT_DAN_WHITE_HOUSE}=questMod;
const {DAN_LOC,isDanWallBlocked,createDanModel,createDanRescueScene}=danMod;

// 1. Exact 16 collectible rewards mapping
const expected={
 ica:'Fryst julskinka',
 ekmans:'Snöskyffel',
 apotek:'Elastisk binda',
 rek:'Ritblock',
 school:'Måttband',
 grill:'Grilltång',
 pizza:'Pizzaspade',
 napoli:'Pizzakartonger',
 lin:'Kavel',
 flora:'Blomsterkruka',
 hem:'Lastpall',
 ok:'Verktygslåda',
 wash:'Gammalt bildäck',
 permia:'Möbelben',
 sport:'Innebandyklubba',
 gnutt:'Julbelysning'
};
assert.equal(MISSION_LIST.length,16);
for(const [id,item] of Object.entries(expected)){
 const m=MISSION_LIST.find(x=>x.id===id);
 assert(m,'Missing mission '+id);
 assert.equal(m.item,item,'Wrong reward item for '+id+': '+m.item);
 assert(!/snökanon|nabban|kontroll/i.test(m.intro+' '+m.use),'Premature cannon spoiler in '+id);
}
assert(fs.existsSync(root+'/adventure/gadgets-v2.webp'),'Missing adventure/gadgets-v2.webp atlas');
console.log('PASS 16 new collectible rewards, atlas present, no premature cannon spoilers');

// 2. Exact approved Dan dialogue lines
assert.equal(DAN_DIALOGUES.trapped,'Hallå! Är det någon där?! Jag skulle bara ta en liten skidtur!');
assert.equal(DAN_DIALOGUES.needShovel,'Du behöver något att gräva med. Ekmans kanske har något som kan hjälpa dig?');
assert.deepEqual(DAN_DIALOGUES.rescued,[
 'Nämen, tack ska du ha! Där kunde jag ha blivit kvar till påsk!',
 'Har du också märkt att snökanonen på Nabban har fått fnatt?',
 'Jag tror faktiskt att jag har en idé... Följ med mig!'
]);
console.log('PASS exact approved Dan dialogue lines');

// 3. Backwards-compatible save migration, early rescue, late rescue, duplicate rejection, reload persistence
const makeMem=(init)=>{let raw=init?{'juljakten.adventure.v1':JSON.stringify(init)}:{};return {getItem:k=>raw[k],setItem:(k,v)=>raw[k]=v}};

// 3a. Legacy v3.63 save (no danRescued fields) migrates safely
const legacyStore=makeMem({earned:['ica','pizza','grill'],finalStage:0,won:false});
let st=createAdventureState(legacyStore);
assert.equal(st.count,3);assert(st.has('ica')&&st.has('pizza')&&st.has('grill'));
assert.equal(st.danRescued,false);assert.equal(st.finaleCheckpoint,null);assert.equal(st.canUseShovel,false);
// Cannot rescue without shovel
assert.equal(st.rescueDan(),false);
assert.equal(st.danRescued,false);
assert.equal(st.markDanHeard(),true);
assert.equal(st.markDanHeard(),false);

// 3b. Early rescue with ONLY ekmans shovel
st.earn('ekmans');
assert.equal(st.count,4);assert.equal(st.canUseShovel,true);
assert.equal(st.rescueDan(),true);
assert.equal(st.danRescued,true);assert.equal(st.canUseShovel,false);
assert.equal(st.finaleCheckpoint,CHECKPOINT_DAN_WHITE_HOUSE);
assert.equal(st.count,4,'shovel must remain counted in collected items');
assert.equal(st.rescueDan(),false,'duplicate rescue must return false');
// Reload persists rescue & checkpoint
st=createAdventureState(legacyStore);
assert.equal(st.danRescued,true);assert.equal(st.danHeardHelp,true);
assert.equal(st.finaleCheckpoint,CHECKPOINT_DAN_WHITE_HOUSE);
assert.equal(st.count,4);

// 3c. Late rescue after all 16 missions completed
const lateStore=makeMem({earned:MISSION_LIST.map(m=>m.id),finalStage:0,won:false});
let late=createAdventureState(lateStore);
assert.equal(late.count,16);assert.equal(late.canUseShovel,true);assert.equal(late.danRescued,false);
assert.equal(late.rescueDan(),true);
assert.equal(late.count,16,'all 16 items remain counted after late rescue');
late=createAdventureState(lateStore);
assert.equal(late.danRescued,true);assert.equal(late.finaleCheckpoint,CHECKPOINT_DAN_WHITE_HOUSE);
console.log('PASS save migration, shovel rescue gating, early/late rescue, and reload persistence');

// 4. Old provisional Nabban finale modal is no longer wired/triggered in active quest UI
const qSrc=fs.readFileSync(root+'/'+active('quest-v'),'utf8');
assert(!qSrc.includes('data-final')&&!qSrc.includes('showFinal('),'old provisional Nabban finale UI must be disabled in v3.64');
console.log('PASS old provisional Nabban finale UI disabled');

// 5. Localized snow wall collision gating (sealed before rescue, open after rescue, approach open)
assert.equal(isDanWallBlocked(DAN_LOC.triggerX,DAN_LOC.triggerZ,false),false,'approach zone must stay open');
assert.equal(isDanWallBlocked(DAN_LOC.skisX,DAN_LOC.wallZ,false),true,'wall must block corridor before rescue');
assert.equal(isDanWallBlocked(DAN_LOC.wallMinX+5,DAN_LOC.wallZ,false),true,'west edge of wall must be sealed');
assert.equal(isDanWallBlocked(DAN_LOC.wallMaxX-5,DAN_LOC.wallZ,false),true,'east edge of wall must be sealed');
assert.equal(isDanWallBlocked(DAN_LOC.skisX,DAN_LOC.wallZ,true),false,'wall must open permanently after rescue');
console.log('PASS localized snow wall collision gating');

// 6. Dan 3D model + rescue scene + digging animation lifecycle against real Three.js
const scene=new T.Scene();
const danModel=createDanModel(T);
assert.equal(danModel.root.name,'Dan');
assert(danModel.root.children.length>=4,'Dan model should contain articulated groups');
const rs=createDanRescueScene(T,scene,{rescued:false});
assert.equal(rs.rescued,false);assert.equal(rs.wall.visible,true);assert.equal(rs.dan.root.visible,false);
rs.update(0.05,1000);
let cbFired=false;
rs.startRescue(()=>{cbFired=true});
assert.equal(rs.rescuing,true);assert.equal(rs.dan.root.visible,true);
for(let i=0;i<70;i++)rs.update(0.05,1000+i*50);
assert.equal(cbFired,true,'rescue completion callback must fire');
assert.equal(rs.rescued,true);assert.equal(rs.wall.visible,false);assert.equal(rs.dan.root.visible,true);
const rsReloaded=createDanRescueScene(T,new T.Scene(),{rescued:true});
assert.equal(rsReloaded.rescued,true);assert.equal(rsReloaded.wall.visible,false);assert.equal(rsReloaded.dan.root.visible,true);
console.log('PASS Dan 3D model, snow wall, digging animation, and rescued reload state');
