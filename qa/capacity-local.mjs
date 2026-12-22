#!/usr/bin/env node
/* Reproducible LOCAL capacity test for Juljakten i Alfta production export (dist/).
   Strictly binds to 127.0.0.1 only; never targets public infrastructure.
   Usage: node qa/capacity-local.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const manifestPath = path.join(distDir, 'deployment-manifest.json');
const headersPath = path.join(distDir, '_headers');

if (!fs.existsSync(manifestPath)) {
  console.error('dist/deployment-manifest.json missing. Run: node scripts/export-production.mjs v359.html --preview');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

// Parse generated _headers so local test enforces exact production Cache-Control rules
function parseHeaders(text) {
  const rules = [];
  let cur = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      cur = { pattern: line.trim(), headers: [] };
      rules.push(cur);
    } else if (cur) {
      const idx = line.indexOf(':');
      if (idx > 0) cur.headers.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()]);
    }
  }
  return rules;
}

function matchPattern(pattern, urlPath) {
  if (pattern === urlPath) return true;
  const rx = new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
  return rx.test(urlPath);
}

const headerRules = fs.existsSync(headersPath) ? parseHeaders(fs.readFileSync(headersPath, 'utf8')) : [];
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg'
};
const COMPRESS_EXT = new Set(['.html', '.js', '.mjs', '.json']); // Mirrors Cloudflare Pages default (binary .glb uncompressed on bare *.pages.dev)

// Preload dist/ assets into memory to avoid local disk I/O bottlenecking HTTP concurrency
const cache = new Map();
for (const entry of manifest.files) {
  const urlPath = entry.path === 'index.html'
    ? '/'
    : '/' + entry.path.split('/').map(encodeURIComponent).join('/');
  const raw = fs.readFileSync(path.join(distDir, entry.path));
  const ext = path.extname(entry.path).toLowerCase();
  const gz = COMPRESS_EXT.has(ext) ? zlib.gzipSync(raw, { level: 6 }) : null;
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
  for (const r of headerRules) {
    if (matchPattern(r.pattern, urlPath)) {
      for (const [k, v] of r.headers) headers[k] = v;
    }
  }
  cache.set(urlPath, { raw, gz, headers });
  if (entry.path === 'index.html') cache.set('/index.html', { raw, gz, headers });
}

// Startup waterfall (title screen -> Starta Spelet -> Scene 1 intro -> playable 3D town)
const introScript = manifest.files.find(f => /^intro-v[12]\/intro-/.test(f.path));
const introDir = introScript && introScript.path.startsWith('intro-v2/') ? 'intro-v2/assets/' : 'intro-v1/assets/';
const introAssets = manifest.files.filter(f => f.path.startsWith(introDir)).slice(0, 3).map(f => '/' + f.path);
const titlePaths = [
  '/',
  '/assets/juljakten-start.webp',
  '/' + introScript.path
];
const startToTownPaths = [
  '/Hidden%20Winter%20Village.mp3',
  ...introAssets,
  '/' + manifest.files.find(f => f.path.endsWith('three.module.min.js')).path,
  '/' + manifest.files.find(f => f.path.endsWith('GLTFLoader.js')).path,
  '/' + manifest.files.find(f => f.path.endsWith('BufferGeometryUtils.js')).path,
  '/ekmans-v040.glb',
  '/' + manifest.files.find(f => f.path.startsWith('adventure/quest-')).path,
  '/' + manifest.files.find(f => f.path.startsWith('adventure/wayfinding-')).path
];
const allStartupPaths = [...titlePaths, ...startToTownPaths];

for (const p of allStartupPaths) {
  if (!cache.has(p)) {
    console.error('Startup path missing from dist cache:', p);
    process.exit(1);
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  const item = cache.get(urlPath);
  if (!item) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const acceptsGzip = (req.headers['accept-encoding'] || '').includes('gzip');
  const body = acceptsGzip && item.gz ? item.gz : item.raw;
  const headers = { ...item.headers, 'Content-Length': body.length };
  if (acceptsGzip && item.gz) headers['Content-Encoding'] = 'gzip';
  res.writeHead(200, headers);
  res.end(body);
});

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

function fetchPath(agent, urlPath) {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    const req = http.get(
      { host: '127.0.0.1', port, path: urlPath, agent, headers: { 'Accept-Encoding': 'gzip' } },
      res => {
        let bytes = 0;
        res.on('data', chunk => { bytes += chunk.length; });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            bytes,
            ms: performance.now() - t0,
            cacheControl: res.headers['cache-control'] || '',
            encoding: res.headers['content-encoding'] || 'identity'
          });
        });
      }
    );
    req.on('error', reject);
  });
}

function pct(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}

// Verify cache headers once before load stages
const verifyAgent = new http.Agent({ keepAlive: true, maxSockets: 16 });
let titleBytes = 0, townAddBytes = 0;
console.log('=== Startup Header & Transfer Verification (127.0.0.1, gzip on text/JS, uncompressed GLB) ===');
for (const p of titlePaths) {
  const r = await fetchPath(verifyAgent, p);
  titleBytes += r.bytes;
  console.log(`  [title] ${p} -> ${r.status} | ${(r.bytes / 1024).toFixed(1)} KB (${r.encoding}) | Cache-Control: ${r.cacheControl}`);
}
for (const p of startToTownPaths) {
  const r = await fetchPath(verifyAgent, p);
  townAddBytes += r.bytes;
  console.log(`  [start] ${p} -> ${r.status} | ${(r.bytes / 1024).toFixed(1)} KB (${r.encoding}) | Cache-Control: ${r.cacheControl}`);
}
console.log(`  Title screen total: ${(titleBytes / 1024).toFixed(1)} KB (${(titleBytes / 1048576).toFixed(2)} MiB)`);
console.log(`  Start->Town total:  ${((titleBytes + townAddBytes) / 1024).toFixed(1)} KB (${((titleBytes + townAddBytes) / 1048576).toFixed(2)} MiB)`);
verifyAgent.destroy();

async function runStage(sessions, concurrency = 64) {
  const agent = new http.Agent({ keepAlive: true, maxSockets: concurrency });
  const latencies = [];
  let okSessions = 0, errors = 0, totalReqs = 0, totalBytes = 0;
  let next = 0;
  const tStart = performance.now();

  async function worker() {
    while (true) {
      const id = next++;
      if (id >= sessions) return;
      const s0 = performance.now();
      try {
        // Phase 1: Title screen (3 parallel requests)
        const r1 = await Promise.all(titlePaths.map(p => fetchPath(agent, p)));
        // Phase 2: Start -> Scene 1 + 3D town boot (11 parallel requests)
        const r2 = await Promise.all(startToTownPaths.map(p => fetchPath(agent, p)));
        const all = [...r1, ...r2];
        for (const r of all) {
          totalReqs++;
          totalBytes += r.bytes;
          if (r.status !== 200) throw new Error('HTTP ' + r.status);
        }
        okSessions++;
        latencies.push(performance.now() - s0);
      } catch {
        errors++;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, sessions) }, worker));
  const elapsedSec = (performance.now() - tStart) / 1000;
  agent.destroy();
  latencies.sort((a, b) => a - b);
  return {
    sessions,
    concurrency,
    okSessions,
    errors,
    totalReqs,
    totalGB: Number((totalBytes / 1e9).toFixed(2)),
    elapsedSec: Number(elapsedSec.toFixed(2)),
    reqPerSec: Math.round(totalReqs / elapsedSec),
    throughputMBs: Number((totalBytes / 1048576 / elapsedSec).toFixed(1)),
    p50Ms: Math.round(pct(latencies, 0.5)),
    p95Ms: Math.round(pct(latencies, 0.95)),
    p99Ms: Math.round(pct(latencies, 0.99))
  };
}

console.log('\n=== Local Capacity Burst Stages (127.0.0.1 loopback only) ===');
for (const count of [400, 1000, 2000]) {
  const res = await runStage(count, 64);
  console.log(JSON.stringify(res));
  if (res.errors > 0) process.exitCode = 1;
}

console.log('\nNOTE: Local 127.0.0.1 testing validates static payload integrity, header rules, and request bursts without network RTT, TLS handshakes, client browser parsing/WebGL overhead, or Cloudflare global edge routing. It does not measure external CDN capacity.');

server.close();
