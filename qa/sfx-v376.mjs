import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { root, build, html } from './release.mjs';

if (!html.includes('sfx-library-v1.js')) {
  console.log('SKIP sfx-v376.mjs (pre-v3.76 build)');
  process.exit(0);
}

const { SFX_ASSETS, INTERFLORA_SFX_GROUPS, SCHOOL_SFX_GROUPS, createSfxLibrary } = await import('../adventure/sfx-library-v1.js');
const { createAudioManager } = await import('../adventure/audio-manager-v1.js');

const names = Object.keys(SFX_ASSETS);
assert.equal(names.length, 36, `Expected 36 original Foley SFX clips, got ${names.length}`);

// 1) All 72 OGG/MP3 files exist in assets/sfx-v1/ + all 74 dedicated Interflora files in assets/sfx-interflora-v1/
let totalBytes = 0;
for (const name of names) {
  for (const ext of ['ogg', 'mp3']) {
    const fn = decodeURIComponent(SFX_ASSETS[name][ext].split('/').pop());
    const abs = path.join(root, 'assets', 'sfx-v1', fn);
    assert(fs.existsSync(abs), `Missing SFX file: ${abs}`);
    totalBytes += fs.statSync(abs).size;
  }
}
const floraGroups = Object.keys(INTERFLORA_SFX_GROUPS);
let floraClips = 0, floraBytes = 0;
for (const g of floraGroups) {
  for (const take of INTERFLORA_SFX_GROUPS[g].takes) {
    floraClips++;
    for (const ext of ['ogg', 'mp3']) {
      const fn = decodeURIComponent(take[ext].split('/').pop());
      const abs = path.join(root, 'assets', 'sfx-interflora-v1', fn);
      assert(fs.existsSync(abs), `Missing Interflora SFX file: ${abs}`);
      floraBytes += fs.statSync(abs).size;
    }
  }
}
assert.equal(floraGroups.length, 9, `Expected 9 Interflora SFX groups, got ${floraGroups.length}`);
assert.equal(floraClips, 37, `Expected 37 dedicated Interflora SFX clips, got ${floraClips}`);

// Verify Interflora module uses dedicated groups and never calls harsh shared chimes
const floraSrc = fs.readFileSync(path.join(root, 'minigames', 'flora-pixel-v12-quest.js'), 'utf8');
assert(floraSrc.includes('flora-pot-ceramic') && floraSrc.includes('flora-cinnamon') && floraSrc.includes('flora-handover') && floraSrc.includes('flora-complete'), 'Interflora must use dedicated Foley groups');
assert(!floraSrc.includes("'fairy-lights'") && !floraSrc.includes("'success-chime'") && !floraSrc.includes("'pot-place'") && !floraSrc.includes("'soil-pat'"), 'Interflora must not use harsh shared chimes or replaced clips');

// Verify Alftaskolan dedicated SFX files & jump/slide behavior
const schoolGroups = Object.keys(SCHOOL_SFX_GROUPS);
let schoolClips = 0, schoolBytes = 0;
for (const g of schoolGroups) {
  for (const take of SCHOOL_SFX_GROUPS[g].takes) {
    schoolClips++;
    for (const ext of ['ogg', 'mp3']) {
      const fn = decodeURIComponent(take[ext].split('/').pop());
      const abs = path.join(root, 'assets', 'sfx-school-v1', fn);
      assert(fs.existsSync(abs), `Missing Alftaskolan SFX file: ${abs}`);
      schoolBytes += fs.statSync(abs).size;
    }
  }
}
assert.equal(schoolGroups.length, 2, `Expected 2 Alftaskolan SFX groups, got ${schoolGroups.length}`);
assert.equal(schoolClips, 8, `Expected 8 dedicated Alftaskolan SFX clips, got ${schoolClips}`);
const schoolSrc = fs.readFileSync(path.join(root, 'minigames', 'school-run-v15-cutscene.js'), 'utf8');
assert(schoolSrc.includes("playGroup('school-jump')") && schoolSrc.includes("startGroupVoice('school-slide')"), 'Alftaskolan must use dedicated jump and stoppable slide SFX');
assert(!schoolSrc.includes('sfx.land()'), 'Alftaskolan must not trigger landing sound as primary jump feedback');
assert(schoolSrc.includes("if(k==='up'&&!jump&&!slide){jump=.82;sfx.jump();}"), 'Jump SFX must only trigger when a real jump starts');

// 2) Unit test: zero startup downloads, mute gating, cooldowns, voice cap & ambience
const fetches = [];
const origFetch = globalThis.fetch;
const origDoc = globalThis.document;
const store = new Map();
const am = createAudioManager({ getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) });
const endedCallbacks = [];
const fakeCtx = {
  currentTime: 0,
  createBufferSource: () => ({
    buffer: null, loop: false, loopStart: 0, loopEnd: 0, playbackRate: { value: 1 },
    connect() { return this; },
    start() {}, stop() {}, disconnect() {},
    set onended(fn) { endedCallbacks.push(fn); }
  }),
  createGain: () => ({
    gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} },
    connect() { return this; }, disconnect() {}
  }),
  decodeAudioData: async () => ({ duration: 0.25 })
};
const amBus = { ...am, getBus: () => ({ ctx: fakeCtx, dest: {} }) };
globalThis.document = { createElement: () => ({ canPlayType: () => 'probably' }) };
globalThis.fetch = async url => { fetches.push(url); return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; };

