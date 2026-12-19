#!/usr/bin/env node
/* Single-client, low-volume authorized staging verifier for Juljakten i Alfta.
   Sends ~12 normal HTTP requests total (zero load testing).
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

async function req(relPath, headers = {}) {
  const url = new URL(relPath, base);
  const t0 = performance.now();
  const res = await fetch(url, { headers, redirect: 'follow' });
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    url: res.url,
    status: res.status,
    ms: Math.round(performance.now() - t0),
    bytes: buf.length,
    text: () => buf.toString('utf8'),
    headers: Object.fromEntries(res.headers.entries())
  };
}

console.log('=== Authorized Single-Client Staging Verification ===');
console.log('Target:', base.href);

// 1. Entry HTML check
const home = await req('/');
assert.equal(home.status, 200, 'Entry / did not return HTTP 200');
const html = home.text();
assert(html.includes('<title>Juljakten i Alfta</title>'), 'Unexpected HTML title');
assert(!html.includes('cdn.jsdelivr.net') && !html.includes('esm.sh'), 'External CDN reference found in entry HTML');
assert(
  /max-age=0/i.test(home.headers['cache-control'] || '') && /must-revalidate/i.test(home.headers['cache-control'] || ''),
  `Expected max-age=0, must-revalidate on /, got: ${home.headers['cache-control']}`
);
assert(
  /noindex/i.test(home.headers['x-robots-tag'] || ''),
  `Expected X-Robots-Tag: noindex on staging /, got: ${home.headers['x-robots-tag']}`
);
console.log(`PASS / -> ${home.status} (${home.ms}ms, ${home.bytes} B decoded) | Cache-Control: ${home.headers['cache-control']} | X-Robots-Tag: ${home.headers['x-robots-tag']} | Server: ${home.headers['server'] || 'n/a'} | CF-Cache: ${home.headers['cf-cache-status'] || 'n/a'}`);

// 2. robots.txt check
const robots = await req('/robots.txt');
assert.equal(robots.status, 200, 'Expected /robots.txt on staging');
assert(/Disallow:\s*\//i.test(robots.text()), 'robots.txt does not disallow crawlers');
console.log('PASS /robots.txt -> Disallow: /');

// 3. Manifest check
const mfRes = await req('/deployment-manifest.json');
assert.equal(mfRes.status, 200, 'deployment-manifest.json missing');
const manifest = JSON.parse(mfRes.text());
assert.equal(manifest.externalCdnFree, true, 'Manifest does not confirm externalCdnFree');
assert(manifest.channel === 'staging' || manifest.channel === 'preview', `Unexpected channel: ${manifest.channel}`);
console.log(`PASS /deployment-manifest.json -> build=${manifest.sourceBuild}, channel=${manifest.channel}, files=${manifest.fileCount}, totalMiB=${manifest.totalMiB}`);

// 4. Key immutable versioned assets
const immutableTargets = [
  '/vendor/three-0.170.0/three.module.min.js',
  '/vendor/three-0.170.0/GLTFLoader.js',
  '/ekmans-v040.glb',
  '/' + manifest.files.find(f => f.path.startsWith('intro-v1/intro-')).path,
  '/' + manifest.files.find(f => f.path.startsWith('adventure/quest-')).path
];
for (const p of immutableTargets) {
  const r = await req(p);
  assert.equal(r.status, 200, `Expected 200 for ${p}`);
  assert(
    /max-age=31536000/i.test(r.headers['cache-control'] || '') && /immutable/i.test(r.headers['cache-control'] || ''),
    `Expected immutable cache header on ${p}, got: ${r.headers['cache-control']}`
  );
  console.log(`PASS [immutable] ${p} -> ${r.status} (${r.ms}ms) | Cache-Control: ${r.headers['cache-control']} | Enc: ${r.headers['content-encoding'] || 'identity'} | CF-Cache: ${r.headers['cf-cache-status'] || 'n/a'}`);
}

// 5. Key mutable assets (short revalidated)
const mutableTargets = [
  '/assets/juljakten-start.webp',
  '/Hidden%20Winter%20Village.mp3'
];
for (const p of mutableTargets) {
  const r = await req(p);
  assert.equal(r.status, 200, `Expected 200 for ${p}`);
  assert(
    /max-age=3600/i.test(r.headers['cache-control'] || '') && !/immutable/i.test(r.headers['cache-control'] || ''),
    `Expected short revalidated cache header on ${p}, got: ${r.headers['cache-control']}`
  );
  console.log(`PASS [mutable]   ${p} -> ${r.status} (${r.ms}ms) | Cache-Control: ${r.headers['cache-control']} | CF-Cache: ${r.headers['cf-cache-status'] || 'n/a'}`);
}

// 6. Warm-cache conditional revalidation check (ETag -> 304)
if (home.headers['etag']) {
  const reval = await req('/', { 'If-None-Match': home.headers['etag'] });
  assert.equal(reval.status, 304, `Expected 304 Not Modified on ETag revalidation, got ${reval.status}`);
  console.log(`PASS warm ETag revalidation on / -> 304 Not Modified (${reval.ms}ms)`);
} else {
  console.log('INFO / did not return ETag header; check browser DevTools Network tab for 304/disk cache behavior.');
}

console.log('\nSTAGING VERIFICATION PASSED (single-client HTTP checks complete). Perform browser/mobile/rollback manual checklist in docs/STAGING-SETUP.md.');
