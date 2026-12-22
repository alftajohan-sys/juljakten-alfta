#!/usr/bin/env node
/* Focused regression & compatibility test suite for Juljakten v4.15 mobile fullscreen.
 * Covers:
 *  - Native Fullscreen API whole-document targeting (document.documentElement, NOT canvas)
 *  - Chrome Android mobile auto-fullscreen on "Starta Spelet"
 *  - iPhone Safari graceful fallback (hidden toggle, no error, no warning, normal startup)
 *  - iPadOS Safari & WebKit prefixed API support
 *  - Social media in-app browsers (both blocked fullscreenEnabled=false and rejected Promise)
 *  - Desktop Chrome (no forced auto-fullscreen on Start; discreet toggle works cleanly)
 *  - Exact Swedish labels ("Helskärm" / "Avsluta helskärm") and state sync on external exit
 *  - Production export Permissions-Policy explicitly permitting fullscreen=(self) without weakening security headers
 *  - Preservation of approved v414.html and release-config gate
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
 createFullscreenController,
 canUseFullscreen,
 isLikelyMobile,
 isInAppBrowser,
 isIOSPhone,
 LABEL_ENTER,
 LABEL_EXIT
} from '../adventure/fullscreen-v1.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeEventTarget() {
 const map = new Map();
 return {
  addEventListener(type, fn) {
   if (!map.has(type)) map.set(type, new Set());
   map.get(type).add(fn);
  },
  removeEventListener(type, fn) {
   map.get(type)?.delete(fn);
  },
  dispatchEvent(ev) {
   for (const fn of [...(map.get(ev.type) || [])]) fn(ev);
   return true;
  }
 };
}

function makeButton() {
 const et = makeEventTarget();
 const attrs = new Map();
 return {
  ...et,
  hidden: true,
  textContent: '',
  title: '',
  setAttribute(k, v) { attrs.set(k, String(v)); },
  getAttribute(k) { return attrs.get(k) ?? null; },
  removeAttribute(k) { attrs.delete(k); },
  click() { this.dispatchEvent({ type: 'click', stopPropagation() {} }); }
 };
}

function makeMockEnv({
 ua,
 platform = '',
 maxTouchPoints = 0,
 pointerCoarse = false,
 pointerFine = true,
 width = 1280,
 height = 800,
 fullscreenEnabled = true,
 webkitOnly = false,
 rejectFullscreen = false,
 throwOptions = false
}) {
 const winEt = makeEventTarget();
 const docEt = makeEventTarget();
 const vvEt = makeEventTarget();
 let fsEl = null;
 let reqCalls = [];
 let exitCalls = 0;
 let resizeCount = 0;
 winEt.addEventListener('resize', () => { resizeCount++; });

 const classes = new Set();
 const styles = new Map();
 const docEl = {
  classList: {
   toggle(c, v) { if (v) classes.add(c); else classes.delete(c); },
   contains(c) { return classes.has(c); }
  },
  style: {
   setProperty(k, v) { styles.set(k, v); },
   getPropertyValue(k) { return styles.get(k) || ''; }
  }
 };

 const doEnter = (opts) => {
  reqCalls.push({ el: docEl, opts });
  if (throwOptions && opts !== undefined) throw new TypeError('Options unsupported');
  if (rejectFullscreen) return Promise.reject(new Error('NotAllowedError'));
  fsEl = docEl;
  docEt.dispatchEvent({ type: webkitOnly ? 'webkitfullscreenchange' : 'fullscreenchange' });
  return webkitOnly ? undefined : Promise.resolve();
 };

 if (fullscreenEnabled !== undefined) {
  if (!webkitOnly) {
   docEl.requestFullscreen = doEnter;
  } else {
   docEl.webkitRequestFullscreen = () => doEnter(undefined);
  }
 }

 const doc = {
  ...docEt,
  documentElement: docEl
 };
 if (webkitOnly) {
  doc.webkitFullscreenEnabled = fullscreenEnabled;
  Object.defineProperty(doc, 'webkitFullscreenElement', { get: () => fsEl });
  doc.webkitExitFullscreen = () => {
   exitCalls++;
   fsEl = null;
   docEt.dispatchEvent({ type: 'webkitfullscreenchange' });
  };
 } else {
  doc.fullscreenEnabled = fullscreenEnabled;
  Object.defineProperty(doc, 'fullscreenElement', { get: () => fsEl });
  doc.exitFullscreen = () => {
   exitCalls++;
   fsEl = null;
   docEt.dispatchEvent({ type: 'fullscreenchange' });
   return Promise.resolve();
  };
 }

 const win = {
  ...winEt,
  innerWidth: width,
  innerHeight: height,
  visualViewport: { ...vvEt, width, height },
  matchMedia(q) {
   if (q === '(pointer: coarse)') return { matches: pointerCoarse };
   if (q === '(any-pointer: coarse)') return { matches: pointerCoarse };
   if (q === '(pointer: fine)') return { matches: pointerFine };
   return { matches: false };
  },
  requestAnimationFrame(cb) { cb(); return 1; },
  cancelAnimationFrame() {}
 };

 const nav = { userAgent: ua, platform, maxTouchPoints };
 return {
  win, doc, nav, docEl, classes, styles,
  getReqCalls: () => reqCalls,
  getExitCalls: () => exitCalls,
  getResizeCount: () => resizeCount,
  simulateExternalExit() {
   fsEl = null;
   docEt.dispatchEvent({ type: webkitOnly ? 'webkitfullscreenchange' : 'fullscreenchange' });
  }
 };
}

// 1. Chrome Android: auto-enters whole-document fullscreen on "Starta Spelet", updates labels, handles exit
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  pointerCoarse: true, pointerFine: false, width: 412, height: 915, maxTouchPoints: 5
 });
 const fs = createFullscreenController(env);
 const btn = makeButton();
 fs.registerButton(btn);

 assert.equal(fs.canUseFullscreen(), true);
 assert.equal(fs.isLikelyMobile(), true);
 assert.equal(btn.hidden, false);
 assert.equal(btn.getAttribute('aria-label'), LABEL_ENTER);
 assert.ok(btn.textContent.includes('Helskärm'));

 const entered = await fs.enterOnMobileStart();
 assert.equal(entered, true, 'Chrome Android should enter fullscreen on Starta Spelet');
 assert.equal(env.getReqCalls().length, 1);
 assert.equal(env.getReqCalls()[0].el, env.docEl, 'Must target document.documentElement');
 assert.deepEqual(env.getReqCalls()[0].opts, { navigationUI: 'hide' });
 assert.equal(fs.isFullscreen(), true);
 assert.equal(btn.getAttribute('aria-label'), LABEL_EXIT);
 assert.ok(btn.textContent.includes('Avsluta helskärm'));
 assert.equal(btn.getAttribute('aria-pressed'), 'true');
 assert.ok(env.getResizeCount() >= 1, 'Entering fullscreen must trigger resize sync');

 // External exit (e.g. Android back/swipe gesture)
 env.simulateExternalExit();
 assert.equal(fs.isFullscreen(), false);
 assert.equal(btn.getAttribute('aria-label'), LABEL_ENTER);
 assert.equal(btn.getAttribute('aria-pressed'), 'false');

 // Manual toggle enter & exit
 btn.click();
 await Promise.resolve();
 assert.equal(fs.isFullscreen(), true);
 btn.click();
 await Promise.resolve();
 assert.equal(fs.isFullscreen(), false);
 assert.equal(env.getExitCalls(), 1);
 fs.dispose();
}

// 2. iPhone Safari: fullscreen API unavailable -> graceful no-op, button hidden, zero errors
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  pointerCoarse: true, pointerFine: false, width: 390, height: 844, maxTouchPoints: 5,
  fullscreenEnabled: false
 });
 const fs = createFullscreenController(env);
 const btn = makeButton();
 fs.registerButton(btn);

 assert.equal(isIOSPhone(env.nav), true);
 assert.equal(fs.canUseFullscreen(), false);
 assert.equal(btn.hidden, true, 'iPhone Safari must hide unsupported fullscreen button');
 assert.equal(await fs.enterOnMobileStart(), false);
 assert.equal(await fs.toggleFullscreen(), false);
 assert.equal(env.styles.get('--jul-vh'), '844px', 'visualViewport height still synced for iPhone Safari');
 fs.dispose();
}

// 3. iPadOS Safari (webkit-prefixed fullscreen API, MacIntel desktop UA masquerade)
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  platform: 'MacIntel', maxTouchPoints: 5, pointerCoarse: true, pointerFine: false, width: 1024, height: 768,
  fullscreenEnabled: true, webkitOnly: true
 });
 const fs = createFullscreenController(env);
 assert.equal(fs.canUseFullscreen(), true);
 assert.equal(fs.isLikelyMobile(), true);
 assert.equal(await fs.enterOnMobileStart(), true);
 assert.equal(fs.isFullscreen(), true);
 assert.equal(await fs.exitFullscreen(), true);
 assert.equal(fs.isFullscreen(), false);
 fs.dispose();
}

// 4. Social media in-app browser (Facebook/Instagram Android WebView) rejecting requestFullscreen
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/488.0.0.0;]',
  pointerCoarse: true, pointerFine: false, width: 393, height: 851, maxTouchPoints: 5,
  fullscreenEnabled: true, rejectFullscreen: true
 });
 const fs = createFullscreenController(env);
 const btn = makeButton();
 fs.registerButton(btn);
 assert.equal(isInAppBrowser(env.nav), true);
 assert.equal(await fs.enterOnMobileStart(), false, 'Rejected in-app fullscreen must resolve cleanly to false');
 assert.equal(fs.isFullscreen(), false);
 assert.equal(btn.getAttribute('aria-pressed'), 'false');
 fs.dispose();
}

// 5. Options-object TypeError fallback (older WebViews)
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (Linux; Android 11; Moto G) AppleWebKit/537.36 Chrome/95.0 Mobile Safari/537.36',
  pointerCoarse: true, pointerFine: false, width: 360, height: 780, maxTouchPoints: 5,
  throwOptions: true
 });
 const fs = createFullscreenController(env);
 assert.equal(await fs.enterOnMobileStart(), true, 'Must retry requestFullscreen() without options when options throws TypeError');
 assert.equal(env.getReqCalls().length, 2);
 fs.dispose();
}

// 6. Desktop Chrome: does NOT force fullscreen on Starta Spelet, but manual toggle works
{
 const env = makeMockEnv({
  ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  pointerCoarse: false, pointerFine: true, width: 1440, height: 900
 });
 const fs = createFullscreenController(env);
 const btn = makeButton();
 fs.registerButton(btn);
 assert.equal(fs.isLikelyMobile(), false);
 assert.equal(await fs.enterOnMobileStart(), false, 'Desktop must NOT auto-enter fullscreen on Start');
 assert.equal(env.getReqCalls().length, 0);
 assert.equal(btn.hidden, false, 'Desktop still gets discreet Helskärm toggle');
 assert.equal(await fs.toggleFullscreen(), true);
 assert.equal(fs.isFullscreen(), true);
 fs.dispose();
}

// 7. Static & header contract verification on v415.html + export-production.mjs + v414 preservation
const v415 = fs.readFileSync(path.join(root, 'v415.html'), 'utf8');
const v414 = fs.readFileSync(path.join(root, 'v414.html'), 'utf8');
const exporter = fs.readFileSync(path.join(root, 'scripts/export-production.mjs'), 'utf8');
const relCfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/release-config.json'), 'utf8'));

assert.ok(v415.includes('viewport-fit=cover'), 'v415.html must enable viewport-fit=cover for notches/safe areas');
assert.ok(v415.includes('./adventure/fullscreen-v1.js'), 'v415.html must load adventure/fullscreen-v1.js');
assert.ok(v415.includes('id="julMenuFullscreen"'), 'v415.html must include start-screen fullscreen toggle');
assert.ok(v415.includes('id="fullscreenToggle"'), 'v415.html must include overworld fullscreen toggle');
assert.ok(v415.includes('enterOnMobileStart'), 'v415.html must invoke enterOnMobileStart on Starta Spelet');
assert.ok(!v415.includes('serviceWorker'), 'v415.html must NOT add a service worker');
assert.ok(v414.length > 100000 && !v414.includes('fullscreen-v1.js'), 'Approved v414.html must remain untouched');
assert.match(
 exporter,
 /Permissions-Policy:\s*camera=\(\),\s*microphone=\(\),\s*geolocation=\(\),\s*fullscreen=\(self\)/,
 'export-production.mjs must permit fullscreen=(self) while preserving camera/microphone/geolocation restrictions'
);
assert.match(exporter, /X-Frame-Options:\s*DENY/, 'X-Frame-Options: DENY must remain intact');
assert.match(exporter, /X-Content-Type-Options:\s*nosniff/, 'X-Content-Type-Options: nosniff must remain intact');
assert.equal(relCfg.approvedProductionBuild, null, 'Production gate must stay locked');
assert.equal(relCfg.stagingBuild, 'v414.html', 'Staging build config must remain unchanged');

console.log('PASS fullscreen-v415 (Chrome Android, iPhone Safari, iPadOS, in-app WebView, Desktop, Permissions-Policy, v414 intact).');
