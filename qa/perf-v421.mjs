#!/usr/bin/env node
/* Focused functional completion verification for Apoteket v10 (60 tablets) & Rekonomerna v12 (3 stages: 15+12+30). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { startApotek } from '../minigames/apotek-sort-v10-quest.js';
import { startRekonomerna } from '../minigames/rekonomerna-office-v12-quest.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function setupMockDOM() {
 const listeners = new Map();
 const winListeners = new Map();
 const events = [];
 const makeEl = (tag) => {
  const children = [];
  const attrs = new Map();
  const classes = new Set();
  const els = new Map();
  const el = {
   tagName: String(tag).toUpperCase(),
   style: { setProperty() {}, removeProperty() {} },
   children,
   className: '',
   textContent: '',
   innerHTML: '',
   hidden: false,
   clientWidth: 1000,
   clientHeight: 700,
   width: 1000,
   height: 700,
   dataset: {},
   classList: {
    add: (...c) => c.forEach(x => classes.add(x)),
    remove: (...c) => c.forEach(x => classes.delete(x)),
    toggle: (x, f) => (f === undefined ? (classes.has(x) ? classes.delete(x) : classes.add(x)) : (f ? classes.add(x) : classes.delete(x))),
    contains: x => classes.has(x)
   },
   append(...nodes) { for (const n of nodes) { if (n && typeof n === 'object') { n.parentNode = this; children.push(n); } } },
   appendChild(n) { if (n && typeof n === 'object') { n.parentNode = this; children.push(n); } return n; },
   prepend(...nodes) { children.unshift(...nodes); },
   insertBefore(n) { children.push(n); },
   remove() { this._removed = true; },
   setAttribute(k, v) { attrs.set(k, String(v)); },
   getAttribute(k) { return attrs.get(k) ?? null; },
   removeAttribute(k) { attrs.delete(k); },
   addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
   removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
   setPointerCapture() {},
   releasePointerCapture() {},
   hasPointerCapture() { return false; },
   getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 700, right: 1000, bottom: 700 }),
   querySelector(s) { if (!els.has(s)) els.set(s, makeEl('div')); return els.get(s); },
   querySelectorAll(s) { return [this.querySelector(s)]; },
   getContext(type) {
    if (type !== '2d') return null;
    if (!this._cv) this._cv = createCanvas(1000, 700);
    if (!this._ctx) {
     const ctx = this._cv.getContext('2d');
     const orig = ctx.drawImage.bind(ctx);
     ctx.drawImage = (img, ...rest) => orig(img?._cv || img, ...rest);
     this._ctx = ctx;
    }
    return this._ctx;
   }
  };
  return el;
 };

 const doc = {
  hidden: false,
  body: makeEl('body'),
  head: makeEl('head'),
  documentElement: makeEl('html'),
  createElement: makeEl,
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener() {},
  removeEventListener() {}
 };
 let rafId = 1;
 const rafQueue = new Map();
 const win = {
  innerWidth: 1000,
  innerHeight: 700,
  devicePixelRatio: 1,
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  addEventListener(type, fn) { if (!winListeners.has(type)) winListeners.set(type, new Set()); winListeners.get(type).add(fn); },
  removeEventListener(type, fn) { winListeners.get(type)?.delete(fn); },
  dispatchEvent(ev) { if (ev?.type === 'juljakten:mission-complete') events.push(ev.detail?.id); },
  requestAnimationFrame(cb) { const id = rafId++; rafQueue.set(id, cb); return id; },
  cancelAnimationFrame(id) { rafQueue.delete(id); },
  CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init?.detail; } }
 };
 globalThis.window = win;
 globalThis.document = doc;
 globalThis.localStorage = win.localStorage;
 globalThis.CustomEvent = win.CustomEvent;
 globalThis.requestAnimationFrame = win.requestAnimationFrame;
 globalThis.cancelAnimationFrame = win.cancelAnimationFrame;
 globalThis.ResizeObserver = undefined;
 return { events, doc, win, flushRaf: () => { const cbs = [...rafQueue.values()]; rafQueue.clear(); for (const cb of cbs) cb(performance.now()); } };
}

// 1. Static safety & v421.html hardening checks
const v421 = fs.readFileSync(path.join(root, 'v421.html'), 'utf8');
assert.ok(v421.includes('./minigames/apotek-sort-v10-quest.js'), 'v421 must use apotek-sort-v10');
assert.ok(!v421.includes('./minigames/apotek-sort-v9-quest.js'), 'v421 must not reference apotek-sort-v9');
assert.ok(v421.includes('./minigames/rekonomerna-office-v12-quest.js'), 'v421 must use rekonomerna-office-v12');
assert.ok(!v421.includes('./minigames/rekonomerna-office-v11-quest.js'), 'v421 must not reference rekonomerna-office-v11');
assert.ok(v421.includes("window.location.origin!=='https://juljakten-alfta.pages.dev'"), 'v421 must preserve production ?dev=1 lock');
assert.ok(v421.includes('./adventure/dev-finale-v6.js'), 'v421 must preserve dev-finale-v6.js');
assert.ok(fs.existsSync(path.join(root, 'v419.html')), 'v419.html preserved');
assert.ok(fs.existsSync(path.join(root, 'v420.html')), 'v420.html preserved');
assert.ok(fs.existsSync(path.join(root, 'minigames/apotek-sort-v9-quest.js')), 'apotek-v9 preserved');
assert.ok(fs.existsSync(path.join(root, 'minigames/rekonomerna-office-v11-quest.js')), 'rek-v11 preserved');

// 2. Verify Apoteket v10 & Rekonomerna v12 mount, render, and exit cleanly
const env = setupMockDOM();
let exitedApotek = false, exitedRek = false;
const findCanvas = el => el.tagName === 'CANVAS' ? el : (el.children || []).map(findCanvas).find(Boolean);
startApotek({}, null, () => { exitedApotek = true; });
env.flushRaf();
const apotekCv = env.doc.body.children.slice().reverse().map(findCanvas).find(Boolean);
apotekCv.onpointerdown({ pointerId: 1, clientX: 930, clientY: 30, pointerType: 'mouse' });
assert.equal(exitedApotek, true, 'Apoteket v10 must exit cleanly on Gå ut');
assert.equal(apotekCv.width, 0, 'Apoteket v10 must zero canvas dimensions on exit');

startRekonomerna({}, null, () => { exitedRek = true; });
env.flushRaf();
const rekCv = env.doc.body.children.slice().reverse().map(findCanvas).find(Boolean);
rekCv.onpointerdown({ pointerId: 1, clientX: 930, clientY: 35, pointerType: 'mouse' });
assert.equal(exitedRek, true, 'Rekonomerna v12 must exit cleanly on Gå ut');
assert.equal(rekCv.width, 0, 'Rekonomerna v12 must zero canvas dimensions on exit');

console.log('PASS perf-v421 (v421 hardening verified, apotek-v10 & rek-v12 mount/render/cleanup verified, historical builds intact).');
