#!/usr/bin/env node
/* Focused regression test for Woxnadalens Bilservice stain visibility floor & counter sync (v3.98). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  STAIN_MIN_OPACITY,
  STAIN_MIN_SCALE,
  computeStainVisualState,
} from '../minigames/wash-v19-quest.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// 1. Untouched stain (0% cleaned, health = 1.0) preserves original full appearance
const full = computeStainVisualState(1.0);
assert.equal(full.visible, true);
assert.equal(full.opacity, 1);
assert.equal(full.scale, 1);
assert.equal(full.residualOpacity, 0);

// 2. Monotonic gradual fading & shrinking while staying clearly visible above floor for all health > 0
let prevOpacity = full.opacity;
let prevScale = full.scale;
for (const health of [0.75, 0.5, 0.25, 0.1, 0.05, 0.01, 0.001]) {
  const st = computeStainVisualState(health);
  assert.equal(st.visible, true, `Stain at health=${health} must remain visible`);
  assert.ok(st.opacity < prevOpacity, `Opacity must fade gradually at health=${health}`);
  assert.ok(st.opacity >= STAIN_MIN_OPACITY, `Opacity (${st.opacity}) must stay >= ${STAIN_MIN_OPACITY} at health=${health}`);
  assert.ok(st.scale < prevScale, `Scale must shrink gradually at health=${health}`);
  assert.ok(st.scale >= STAIN_MIN_SCALE, `Scale (${st.scale}) must stay >= ${STAIN_MIN_SCALE} at health=${health}`);
  assert.ok(st.residualOpacity > 0.3, `Residual contrast patch must be visible at health=${health}`);
  prevOpacity = st.opacity;
  prevScale = st.scale;
}

// 3. 99% cleaned stain (health = 0.01) remains strongly identifiable
const near99 = computeStainVisualState(0.01);
assert.equal(near99.visible, true);
assert.ok(near99.opacity >= 0.46, '99% cleaned stain must retain >= 0.46 main opacity');
assert.ok(near99.residualOpacity >= 0.85, '99% cleaned stain must retain strong residual dirt patch');

// 4. Completion threshold (health <= 0) hides stain cleanly and completely
for (const doneHealth of [0, -0.01, -0.5]) {
  const gone = computeStainVisualState(doneHealth);
  assert.equal(gone.visible, false);
  assert.equal(gone.opacity, 0);
  assert.equal(gone.residualOpacity, 0);
}

// 5. Verify v398.html wires wash-v19-quest.js, lin-clean-v17-quest.js, telemetry-v2.js (endpoint gated null)
const v398 = fs.readFileSync(path.join(root, 'v398.html'), 'utf8');
assert.match(v398, /import\('\.\/minigames\/wash-v19-quest\.js'\)/);
assert.doesNotMatch(v398, /wash-v18-quest\.js/);
assert.match(v398, /import\('\.\/minigames\/lin-clean-v17-quest\.js'\)/);
assert.match(v398, /import\('\.\/adventure\/telemetry-v2\.js'\)/);
assert.match(v398, /const endpoint=window\.__JUL_TELEMETRY_ENDPOINT__\|\|null;/);

console.log('PASS wash-v19 stain visibility floor, 99% readability, 0-threshold hide sync, and v398 wiring');
