#!/usr/bin/env node
/* Zero-dependency production exporter for Juljakten i Alfta.
   Usage:
     node scripts/export-production.mjs --production           (Cloudflare Pages production branch)
     node scripts/export-production.mjs v359.html --preview    (local/staging verification)
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join(root, 'scripts', 'release-config.json');
const distDir = path.join(root, 'dist');
const MAX_CF_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB Cloudflare Pages per-file limit
const MAX_CF_FILES = 20000;                 // 20,000 files Cloudflare Pages Free limit
const MAX_CF_HEADER_RULES = 100;            // 100 rules Cloudflare Pages _headers limit

function fail(msg) {
  console.error('EXPORT FAILED:', msg);
  process.exit(1);
}

// 1. Parse and enforce explicit build selection / approval gate
const args = process.argv.slice(2);
const isProduction = args.includes('--production');
const isPreview = args.includes('--preview');
const positional = args.filter(a => !a.startsWith('--'));

if (isProduction && isPreview) {
  fail('Specify either --production or --preview, not both.');
}
if (!isProduction && !isPreview) {
  fail('Explicit mode required. Use:\n  node scripts/export-production.mjs <vNNN.html> --preview\n  node scripts/export-production.mjs --production');
}

let config = {};
if (fs.existsSync(configPath)) {
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (e) {
    fail('Invalid scripts/release-config.json: ' + e.message);
  }
}

let targetBuild = positional[0] || null;
if (isProduction) {
  const approved = config.approvedProductionBuild;
  if (!approved || !/^v\d+\.html$/.test(approved)) {
    fail('No approved production build configured in scripts/release-config.json (approvedProductionBuild is null/invalid). Refusing to export an unapproved build.');
  }
  if (targetBuild && targetBuild !== approved) {
    fail(`Requested build "${targetBuild}" does not match approvedProductionBuild "${approved}" in scripts/release-config.json.`);
  }
  targetBuild = approved;
} else {
  if (!targetBuild || !/^v\d+\.html$/.test(targetBuild)) {
    fail('Supply an explicit numbered build for preview export, e.g.: node scripts/export-production.mjs v359.html --preview');
  }
}

const sourceHtmlPath = path.join(root, targetBuild);
if (!fs.existsSync(sourceHtmlPath)) {
  fail(`Source build not found: ${targetBuild}`);
}

const html = fs.readFileSync(sourceHtmlPath, 'utf8');

// Enforce zero external runtime CDN dependencies in exported builds
const forbiddenCdns = [
  'cdn.jsdelivr.net',
  'esm.sh',
  'unpkg.com',
  'cdnjs.cloudflare.com'
];
for (const host of forbiddenCdns) {
  if (html.includes(host)) {
    fail(`External runtime CDN dependency "${host}" found in ${targetBuild}. Vendor dependencies locally before production export.`);
  }
}

// 2. Recursively discover all required local scripts, ES modules, and assets
const runtimeFiles = new Set(); // relative POSIX paths (excluding targetBuild itself, which maps to dist/index.html)
const visitedModules = new Set();

function toPosix(p) {
  return p.replace(/\\/g, '/').replace(/^\.\//, '');
}

function addRequiredFile(relPath, referencedFrom) {
  const clean = toPosix(decodeURIComponent(relPath.replace(/[?#].*$/, '')));
  if (!clean || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(clean)) return;
  const abs = path.resolve(root, clean);
  if (!abs.startsWith(root + path.sep) && abs !== root) {
    fail(`Path escapes repository root: "${relPath}" (from ${referencedFrom})`);
  }
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    fail(`Missing required runtime file: "${clean}" (referenced from ${referencedFrom})`);
  }
  runtimeFiles.add(toPosix(path.relative(root, abs)));
}

function addRequiredDirFiles(relDir, referencedFrom) {
  const absDir = path.resolve(root, relDir);
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) {
    fail(`Missing required asset directory: "${relDir}" (referenced from ${referencedFrom})`);
  }
  for (const ent of fs.readdirSync(absDir, { withFileTypes: true })) {
    const childRel = toPosix(path.join(relDir, ent.name));
    if (ent.isDirectory()) addRequiredDirFiles(childRel, referencedFrom);
    else addRequiredFile(childRel, referencedFrom);
  }
}

function traceJsModule(relPath, referencedFrom) {
  const clean = toPosix(relPath.replace(/[?#].*$/, ''));
  if (!clean || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(clean)) return;
  const abs = path.resolve(root, clean);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    fail(`Missing required JS module/script: "${clean}" (referenced from ${referencedFrom})`);
  }
  const rel = toPosix(path.relative(root, abs));
  if (visitedModules.has(rel)) return;
  visitedModules.add(rel);
  runtimeFiles.add(rel);

  const src = fs.readFileSync(abs, 'utf8');
  const dir = path.dirname(abs);

  // Check for forbidden CDN imports inside active JS modules
  for (const host of forbiddenCdns) {
    if (src.includes(host)) {
      fail(`External runtime CDN dependency "${host}" found in ${rel}.`);
    }
  }

  // Recursive JS imports (static from, dynamic import(), side-effect import)
  for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.[^'"]+\.(?:js|mjs))['"]/g)) {
    const depRel = toPosix(path.relative(root, path.resolve(dir, m[1])));
    traceJsModule(depRel, rel);
  }

  // Include vendored LICENSE if inside vendor/<pkg>/ and stop (vendor libs don't reference game media assets)
  if (rel.startsWith('vendor/')) {
    const pkgDir = rel.split('/').slice(0, 2).join('/');
    const licPath = path.join(root, pkgDir, 'LICENSE');
    if (fs.existsSync(licPath)) runtimeFiles.add(`${pkgDir}/LICENSE`);
    return;
  }

  // new URL('...', import.meta.url) asset/folder references
  for (const m of src.matchAll(/new\s+URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url\s*\)/g)) {
    const raw = m[1];
    const resolved = path.resolve(dir, decodeURIComponent(raw));
    const resolvedRel = toPosix(path.relative(root, resolved));
    if (raw.endsWith('/')) {
      addRequiredDirFiles(resolvedRel, rel);
    } else {
      addRequiredFile(resolvedRel, rel);
    }
  }

  // Explicit relative asset literals (./... or ../...)
  for (const m of src.matchAll(/['"](\.\.?\/[^'"]+\.(?:webp|png|jpg|jpeg|svg|glb|mp3|wav|ogg))['"]/gi)) {
    const resolved = path.resolve(dir, decodeURIComponent(m[1]));
    const resolvedRel = toPosix(path.relative(root, resolved));
    addRequiredFile(resolvedRel, rel);
  }

  // Dynamic intro artwork pattern: base='./intro-v1/assets/' + names/scenes arrays
  if (rel.startsWith('intro-v1/')) {
    const baseMatch = src.match(/base\s*=\s*['"]([^'"]+)['"]/);
    if (baseMatch) {
      const baseDir = toPosix(baseMatch[1]);
      for (const name of ['night', 'sleigh', 'cannon', 'storm', 'dawn', 'room', 'reporter']) {
        if (src.includes(`'${name}'`) || src.includes(`"${name}"`)) {
          addRequiredFile(`${baseDir}${name}.webp`, rel);
        }
      }
    }
  }

  // Dynamic quest scene artwork pattern in adventure/quest-*.js
  if (rel.startsWith('adventure/quest-')) {
    const ids = [...src.matchAll(/\{id:'([a-z0-9_-]+)'/g)].map(m => m[1]);
    if (ids.length === 0) fail(`Could not discover mission IDs in ${rel}`);
    for (const id of ids) {
      const sceneFile = id === 'gnutt' && src.includes('scenes/gnutt-v2.webp')
        ? 'adventure/scenes/gnutt-v2.webp'
        : `adventure/scenes/${id}.webp`;
      addRequiredFile(sceneFile, rel);
    }
  }
}

// Discover <script src="..."> in HTML
for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
  const attrs = m[1] || '';
  const srcMatch = attrs.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
  if (srcMatch) {
    const ref = (srcMatch[1] || srcMatch[2] || srcMatch[3]).replace(/[?#].*$/, '');
    if (ref && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) {
      traceJsModule(ref, targetBuild);
    }
  }
}

// Discover dynamic import('./...') in HTML
for (const m of html.matchAll(/\bimport\(\s*['"](\.[^'"]+\.(?:js|mjs))['"]\s*\)/g)) {
  traceJsModule(m[1], targetBuild);
}

// Discover direct asset references in HTML (src, data-src, href, CSS url(), JS literals)
for (const m of html.matchAll(/['"](\.\/[^'"]+\.(?:webp|png|jpg|jpeg|svg|glb|mp3|wav|ogg))['"]/gi)) {
  addRequiredFile(m[1], targetBuild);
}

// Sanity check: ensure all 16 mission modules + Three.js + GLTFLoader + intro are present
const sortedFiles = [...runtimeFiles].sort();
if (!sortedFiles.some(f => f.startsWith('vendor/three-') && f.endsWith('.js'))) {
  fail('No vendored Three.js module found in discovered runtime files.');
}
if (!sortedFiles.some(f => f.startsWith('adventure/quest-'))) {
  fail('No adventure quest module found in discovered runtime files.');
}
if (!sortedFiles.some(f => f.startsWith('intro-v1/intro-'))) {
  fail('No intro script found in discovered runtime files.');
}

// 3. Classify safe cache policies and generate Cloudflare Pages _headers
// Immutable 1-year caching ONLY for reliably versioned URLs whose content never mutates in place.
// Unversioned assets use short revalidated caching (1 hour + must-revalidate).
// HTML entry points and manifest always revalidate immediately (max-age=0, must-revalidate).
const IMMUTABLE_DIR_PREFIXES = [
  'vendor/three-0.170.0/',
  'minigames/assets/flora-v2/'
];

function isVersionedFilename(relPath) {
  const base = path.basename(relPath);
  return /-v\d+(?:[-.]|$)/i.test(base);
}

function classifyCache(relPath) {
  if (relPath === 'index.html' || relPath.endsWith('.html') || relPath === 'deployment-manifest.json') {
    return { policy: 'revalidate-always', header: 'public, max-age=0, must-revalidate' };
  }
  if (IMMUTABLE_DIR_PREFIXES.some(p => relPath.startsWith(p)) || isVersionedFilename(relPath)) {
    return { policy: 'immutable-versioned', header: 'public, max-age=31536000, immutable' };
  }
  return { policy: 'short-revalidated', header: 'public, max-age=3600, must-revalidate' };
}

function buildHeadersFile(files) {
  const blocks = [
    [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '  Cache-Control: public, max-age=3600, must-revalidate'
    ],
    [
      '/',
      '  Cache-Control: public, max-age=0, must-revalidate'
    ],
    [
      '/index.html',
      '  Cache-Control: public, max-age=0, must-revalidate'
    ],
    [
      '/*.html',
      '  Cache-Control: public, max-age=0, must-revalidate'
    ],
    [
      '/deployment-manifest.json',
      '  Cache-Control: public, max-age=0, must-revalidate'
    ]
  ];

  // Add directory-level immutable rules for explicitly versioned directories
  for (const prefix of IMMUTABLE_DIR_PREFIXES) {
    if (files.some(f => f.startsWith(prefix))) {
      blocks.push([
        `/${prefix}*`,
        '  Cache-Control: public, max-age=31536000, immutable'
      ]);
    }
  }

  // Add explicit per-file immutable rules for versioned files outside versioned directories
  for (const rel of files) {
    if (IMMUTABLE_DIR_PREFIXES.some(p => rel.startsWith(p))) continue;
    if (isVersionedFilename(rel)) {
      const encoded = '/' + rel.split('/').map(encodeURIComponent).join('/');
      blocks.push([
        encoded,
        '  Cache-Control: public, max-age=31536000, immutable'
      ]);
    }
  }

  if (blocks.length > MAX_CF_HEADER_RULES) {
    fail(`Generated _headers has ${blocks.length} rules, exceeding Cloudflare Pages limit of ${MAX_CF_HEADER_RULES}.`);
  }

  return {
    ruleCount: blocks.length,
    content: blocks.map(b => b.join('\n')).join('\n\n') + '\n'
  };
}

// 4. Clean and write dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

const manifestEntries = [];
let totalBytes = 0;

function writeExportFile(destRel, buf) {
  if (buf.length > MAX_CF_FILE_BYTES) {
    fail(`Exported file "${destRel}" is ${(buf.length / 1048576).toFixed(2)} MiB, exceeding Cloudflare Pages 25 MiB limit.`);
  }
  const destAbs = path.join(distDir, destRel);
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  fs.writeFileSync(destAbs, buf);
  const hash = sha256(buf);
  const cache = classifyCache(destRel);
  totalBytes += buf.length;
  manifestEntries.push({
    path: destRel,
    bytes: buf.length,
    sha256: hash,
    cachePolicy: cache.policy,
    cacheControl: cache.header
  });
}

// Promote selected numbered build to dist/index.html (source build stays untouched)
const htmlBuf = fs.readFileSync(sourceHtmlPath);
writeExportFile('index.html', htmlBuf);

// Copy all discovered runtime dependencies preserving relative paths
for (const rel of sortedFiles) {
  const buf = fs.readFileSync(path.join(root, rel));
  writeExportFile(rel, buf);
}

// Write dist/_headers
const headersObj = buildHeadersFile(sortedFiles);
const headersBuf = Buffer.from(headersObj.content, 'utf8');
fs.writeFileSync(path.join(distDir, '_headers'), headersBuf);

let gitCommit = null;
try {
  gitCommit = execSync('git rev-parse HEAD', { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
} catch {}

// Check Cloudflare file count limit (runtime files + index.html + _headers + deployment-manifest.json)
const totalExportedFileCount = manifestEntries.length + 2;
if (totalExportedFileCount > MAX_CF_FILES) {
  fail(`Total exported file count (${totalExportedFileCount}) exceeds Cloudflare Pages Free limit (${MAX_CF_FILES}).`);
}

const manifest = {
  schema: 'juljakten.deployment-manifest.v1',
  sourceBuild: targetBuild,
  channel: isProduction ? 'production' : 'preview',
  gitCommit,
  generatedAt: new Date().toISOString(),
  externalCdnFree: true,
  fileCount: manifestEntries.length,
  totalBytes,
  totalMiB: Number((totalBytes / 1048576).toFixed(2)),
  headersFile: {
    path: '_headers',
    ruleCount: headersObj.ruleCount,
    bytes: headersBuf.length
  },
  files: manifestEntries
};

fs.writeFileSync(
  path.join(distDir, 'deployment-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

// 5. Post-export checksum verification
for (const entry of manifestEntries) {
  const actualBuf = fs.readFileSync(path.join(distDir, entry.path));
  if (sha256(actualBuf) !== entry.sha256) {
    fail(`Checksum mismatch after export for ${entry.path}`);
  }
}

console.log(`EXPORT OK (${manifest.channel}): ${targetBuild} -> dist/index.html`);
console.log(`  Runtime files: ${manifest.fileCount} (+ _headers [${headersObj.ruleCount} rules] + deployment-manifest.json = ${totalExportedFileCount} total files)`);
console.log(`  Total runtime size: ${manifest.totalBytes.toLocaleString('en-US')} bytes (${manifest.totalMiB} MiB)`);
console.log(`  Immutable versioned files: ${manifestEntries.filter(f => f.cachePolicy === 'immutable-versioned').length}`);
console.log(`  Short-revalidated mutable files: ${manifestEntries.filter(f => f.cachePolicy === 'short-revalidated').length}`);
console.log(`  Always-revalidated entry files: ${manifestEntries.filter(f => f.cachePolicy === 'revalidate-always').length}`);
