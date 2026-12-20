import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas');
import { html } from './release.mjs';

if (!html.includes('finale-launch-v3.js')) {
 console.log('SKIP v369-checks.mjs (pre-v3.69 build)');
 process.exit(0);
}

const T = await import('../vendor/three-0.170.0/three.module.min.js');
globalThis.document = {
 createElement: tag => tag === 'canvas' ? createCanvas(256, 256) : { style: {}, hidden: true, append() {}, querySelector() { return null; }, addEventListener() {}, removeEventListener() {} },
 getElementById: () => null,
 body: { append() {} }
};

const { createDanModel } = await import('../adventure/dan-rescue-v3.js');
const { createFrozenHamProp, createHamCannonModel } = await import('../adventure/ham-cannon-v3.js');
const { makeSantaSleigh } = await import('../adventure/finale-launch-v3.js');
const launchSrc = await import('node:fs').then(fs => fs.readFileSync(new URL('../adventure/finale-launch-v3.js', import.meta.url), 'utf8'));

// 1) Detailed netted/frosted Frozen Ham prop reused in both cannon muzzle and launch flight
const cannon = createHamCannonModel(T);
const hamInCannon = cannon.root.getObjectByName('fryst-julskinka');
const hamFlying = createFrozenHamProp(T);
const bodyC = hamInCannon.getObjectByName('julskinka-body');
const bodyF = hamFlying.getObjectByName('julskinka-body');
assert(bodyC?.material?.map && bodyF?.material?.map, 'Both cannon and flying ham must share textured butcher-netting map');
assert.strictEqual(bodyC.material.map, bodyF.material.map, 'Cannon and flying ham must share exact CanvasTexture instance');
assert(hamFlying.getObjectByName('julskinka-tag'), 'Flying ham must preserve red/gold butcher tag');
assert(launchSrc.includes('createFrozenHamProp(T)') && !launchSrc.includes('makeFlyingHamMesh'), 'finale-launch-v3 must reuse createFrozenHamProp');

// 2) Upgraded Julskinkekanon 3000 assembly: hollow open pot + lights mounted on barrel curve + south orientation
const pot = cannon.root.getObjectByName('blomsterkruka');
assert(pot?.geometry?.parameters?.openEnded === true, 'Flowerpot remains openEnded');
assert(cannon.getMuzzleWorldDir().z > 0.45, 'Cannon still points SOUTH (+Z)');
const lightsGrp = cannon.root.getObjectByName('julbelysning');
assert.strictEqual(lightsGrp.parent, cannon.parts.gBarrel, 'Fairy lights & coiled wire must be parented directly to gBarrel');

// 3) Upgraded Santa, curved red/gold sleigh & 2 galloping reindeer with Rudolph + reins
const sleigh = makeSantaSleigh(T);
assert(sleigh.root.getObjectByName('sleigh-body'), 'Curved sleigh body missing');
assert(sleigh.root.getObjectByName('santa'), 'Santa model missing');
assert(sleigh.root.getObjectByName('reindeer'), 'Lead reindeer missing');
assert(sleigh.root.getObjectByName('rudolph'), 'Rudolph missing');
assert(sleigh.root.getObjectByName('reins'), 'Attached leather reins missing');
assert.equal(sleigh.reindeer.length, 2, 'Two articulated reindeer expected');
sleigh.update(1000);
const leg0a = sleigh.reindeer[0].legs[0].lg.rotation.z;
sleigh.update(1300);
const leg0b = sleigh.reindeer[0].legs[0].lg.rotation.z;
assert.notEqual(leg0a, leg0b, 'Reindeer legs must animate galloping flight cycle');

// 4) Refined Dan model constructs cleanly with textured skin & enlarged head clarity
const dan = createDanModel(T);
const head = dan.root.getObjectByName('Head');
assert(head && head.scale.x >= 1.12, 'Dan head should be clearly proportioned');
dan.update(0.016, 500, true);

console.log('PASS v369-checks: shared textured ham, coiled-wire cannon assembly, upgraded Santa/sleigh/reindeer+reins, refined Dan.');
