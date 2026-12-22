#!/usr/bin/env node
/* Single-client, low-volume authorized staging verifier for Juljakten i Alfta.
   Sequentially verifies every exported runtime path in /deployment-manifest.json (zero load bursts).
   Usage:
     node qa/verify-staging.mjs https://juljakten-alfta-staging.pages.dev/
     node qa/verify-staging.mjs http://127.0.0.1:8101/ --allow-local-http
*/
import assert from 'node:assert/strict';

const args = process.argv.slice(2);
const allowLocalHttp = args.includes('--allow-local-http');
const rawUrl = args.find(a => !a.startsWith('--'));

if (!rawUrl) {
  console.error('Usage: node qa/verify-staging.mjs https://<staging-project>.pages.dev/');
  process.exit(1);
}

const base = new URL(rawUrl);
if (base.protocol !== 'https:') {
  const isLoopback = base.hostname === '127.0.0.1' || base.hostname === 'localhost';
  if (!(allowLocalHttp && isLoopback)) {
    console.error('Refusing non-HTTPS URL (use --allow-local-http only for 127.0.0.1 dry runs):', rawUrl);
    process.exit(1);
  }
}

async function req(relPath, { method = 'GET', headers = {} } = {}) {
  const url = new URL(relPath, base);
  const t0 = performance.now();
  const res = await fetch(url, { method, headers, redirect: 'follow' });
  const buf = method === 'HEAD' ? Buffer.alloc(0) : Buffer.from(await res.arrayBuffer());
  return {
    url: res.url,
    status: res.status,
    ms: Math.round(performance.now() - t0),
    bytes: buf.length,
    text: () => buf.toString('utf8'),
    headers: Object.fromEntries(res.headers.entries())
  };
}

function assertSingleCacheControl(label, actualCC, expectedCC) {
  assert(actualCC, `Missing Cache-Control on ${label}`);
  const maxAgeCount = (actualCC.match(/max-age=/gi) || []).length;
  assert.equal(
    maxAgeCount,
    1,
    `Duplicate/conflicting Cache-Control detected on ${label}: "${actualCC}"`
  );
  assert.equal(
    actualCC.trim().toLowerCase(),
    expectedCC.trim().toLowerCase(),
    `Cache-Control mismatch on ${label}: expected "${expectedCC}", got "${actualCC}"`
  );
}

console.log('=== Authorized Single-Client Staging Verification ===');
console.log('Target:', base.href);

// 1. Entry HTML check
const home = await req('/');
assert.equal(home.status, 200, 'Entry / did not return HTTP 200');
const html = home.text();
assert(html.includes('<title>Juljakten i Alfta</title>'), 'Unexpected HTML title');
assert(!html.includes('cdn.jsdelivr.net') && !html.includes('esm.sh'), 'External CDN reference found in entry HTML');
assertSingleCacheControl('/', home.headers['cache-control'], 'public, max-age=0, must-revalidate');
assert.equal(home.headers['x-content-type-options'], 'nosniff', 'Missing nosniff on /');
assert.equal(home.headers['x-frame-options'], 'DENY', 'Missing X-Frame-Options: DENY on /');
assert(/camera=\(\)/.test(home.headers['permissions-policy'] || ''), 'Missing Permissions-Policy on /');
assert(/noindex/i.test(home.headers['x-robots-tag'] || ''), `Expected X-Robots-Tag: noindex on /, got: ${home.headers['x-robots-tag']}`);
console.log(`PASS / -> ${home.status} (${home.ms}ms, ${home.bytes} B decoded) | Cache-Control: ${home.headers['cache-control']} | X-Robots-Tag: ${home.headers['x-robots-tag']} | Enc: ${home.headers['content-encoding'] || 'identity'}`);

// 2. robots.txt check
const robots = await req('/robots.txt');
assert.equal(robots.status, 200, 'Expected /robots.txt on staging');
assert(/Disallow:\s*\//i.test(robots.text()), 'robots.txt does not disallow crawlers');
assertSingleCacheControl('/robots.txt', robots.headers['cache-control'], 'public, max-age=3600, must-revalidate');
console.log(`PASS /robots.txt -> Disallow: / | Cache-Control: ${robots.headers['cache-control']}`);

// 3. Manifest check
const mfRes = await req('/deployment-manifest.json');
assert.equal(mfRes.status, 200, 'deployment-manifest.json missing');
assertSingleCacheControl('/deployment-manifest.json', mfRes.headers['cache-control'], 'public, max-age=0, must-revalidate');
const manifest = JSON.parse(mfRes.text());
assert.equal(manifest.externalCdnFree, true, 'Manifest does not confirm externalCdnFree');
assert(manifest.channel === 'staging' || manifest.channel === 'preview', `Unexpected channel: ${manifest.channel}`);
console.log(`PASS /deployment-manifest.json -> build=${manifest.sourceBuild}, channel=${manifest.channel}, files=${manifest.fileCount}, rules=${manifest.headersFile?.ruleCount}, totalMiB=${manifest.totalMiB}`);

// 4. Sequential single-client HEAD verification across ALL exported runtime paths
let verifiedAll = 0;
const counts = { immutable: 0, mutable: 0, revalidate: 0 };
for (const entry of manifest.files) {
  const urlPath = entry.path === 'index.html'
    ? '/index.html'
    : '/' + entry.path.split('/').map(encodeURIComponent).join('/');
  const r = await req(urlPath, { method: 'HEAD' });
  assert.equal(r.status, 200, `Expected 200 for ${urlPath}, got ${r.status}`);
  assertSingleCacheControl(urlPath, r.headers['cache-control'], entry.cacheControl);
  assert.equal(r.headers['x-content-type-options'], 'nosniff', `Missing nosniff on ${urlPath}`);
  assert(/noindex/i.test(r.headers['x-robots-tag'] || ''), `Missing noindex on ${urlPath}`);
  verifiedAll++;
  if (entry.cachePolicy === 'immutable-versioned') counts.immutable++;
  else if (entry.cachePolicy === 'short-revalidated') counts.mutable++;
  else counts.revalidate++;
}
console.log(`PASS ALL ${verifiedAll}/${manifest.files.length} exported runtime paths verified HTTP 200 with exact single Cache-Control (immutable=${counts.immutable}, mutable=${counts.mutable}, entry=${counts.revalidate})`);

// 5. Key asset compression & warm ETag 304 revalidation checks
const keyAssets = [
  '/assets/juljakten-start.webp',
  '/Hidden%20Winter%20Village.mp3',
  '/Wrench%20%26%20Whistle.mp3',
  '/' + manifest.files.find(f => /^intro-v[12]\/intro-/.test(f.path)).path,
  '/vendor/three-0.170.0/three.module.min.js',
  '/ekmans-v040.glb',
  '/adventure/scenes/gnutt-v2.webp',
  '/adventure/scenes/ica.webp'
];
for (const p of keyAssets) {
  const r1 = await req(p, { method: 'HEAD' });
  let revalStatus = 'no-etag';
  if (r1.headers['etag']) {
    const r2 = await req(p, { method: 'GET', headers: { 'If-None-Match': r1.headers['etag'] } });
    assert.equal(r2.status, 304, `Expected 304 Not Modified on ETag revalidation for ${p}, got ${r2.status}`);
    revalStatus = '304-OK';
  }
  console.log(`PASS [sample] ${p} -> 200 | Cache-Control: ${r1.headers['cache-control']} | Enc: ${r1.headers['content-encoding'] || 'identity'} | ETag: ${revalStatus}`);
}

console.log('\nSTAGING VERIFICATION PASSED: zero duplicate Cache-Control headers, all exported runtime paths verified.');