try {
  const sfx = createSfxLibrary({ audioManager: amBus, maxVoices: 4 });
  assert.equal(fetches.length, 0, 'Must not download SFX at startup');
  am.setMuted(true);
  assert.equal(sfx.play('ui-tap'), false, 'Muted state must block SFX');
  assert.equal(fetches.length, 0, 'Muted state must not fetch SFX');
  am.setMuted(false);
  assert.equal(sfx.play('ui-tap'), true);
  assert.equal(sfx.play('ui-tap'), false, 'Cooldown must prevent duplicate rapid playback');
  await new Promise(r => setTimeout(r, 25));
  assert.equal(fetches.length, 1, 'Should fetch only the requested clip');
  assert.equal(sfx.cacheSize, 1);
  sfx.setAmbience(true);
  await new Promise(r => setTimeout(r, 25));
  sfx.setAmbience(false);
  // Interflora dedicated group: mute gating + variation rotation (no immediate repeat)
  am.setMuted(true);
  assert.equal(sfx.playGroup('flora-soil', { cooldown: 0 }), false, 'Muted state must block Interflora SFX');
  am.setMuted(false);
  const fBefore = fetches.length;
  assert.equal(sfx.playGroup('flora-soil', { cooldown: 0 }), true);
  assert.equal(sfx.playGroup('flora-soil', { cooldown: 0 }), true);
  await new Promise(r => setTimeout(r, 25));
  assert.equal(fetches.length - fBefore, 2, 'Back-to-back Interflora plays must pick two distinct takes');
  assert.notEqual(fetches[fBefore], fetches[fBefore + 1], 'Interflora must not repeat the same take consecutively');
  // Alftaskolan stoppable slide voice: mute guard + clean stop handle
  am.setMuted(true);
  const fMuted = fetches.length;
  sfx.startGroupVoice('school-slide', { cooldown: 0 }).stop(0);
  assert.equal(fetches.length, fMuted, 'Muted state must block Alftaskolan slide fetch');
  am.setMuted(false);
  const handle = sfx.startGroupVoice('school-slide', { cooldown: 0 });
  assert.equal(typeof handle.stop, 'function', 'startGroupVoice must return a stop handle');
  handle.stop(0);
  await new Promise(r => setTimeout(r, 25));
  sfx.dispose();
} finally {
  globalThis.fetch = origFetch;
  globalThis.document = origDoc;
}

// 3) All 16 approved soundtracks remain byte-identical to soundtrack-preview/ if present
const previewDir = path.join(root, 'soundtrack-preview');
if (fs.existsSync(previewDir)) {
  const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  for (const f of fs.readdirSync(path.join(root, 'assets', 'music-v1'))) {
    const p1 = path.join(root, 'assets', 'music-v1', f);
    const p2 = path.join(previewDir, f);
    if (fs.existsSync(p2)) assert.equal(sha(p1), sha(p2), `Approved music file altered: ${f}`);
  }
}

// 4) Export includes all 72 SFX files under /assets/sfx-v1/* immutable rule, excludes sfx-preview/
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jul-v376-'));
try {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'export-production.mjs'), build, '--preview', '--out', tmpDir], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, `Export failed:\n${r.stderr}\n${r.stdout}`);
  const manifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'deployment-manifest.json'), 'utf8'));
  const sfxFiles = manifest.files.filter(f => f.path.startsWith('assets/sfx-v1/'));
  assert.equal(sfxFiles.length, 72, `Expected 72 exported SFX files, got ${sfxFiles.length}`);
  assert(sfxFiles.every(f => f.cachePolicy === 'immutable-versioned'), 'All SFX files must be immutable-versioned');
  const floraSfxFiles = manifest.files.filter(f => f.path.startsWith('assets/sfx-interflora-v1/'));
  assert.equal(floraSfxFiles.length, 74, `Expected 74 exported Interflora SFX files, got ${floraSfxFiles.length}`);
  assert(floraSfxFiles.every(f => f.cachePolicy === 'immutable-versioned'), 'All Interflora SFX files must be immutable-versioned');
  const schoolSfxFiles = manifest.files.filter(f => f.path.startsWith('assets/sfx-school-v1/'));
  assert.equal(schoolSfxFiles.length, 16, `Expected 16 exported Alftaskolan SFX files, got ${schoolSfxFiles.length}`);
  assert(schoolSfxFiles.every(f => f.cachePolicy === 'immutable-versioned'), 'All Alftaskolan SFX files must be immutable-versioned');
  assert(!manifest.files.some(f => f.path.startsWith('sfx-preview/') || f.path.startsWith('soundtrack-preview/')), 'Preview folders must never be exported');
  const headers = fs.readFileSync(path.join(tmpDir, '_headers'), 'utf8');
  assert(headers.includes('/assets/sfx-v1/*'), '_headers must have single immutable rule for /assets/sfx-v1/*');
  assert(headers.includes('/assets/sfx-interflora-v1/*'), '_headers must have single immutable rule for /assets/sfx-interflora-v1/*');
  assert(headers.includes('/assets/sfx-school-v1/*'), '_headers must have single immutable rule for /assets/sfx-school-v1/*');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`PASS sfx-v376: 36 shared (${(totalBytes / 1024).toFixed(1)} KB) + 37 Interflora (${(floraBytes / 1024).toFixed(1)} KB) + 8 Alftaskolan (${(schoolBytes / 1024).toFixed(1)} KB OGG+MP3), lazy load, mute/cooldown, variation rotation, approved music byte-identical, export & _headers verified.`);
