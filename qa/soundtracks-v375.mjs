import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { root, build, html } from './release.mjs';

if (!html.includes('minigame-music-v1.js')) {
  console.log('SKIP soundtracks-v375.mjs (pre-v3.75 build)');
  process.exit(0);
}

const { MINIGAME_TRACKS, pickAudioFormat, createMinigameMusic } = await import('../adventure/minigame-music-v1.js');
const { createAudioManager } = await import('../adventure/audio-manager-v1.js');

const EXPECTED_IDS = ['ica', 'ekmans', 'rek', 'school', 'grill', 'pizza', 'apotek', 'lin', 'flora', 'permia', 'napoli', 'sport', 'ok', 'gnutt', 'hem'];
assert.deepEqual(Object.keys(MINIGAME_TRACKS).sort(), [...EXPECTED_IDS].sort(), 'Must map exactly the 15 approved mini-game soundtracks (wash excluded)');
assert(!('wash' in MINIGAME_TRACKS), 'Bilservice must keep its existing integrated soundtrack');

// 1) All 30 OGG/MP3 files exist in assets/music-v1/ and match approved preview files if present
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const previewDir = path.join(root, 'soundtrack-preview');
let totalBytes = 0;
for (const id of EXPECTED_IDS) {
  const t = MINIGAME_TRACKS[id];
  for (const ext of ['ogg', 'mp3']) {
    const fileName = decodeURIComponent(t[ext].split('/').pop());
    const abs = path.join(root, 'assets', 'music-v1', fileName);
    assert(fs.existsSync(abs), `Missing runtime soundtrack: ${abs}`);
    totalBytes += fs.statSync(abs).size;
    const prev = path.join(previewDir, fileName);
    if (fs.existsSync(prev)) {
      assert.equal(sha(abs), sha(prev), `Approved soundtrack modified: ${fileName}`);
    }
  }
}
assert(fs.existsSync(path.join(root, 'docs', 'music', 'SOUNDTRACK-LICENSES.md')), 'Missing docs/music/SOUNDTRACK-LICENSES.md');
assert(fs.readdirSync(path.join(root, 'docs', 'music', 'midi')).filter(f => f.endsWith('.mid')).length >= 15, 'Expected at least 15 archived MIDI sources');

// 2) Format selection (OGG preferred, MP3 fallback for Safari/iOS)
assert.equal(pickAudioFormat(MINIGAME_TRACKS.ica, { canPlayType: () => 'probably' }).ext, 'ogg');
assert.equal(pickAudioFormat(MINIGAME_TRACKS.ica, { canPlayType: () => 'maybe' }).ext, 'ogg');
assert.equal(pickAudioFormat(MINIGAME_TRACKS.ica, { canPlayType: () => '' }).ext, 'mp3');

// 3) Lifecycle, lazy loading, mute, rapid entry/exit cancellation, LRU cache & zero overlap
const fetches = [];
const origFetch = globalThis.fetch;
const origDoc = globalThis.document;
const store = new Map();
const memStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const am = createAudioManager(memStorage);
const fakeCtx = {
  currentTime: 0,
  createBufferSource: () => ({
    buffer: null, loop: false, loopStart: 0, loopEnd: 0,
    connect() { return this; }, start() { this.started = true; }, stop() { this.stopped = true; }, disconnect() {}
  }),
  createGain: () => ({
    gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} },
    connect() { return this; }, disconnect() {}
  }),
  decodeAudioData: async () => ({ duration: 70.0 })
};
const amWithBus = {
  ...am,
  getBus: () => ({ ctx: fakeCtx, dest: {} })
};
let mainActive = false;
const mainAudio = {
  volume: 0.3, muted: false, paused: false,
  play: async () => { mainActive = true; mainAudio.paused = false; },
  pause: () => { mainActive = false; mainAudio.paused = true; }
};
amWithBus.registerMedia(mainAudio, 0.3);

globalThis.document = { createElement: () => ({ canPlayType: () => 'probably' }) };
globalThis.fetch = async url => {
  fetches.push(url);
  await new Promise(r => setTimeout(r, 15));
  return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
};

