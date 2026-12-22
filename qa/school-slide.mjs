#!/usr/bin/env node
/* Focused regression test for Alftaskolan runner shortened power-slide (v4.01). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SLIDE_DURATION,
  SLIDE_CLEAR_THRESHOLD,
  slideWeight,
} from '../minigames/school-run-v19-cutscene.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. Duration strictly inside requested 0.65-0.70 s window
assert.ok(SLIDE_DURATION >= 0.65 && SLIDE_DURATION <= 0.70, `SLIDE_DURATION (${SLIDE_DURATION}) must be 0.65-0.70 s`);

// 2. Animation curve: fast entry, full clearance plateau, smooth exit to 0
assert.equal(slideWeight(SLIDE_DURATION), 0, 'Slide starts at weight 0');
assert.ok(slideWeight(SLIDE_DURATION - 0.10) >= 0.99, 'Slide must reach full clearance within 0.10 s');
assert.equal(slideWeight(0.35), 1, 'Mid-slide must hold full clearance');
assert.equal(slideWeight(SLIDE_CLEAR_THRESHOLD + 0.01), 1, 'Hitbox clearance zone must hold full slide pose');
assert.equal(slideWeight(0), 0, 'Slide must return cleanly to 0 at end');

// 3. Consecutive slide-then-jump simulation at normal starting speed (13.0 m/s, 9.5 m obstacle spacing)
const dt = 1 / 60;
let dist = 20.0;       // 2.0 m before first overhead barrier (kind=1) at d = 22.0
let slide = 0, jump = 0;
let sfxStoppedAt = null;
let clearedOverhead = false;
let jumpedImmediately = false;
let clearedJumpObstacle = false;

// Initiate slide just before overhead barrier at d=22.0
slide = SLIDE_DURATION;
const overheadD = 22.0;
const lowObstacleD = overheadD + 9.5; // 31.5 m

for (let i = 0; i < 120; i++) {
  const prevDist = dist;
  const speed = 13 + dist * 0.009;
  dist += dt * speed;
  const prevSlide = slide;
  slide = Math.max(0, slide - dt);
  if (prevSlide > 0 && slide === 0) sfxStoppedAt = dist;
  jump = Math.max(0, jump - dt);

  if (prevDist < overheadD && dist >= overheadD) {
    clearedOverhead = slide > SLIDE_CLEAR_THRESHOLD;
  }
  // Player presses jump immediately once slide ends (before reaching lowObstacleD)
  if (!jumpedImmediately && !slide && !jump && dist < lowObstacleD) {
    jump = 0.82;
    jumpedImmediately = true;
  }
  if (prevDist < lowObstacleD && dist >= lowObstacleD) {
    clearedJumpObstacle = jump > 0.12;
  }
}

assert.equal(clearedOverhead, true, 'Must clear overhead barrier during shortened slide');
assert.ok(sfxStoppedAt !== null && sfxStoppedAt < lowObstacleD, 'Slide & SFX must finish before next obstacle');
assert.equal(jumpedImmediately, true, 'Must allow immediate jump right after slide ends');
assert.equal(clearedJumpObstacle, true, 'Must clear consecutive low obstacle after slide-then-jump');

// 4. Verify v401.html & preserved invariants (speed, spacing, jump, finish, lives, controls)
const v401 = fs.readFileSync(path.join(root, 'v401.html'), 'utf8');
assert.match(v401, /import\('\.\/minigames\/school-run-v19-cutscene\.js'\)/);
assert.doesNotMatch(v401, /school-run-v18-cutscene\.js/);
assert.match(v401, /import\('\.\/minigames\/wash-v19-quest\.js'\)/);
assert.match(v401, /import\('\.\/minigames\/lin-clean-v17-quest\.js'\)/);
assert.match(v401, /import\('\.\/adventure\/telemetry-v2\.js'\)/);
assert.match(v401, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/);

const modSrc = fs.readFileSync(path.join(root, 'minigames', 'school-run-v19-cutscene.js'), 'utf8');
assert.match(modSrc, /const finish=720;/, 'Mission duration/distance preserved');
assert.match(modSrc, /lives=3/, 'Lives count preserved');
assert.match(modSrc, /jump=\.82;/, 'Jump duration preserved');
assert.match(modSrc, /13\+dist\*\.009/, 'Running speed formula preserved');
assert.match(modSrc, /if\(_ps>0&&slide===0\)sfx\.stopSlide\(70\);/, 'Slide SFX stops cleanly when slide ends');
assert.match(modSrc, /slide=SLIDE_DURATION;sfx\.slide\(\);/, 'Slide state uses SLIDE_DURATION');
assert.doesNotMatch(modSrc, /slide=\.95;/, 'Legacy 0.95s slide must be removed');

console.log(`PASS Alftaskolan v19 power-slide (${SLIDE_DURATION}s): curve, SFX sync, consecutive slide-then-jump clearance, and v401 wiring`);
