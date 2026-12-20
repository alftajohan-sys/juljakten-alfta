import assert from 'node:assert/strict';
import fs from 'node:fs';
import {active,root} from './release.mjs';
import {gamePoint} from '../minigames/mobile-orientation-v1.js';

// 1. Verify rotated coordinate mapping math on a 390x844 portrait phone rotated 90deg into landscape.
const fakeRoot={classList:{contains:c=>c==='jul-wide-forced'}};
const fakeCv={getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:844,width:390,height:844})};
const topLeft=gamePoint(fakeRoot,fakeCv,390,0);
assert(Math.abs(topLeft.x)<1e-6&&Math.abs(topLeft.y)<1e-6,'rotated top-left must map to (0,0)');
const topRight=gamePoint(fakeRoot,fakeCv,390,844);
assert(Math.abs(topRight.x-1)<1e-6&&Math.abs(topRight.y)<1e-6,'rotated top-right must map to (1,0)');
const bottomRight=gamePoint(fakeRoot,fakeCv,0,844);
assert(Math.abs(bottomRight.x-1)<1e-6&&Math.abs(bottomRight.y-1)<1e-6,'rotated bottom-right must map to (1,1)');
const center=gamePoint(fakeRoot,fakeCv,195,422);
assert(Math.abs(center.x-.5)<1e-6&&Math.abs(center.y-.5)<1e-6,'rotated center must map to (0.5,0.5)');
const normal={classList:{contains:()=>false}};
const normalPt=gamePoint(normal,fakeCv,195,422);
assert(Math.abs(normalPt.x-.5)<1e-6&&Math.abs(normalPt.y-.5)<1e-6,'non-rotated center must map to (0.5,0.5)');
console.log('PASS mobile-orientation gamePoint rotated and normal coordinate mapping');

// 2. Verify all 4 newly rotated canvas games wire attachOrientation, gamePoint, CSS class & dispose().
for(const prefix of ['apotek-sort-','rekonomerna-office-','lin-clean-','flora-pixel-']){
 const file=active(prefix),src=fs.readFileSync(root+'/'+file,'utf8');
 assert(src.includes('attachOrientation('),file+' must call attachOrientation');
 assert(src.includes('gamePoint('),file+' must map input via gamePoint');
 assert(src.includes('.jul-wide-forced'),file+' must define .jul-wide-forced CSS');
 assert(src.includes('__julOri.dispose()'),file+' must dispose orientation handler on close');
}
console.log('PASS Apoteket, Rekonomerna, Linbageriet, Interflora wire rotation, gamePoint and cleanup');

// 3. Linbageriet 1000x700 playfield clipping
const linSrc=fs.readFileSync(root+'/'+active('lin-clean-'),'utf8');
assert(linSrc.includes('g.rect(0,0,1000,700);g.clip()'),'Linbageriet must clip virtual 1000x700 playfield');
assert(linSrc.includes('g.restore();\r\nraf=requestAnimationFrame(draw)')||linSrc.includes('g.restore();\nraf=requestAnimationFrame(draw)'),'Linbageriet must restore canvas state after clip');
console.log('PASS Linbageriet 1000x700 playfield clip verified');

// 4. Grillhuset responsive label & bread hint clamp
const grillSrc=fs.readFileSync(root+'/'+active('grill-cooking-'),'utf8');
assert(grillSrc.includes('grill-short')&&grillSrc.includes('Dressing'),'Grillhuset must show short Dressing label on narrow mobile');
assert(grillSrc.includes("Math.max(58,w*.12)"),'Grillhuset must clamp left bread hint inside viewport');
console.log('PASS Grillhuset mobile label and bread hint clamp verified');

// 5. Sporthallen mutually-exclusive desktop/mobile instructions
const sportSrc=fs.readFileSync(root+'/'+active('sporthall-straff-'),'utf8');
assert(!sportSrc.includes('.sh-help:after'),'Sporthallen must not use colliding .sh-help:after pseudo-element');
assert(sportSrc.includes('sh-help-desktop')&&sportSrc.includes('sh-help-mobile'),'Sporthallen must separate desktop and mobile instructions');
assert(sportSrc.includes('.sh-help-desktop{display:none!important}'),'Sporthallen must hide desktop instructions on mobile');
console.log('PASS Sporthallen mutually-exclusive desktop/mobile instructions verified');