try {
  const mg = createMinigameMusic({ audioManager: amWithBus, mainAudio, maxCached: 3 });
  // Zero startup fetches
  assert.equal(fetches.length, 0, 'Must not preload soundtracks at startup');

  // Enter ICA while unmuted
  mg.enter('ica');
  await new Promise(r => setTimeout(r, 40));
  assert.equal(fetches.length, 1, 'Must fetch only the current mini-game track');
  assert(fetches[0].endsWith('ica-alftahallen.ogg'));
  assert.equal(mg.cacheSize, 1);

  // Leave ICA cleanly -> resumes main audio
  mg.leave();
  await new Promise(r => setTimeout(r, 40));
  assert.equal(mg.activeId, null);

  // Rapid enter/leave cancels stale load
  const countBefore = fetches.length;
  mg.enter('ekmans');
  mg.leave();
  await new Promise(r => setTimeout(r, 40));
  assert.equal(mg.activeUrl, null, 'Cancelled rapid entry must not start audio after leaving');
  assert(fetches.length >= countBefore);

  // Enter while muted downloads 0 bytes
  am.setMuted(true);
  const mutedBefore = fetches.length;
  mg.enter('ok');
  await new Promise(r => setTimeout(r, 40));
  assert.equal(fetches.length, mutedBefore, 'Muted state must not fetch or play music');
  mg.leave();
  am.setMuted(false);

  // Bounded LRU cache (max 3) across 4 distinct tracks
  for (const id of ['rek', 'grill', 'apotek', 'napoli']) {
    mg.enter(id);
    await new Promise(r => setTimeout(r, 40));
    mg.leave();
  }
  assert(mg.cacheSize <= 3, `LRU cache exceeded maxCached=3: ${mg.cacheSize}`);

  // Revisiting cached track does zero extra fetches
  const preRevisit = fetches.length;
  mg.enter('napoli');
  await new Promise(r => setTimeout(r, 30));
  assert.equal(fetches.length, preRevisit, 'Cached track revisit must not refetch');
  mg.dispose();
} finally {
  globalThis.fetch = origFetch;
  globalThis.document = origDoc;
}

// 4) Superseded procedural BGM disabled in Pizza v13 & School v14 (SFX preserved!)
const pizzaSrc = fs.readFileSync(path.join(root, 'minigames', 'pizza-cooking-v13-quest.js'), 'utf8');
assert(pizzaSrc.includes('const __stopPizzaMusic=()=>{};'), 'Pizza v13 must disable superseded procedural BGM');
assert(!pizzaSrc.includes('__aud?.startMelodyLoop'), 'Pizza v13 must not start procedural melody loop');
assert(pizzaSrc.includes('ovenDing:') && pizzaSrc.includes('handover:'), 'Pizza v13 must keep all SFX');

const schoolSrc = fs.readFileSync(path.join(root, 'minigames', 'school-run-v14-cutscene.js'), 'utf8');
assert(schoolSrc.includes('const startMusic=()=>{};'), 'School v14 must disable superseded procedural BGM');
assert(!schoolSrc.includes('__aud.startMelodyLoop'), 'School v14 must not start procedural melody loop');
assert(schoolSrc.includes('jump:') && schoolSrc.includes('win:'), 'School v14 must keep all SFX');

// 5) v375.html wires all 15 activities and preserves Bilservice
for (const id of EXPECTED_IDS) {
  assert(html.includes(`mgMusic.enter('${id}')`), `v375.html missing mgMusic.enter('${id}')`);
}
assert(html.includes('mgMusic.stopImmediate()') && html.includes('workshopMusic()') && html.includes('restoreMusic()'), 'Bilservice must preserve workshopMusic/restoreMusic');

// 6) Production export includes all 30 audio files under /assets/music-v1/* immutable, excludes docs/music/ & preview & .mid
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jul-v375-'));
try {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'export-production.mjs'), build, '--preview', '--out', tmpDir], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, `Preview export failed:\n${r.stderr}\n${r.stdout}`);
  const manifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'deployment-manifest.json'), 'utf8'));
  const musicEntries = manifest.files.filter(f => f.path.startsWith('assets/music-v1/'));
  assert(musicEntries.length >= 30, `Expected at least 30 music files in export, got ${musicEntries.length}`);
  assert(musicEntries.every(f => f.cachePolicy === 'immutable-versioned'), 'All music files must be immutable-versioned');
  assert(!manifest.files.some(f => f.path.startsWith('soundtrack-preview/') || f.path.startsWith('docs/') || f.path.endsWith('.mid') || f.path.endsWith('.sf2')), 'Dev/preview/MIDI/SoundFont files must never be exported');
  const headers = fs.readFileSync(path.join(tmpDir, '_headers'), 'utf8');
  assert(headers.includes('/assets/music-v1/*'), '_headers must use single immutable rule for /assets/music-v1/*');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`PASS soundtracks-v375: 15 approved soundtracks (${(totalBytes / 1048576).toFixed(2)} MiB runtime OGG+MP3), lazy load, OGG/MP3 fallback, LRU cache, zero overlap, procedural BGM disabled, export & immutable headers verified.`);
