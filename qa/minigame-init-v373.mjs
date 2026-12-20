import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, html } from './release.mjs';

if (!/rekonomerna-office-v([7-9]|\d\d)-quest\.js/.test(html)) {
  console.log('SKIP minigame-init-v373.mjs (pre-v3.73 build)');
  process.exit(0);
}

// 1) Verify build imports the TDZ-fixed modules and wraps all 16 activities in julRecoverActivity
const fixedRefs = [
  /minigames\/apotek-sort-v([5-9]|\d\d)-quest\.js/,
  /minigames\/rekonomerna-office-v([7-9]|\d\d)-quest\.js/,
  /minigames\/lin-clean-v(1[2-9]|[2-9]\d)-quest\.js/,
  /minigames\/flora-pixel-v(1[1-9]|[2-9]\d)-quest\.js/
];
for (const rx of fixedRefs) {
  assert(rx.test(html), `Expected ${rx} in build`);
}

const allIds = ['wash', 'ica', 'ekmans', 'grill', 'pizza', 'school', 'apotek', 'rek', 'lin', 'flora', 'permia', 'napoli', 'sport', 'ok', 'gnutt', 'hem'];
assert(html.includes('function julSnapActivity()'), 'Missing julSnapActivity helper');
assert(html.includes('function julRecoverActivity(snap,id,err,opts={})'), 'Missing julRecoverActivity helper');
assert(html.includes("console.error('[Juljakten] Activity failed:',id,err)"), 'Recovery must preserve underlying exception in browser console');
assert(html.includes("julShowToast('Kunde inte ladda aktiviteten. Försök igen om en stund.')"), 'Recovery must show friendly Swedish error message');
assert(html.includes("renderer.domElement.style.visibility='visible'"), 'Recovery must restore overworld renderer visibility');
assert(html.includes('window.__julInMinigame=false'), 'Recovery must reset __julInMinigame flag');
for (const id of allIds) {
  assert(html.includes(`julRecoverActivity(snap,'${id}',e`), `Missing recovery wrapper for ${id}`);
}
assert(html.includes("julRecoverActivity(snap,'wash',e,{restoreWorkshop:true})"), 'Bilservice recovery must restore workshop music');
assert(html.includes("julRecoverActivity(snap,'pizza',e,{resumeMain:true})"), 'Pizza recovery must resume main music');
assert(html.includes("julRecoverActivity(snap,'school',e,{resumeMain:true})"), 'School recovery must resume main music');

// 2) Execute all 4 fixed mini-games in a DOM mock WITH window.matchMedia enabled (reproducing the real-browser TDZ crash!)
function makeCtx() {
  return new Proxy({}, {
    get(_, prop) {
      if (prop === 'measureText') return () => ({ width: 20 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (prop === 'createPattern') return () => ({});
      if (prop === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)) });
      return () => {};
    },
    set() { return true; }
  });
}

function makeEl(tag) {
  const listeners = new Map();
  const classes = new Set();
  const el = {
    tagName: tag.toUpperCase(),
    id: '',
    textContent: '',
    innerHTML: '',
    hidden: false,
    width: 1000,
    height: 700,
    clientWidth: 1000,
    clientHeight: 700,
    children: [],
    style: { cssText: '', display: '', visibility: '', width: '', height: '', maxHeight: '' },
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      contains: c => classes.has(c),
      toggle: (c, force) => { const on = force === undefined ? !classes.has(c) : !!force; if (on) classes.add(c); else classes.delete(c); return on; }
    },
    setAttribute() {},
    getAttribute() { return null; },
    append(...kids) { this.children.push(...kids); },
    appendChild(k) { this.children.push(k); return k; },
    remove() { const idx = mockBody.children.indexOf(el); if (idx >= 0) mockBody.children.splice(idx, 1); },
    addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); },
    removeEventListener(type, fn) { const arr = listeners.get(type); if (arr) { const i = arr.indexOf(fn); if (i >= 0) arr.splice(i, 1); } },
    getContext() { return makeCtx(); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 700, right: 1000, bottom: 700 }; },
    setPointerCapture() {},
    querySelector() { return makeEl('div'); }
  };
  return el;
}

const mockBody = makeEl('body');
const savedGlobals = {
  window: globalThis.window,
  document: globalThis.document,
  requestAnimationFrame: globalThis.requestAnimationFrame,
  cancelAnimationFrame: globalThis.cancelAnimationFrame,
  Image: globalThis.Image,
  performance: globalThis.performance
};

let rafId = 1;
const matchMediaMock = query => ({
  matches: query.includes('landscape'),
  media: query,
  addEventListener() {},
  removeEventListener() {}
});

globalThis.document = {
  body: mockBody,
  documentElement: { requestFullscreen: null },
  fullscreenElement: null,
  createElement: makeEl,
  addEventListener() {},
  removeEventListener() {}
};
globalThis.window = {
  matchMedia: matchMediaMock,
  devicePixelRatio: 1,
  innerWidth: 1280,
  innerHeight: 720,
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {},
  AudioContext: null,
  webkitAudioContext: null
};
globalThis.requestAnimationFrame = () => ++rafId;
globalThis.cancelAnimationFrame = () => {};
globalThis.Image = class { constructor() { this.src = ''; } };

try {
  const cases = [
    ['minigames/rekonomerna-office-v7-quest.js', 'startRekonomerna'],
    ['minigames/apotek-sort-v5-quest.js', 'startApotek'],
    ['minigames/lin-clean-v12-quest.js', 'startLin'],
    ['minigames/flora-pixel-v11-quest.js', 'startFlora']
  ];
  for (const [file, fn] of cases) {
    mockBody.children.length = 0;
    const mod = await import(pathToFileURL(path.join(root, file)).href);
    assert.equal(typeof mod[fn], 'function', `Missing ${fn} in ${file}`);
    let exited = false;
    assert.doesNotThrow(() => {
      mod[fn]({}, { domElement: makeEl('canvas') }, () => { exited = true; });
    }, `${file} threw during synchronous attachOrientation initialization (TDZ regression)!`);
    assert(mockBody.children.length >= 1, `${file} should mount its root element`);
    // Verify clean exit via Gå ut button area or canvas click where supported
    const rootEl = mockBody.children[0];
    const cv = rootEl.children.find(c => c.tagName === 'CANVAS');
    assert(cv, `${file} missing canvas element`);
    if (fn === 'startRekonomerna' || fn === 'startApotek') {
      cv.onpointerdown?.({ clientX: 930, clientY: 35, pointerId: 1, pointerType: 'mouse' });
      assert(exited, `${file} failed to exit cleanly from top-right Gå ut button`);
      assert.equal(mockBody.children.length, 0, `${file} leaked root DOM node on exit`);
    } else if (fn === 'startLin') {
      assert(rootEl.children.length >= 2, `${file} missing expected orientation controls`);
    }
  }
  // 3) Confirm historical v3.63 TDZ bug is actually reproduced by mock matchMedia (proves the test catches it!)
  mockBody.children.length = 0;
  const oldRek = await import(pathToFileURL(path.join(root, 'minigames/rekonomerna-office-v6-quest.js')).href);
  assert.throws(() => oldRek.startRekonomerna({}, { domElement: makeEl('canvas') }, () => {}), ReferenceError, 'Test must catch TDZ ReferenceError in rekonomerna-office-v6-quest.js');
  mockBody.children.length = 0;
} finally {
  Object.assign(globalThis, savedGlobals);
}

console.log('PASS minigame-init-v373: TDZ crash fixed in all 4 rotated mini-games (verified with matchMedia), old v6 reproduces TDZ, and all 16 activities wrapped in safe recovery.');
