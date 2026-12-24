import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { root, build, html } from './release.mjs';

if (!html.includes('assets/favicon-v1.svg')) {
  console.log('SKIP public-v372.mjs (pre-v3.72 build)');
  process.exit(0);
}

// 1) Language, metadata, title, and favicon checks
assert(/<html\s+lang="sv">/i.test(html), 'Missing lang="sv" on <html>');
assert(html.includes('<title>Juljakten i Alfta</title>'), 'Unexpected <title>');
assert(html.includes('<link rel="icon" type="image/svg+xml" href="./assets/favicon-v1.svg">'), 'Missing SVG favicon link');
const favPath = path.join(root, 'assets', 'favicon-v1.svg');
assert(fs.existsSync(favPath), 'assets/favicon-v1.svg missing');
const favSvg = fs.readFileSync(favPath, 'utf8');
assert(favSvg.includes('<svg') && favSvg.includes('viewBox="0 0 64 64"'), 'Invalid favicon SVG');

// 2) Developer-only UI hidden by default & gated strictly on ?dev=1
assert(html.includes('<header id="devHeader" hidden>'), 'devHeader must be hidden by default');
assert(html.includes('<div id="zoomTools" hidden>'), 'zoomTools must be hidden by default');
assert(html.includes('<button id=debug hidden>'), 'debug button must be hidden by default');
assert(html.includes('#devHeader[hidden],#zoomTools[hidden],#debug[hidden]{display:none!important}'), 'hidden dev UI must enforce display:none!important');
assert(html.includes('const __julDev=(()=>{try{return new URLSearchParams(window.location.search).get(\'dev\')===\'1\'}catch{return false}})();')||html.includes('const __julDev=(()=>{try{return window.location.origin!==\'https://juljakten-alfta.pages.dev\'&&new URLSearchParams(window.location.search).get(\'dev\')===\'1\'}catch{return false}})();'), 'Missing strict ?dev=1 check in julGameBoot');
assert(html.includes('document.querySelector(\'#debug\').onclick=()=>{if(__julDev)show=!show;};'), 'debug collision view click must be gated on __julDev');
assert(/renderer\.domElement\.addEventListener\('wheel',e=>\{if\(!__julDev(?:\|\|isDiplomaBlocking\(\))?\)return;/.test(html), 'wheel zoom must be gated on __julDev');
assert(html.includes('const speed=delivery?340:(__julDev&&keys.shift?465:155);'), 'shift sprint shortcut must be gated on __julDev');
assert(html.includes('if(devMode){') && html.includes('mountDevFinaleMenu({'), '6-option dev finale menu must remain available under ?dev=1');

// 3) No legacy public-facing English/debug labels or raw error tooltips
for (const bad of ['ALFTA · ASSET GALLERY', 'draft previews', 'b.title=e.name', 'Ljudfel: ']) {
  assert(!html.includes(bad), `Unexpected dev/raw string in ${build}: ${bad}`);
}
assert(html.includes('if(__julDev)document.querySelector(\'#status\').textContent=\'3D prototype · 40° camera\';'), '3D prototype status must be dev-only');
assert(html.includes('if(__julDev)document.querySelector(\'#status\').textContent=fade?'), '2D fade debug status must be dev-only');
assert(html.includes('julShowToast(\'3D-vy kunde inte startas – visar förenklad karta.\''), 'WebGL fallback must show friendly Swedish message');
assert(html.includes('julShowToast(\'Kunde inte ladda aktiviteten. Försök igen om en stund.\')'), 'Activity load errors must show friendly Swedish message');

// 4) Public HUD, responsive layout, mute, skip, SKJUT! and victory controls
assert(html.includes('button:not(#musicToggle):not(#julRotateMap):not(.map-entrance)'), 'z-index reset must preserve #musicToggle/#julRotateMap/.map-entrance stacking');
assert(html.includes('body #julStart .jul-film-skip,body #julFinaleCine .fc-skip,body #julVictoryCine .vc-skip{min-height:44px;'), 'Skip buttons must have >=44px touch targets');
assert(html.includes('body #julVictoryCine .vc-fire{min-height:50px;'), 'SKJUT! button must stay responsive on short landscape screens');
assert(html.includes('body #julVictoryScreen .vs-btn{min-height:48px}'), 'Victory continue button must have >=48px touch target');
const questMatch = html.match(/import\('\.\/adventure\/(quest-v\d+\.js)'\)/);
assert(questMatch && Number(questMatch[1].match(/\d+/)[0]) >= 12, 'v3.72+ must import quest-v12.js or newer');
const questSrc = fs.readFileSync(path.join(root, 'adventure', questMatch[1]), 'utf8');
assert(questSrc.includes("const STORAGE='juljakten.adventure.v1';"), 'Adventure save key must remain unchanged');
assert(!/@media\(max-width:760px\)\{#julAdventure \.qa-tracker\{display:none\}/.test(questSrc), 'Public quest tracker must remain visible on mobile portrait');
assert(questSrc.includes('@media(max-height:500px) and (min-width:560px){#julAdventure .qa-tracker{'), 'Mobile landscape quest tracker layout required');

const audioSrc = fs.readFileSync(path.join(root, 'adventure', 'audio-manager-v1.js'), 'utf8');
assert(audioSrc.includes('juljakten.sound.muted.v1'), 'Sound mute preference key must remain unchanged');

// 5) Export manifest includes favicon-v1.svg
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jul-v372-'));
try {
  const r = spawnSync(process.execPath, [path.join(root, 'scripts', 'export-production.mjs'), build, '--preview', '--out', tmpDir], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, `Preview export failed:\n${r.stderr}\n${r.stdout}`);
  const manifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'deployment-manifest.json'), 'utf8'));
  assert(manifest.files.some(f => f.path === 'assets/favicon-v1.svg'), 'Export must include assets/favicon-v1.svg');
  assert(fs.existsSync(path.join(tmpDir, 'assets', 'favicon-v1.svg')), 'Exported favicon file missing');
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('PASS public-v372: lang/favicon, ?dev=1 gating, clean public Swedish HUD/errors, responsive controls, and save compatibility verified.');
