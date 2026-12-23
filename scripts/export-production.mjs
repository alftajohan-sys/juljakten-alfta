#!/usr/bin/env node
/* Zero-dependency release exporter for Juljakten i Alfta.
   Usage:
     node scripts/export-production.mjs --production                (Cloudflare Pages production branch)
     node scripts/export-production.mjs --staging                   (Cloudflare Pages staging branch; adds noindex)
     node scripts/export-production.mjs v359.html --preview         (local verification)
     node scripts/export-production.mjs v359.html --record-immutable (append new immutable hashes to registry)
*/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configPath = path.join(root, 'scripts', 'release-config.json');
const registryPath = path.join(root, 'scripts', 'immutable-asset-registry.json');
const distDir = path.join(root, 'dist');
const MAX_CF_FILE_BYTES = 25 * 1024 * 1024; // 25 MiB Cloudflare Pages per-file limit
const MAX_CF_FILES = 20000;                 // 20,000 files Cloudflare Pages Free limit
const MAX_CF_HEADER_RULES = 100;            // 100 rules Cloudflare Pages _headers limit
const MAX_CF_HEADER_LINE_LEN = 2000;        // 2,000 chars per header line Cloudflare Pages limit

const TEXT_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.md', '']);

function fail(msg) {
  console.error('EXPORT FAILED:', msg);
  process.exit(1);
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// Cross-platform canonical hash: normalizes CRLF->LF for text/code files so Windows and Linux match.
export function canonicalHash(relPath, buf) {
  const ext = path.extname(relPath).toLowerCase();
  const base = path.basename(relPath);
  if (TEXT_EXTS.has(ext) || base === 'LICENSE') {
    const normalized = Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
    return sha256(normalized);
  }
  return sha256(buf);
}

function git(args, allowFail = false) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    if (allowFail) return null;
    throw e;
  }
}

// 1. Parse mode and enforce approval gates
const args = process.argv.slice(2);
const isProduction = args.includes('--production');
const isStaging = args.includes('--staging');
const isPreview = args.includes('--preview');
const recordImmutable = args.includes('--record-immutable');
let customOutDir = null;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') {
    customOutDir = args[++i];
    if (!customOutDir) fail('--out requires a directory path.');
  } else if (!args[i].startsWith('--')) {
    positional.push(args[i]);
  }
}
const targetDistDir = customOutDir ? path.resolve(root, customOutDir) : distDir;

const modeCount = [isProduction, isStaging, isPreview].filter(Boolean).length;
if (modeCount > 1) {
  fail('Specify only one mode: --production, --staging, or --preview.');
}
if (modeCount === 0 && !recordImmutable) {
  fail('Explicit mode required:\n  node scripts/export-production.mjs <vNNN.html> --preview\n  node scripts/export-production.mjs --staging\n  node scripts/export-production.mjs --production\n  node scripts/export-production.mjs <vNNN.html> --record-immutable');
}
if (recordImmutable && isProduction) {
  fail('--record-immutable cannot be combined with --production.');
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
const channel = isProduction ? 'production' : isStaging ? 'staging' : 'preview';

if (isProduction) {
  const approved = config.approvedProductionBuild;
  const approvedCommit = config.approvedSourceCommit;
  const approvedSha = config.approvedBuildSha256;
  if (!approved || !/^v\d+\.html$/.test(approved)) {
    fail('No approved production build configured in scripts/release-config.json (approvedProductionBuild is null/invalid). Refusing to export an unapproved build.');
  }
  if (targetBuild && targetBuild !== approved) {
    fail(`Requested build "${targetBuild}" does not match approvedProductionBuild "${approved}" in scripts/release-config.json.`);
  }
  if (!approvedCommit || !/^[0-9a-f]{40}$/i.test(approvedCommit)) {
    fail('scripts/release-config.json must specify a full 40-character approvedSourceCommit SHA for --production.');
  }
  if (!approvedSha || !/^[0-9a-f]{64}$/i.test(approvedSha)) {
    fail('scripts/release-config.json must specify a 64-character approvedBuildSha256 for --production.');
  }
  targetBuild = approved;
} else if (isStaging) {
  const staging = config.stagingBuild;
  if (!staging || !/^v\d+\.html$/.test(staging)) {
    fail('No valid stagingBuild configured in scripts/release-config.json.');
  }
  if (targetBuild && targetBuild !== staging) {
    fail(`Requested build "${targetBuild}" does not match stagingBuild "${staging}" in scripts/release-config.json.`);
  }
  targetBuild = staging;
} else {
  if (!targetBuild || !/^v\d+\.html$/.test(targetBuild)) {
    fail('Supply an explicit numbered build, e.g.: node scripts/export-production.mjs v359.html --preview');
  }
}

const sourceHtmlPath = path.join(root, targetBuild);
if (!fs.existsSync(sourceHtmlPath)) {
  fail(`Source build not found: ${targetBuild}`);
}

const htmlBuf = fs.readFileSync(sourceHtmlPath);
const html = htmlBuf.toString('utf8');
const actualHtmlCanonicalSha = canonicalHash(targetBuild, htmlBuf);

// Non-circular production commit & build-hash verification
if (isProduction) {
  if (actualHtmlCanonicalSha !== config.approvedBuildSha256.toLowerCase()) {
    fail(`Build hash mismatch for ${targetBuild}: expected ${config.approvedBuildSha256}, got ${actualHtmlCanonicalSha}.`);
  }
  const approvedCommit = config.approvedSourceCommit;
  const inGitRepo = git(['rev-parse', '--is-inside-work-tree'], true) === 'true';
  if (inGitRepo) {
    const isShallow = git(['rev-parse', '--is-shallow-repository'], true) === 'true';
    const hasApprovedObj = git(['cat-file', '-e', `${approvedCommit}^{commit}`], true) !== null;
    if (hasApprovedObj) {
      // 1) approvedSourceCommit must be an ancestor of HEAD (non-circular: the release commit sits on top of it)
      const isAncestor = git(['merge-base', '--is-ancestor', approvedCommit, 'HEAD'], true);
      if (isAncestor === null) {
        fail(`HEAD does not descend from approvedSourceCommit (${approvedCommit}).`);
      }
      // 2) Only release-metadata files may differ between approvedSourceCommit and HEAD (no unapproved game/asset edits)
      const allowedMeta = new Set([
        'scripts/release-config.json',
        'scripts/immutable-asset-registry.json',
        'README.md'
      ]);
      const diffFiles = (git(['diff', '--name-only', `${approvedCommit}..HEAD`], true) || '')
        .split(/\r?\n/)
        .map(s => s.trim())
        .filter(Boolean);
      const unauthorized = diffFiles.filter(f => !allowedMeta.has(f) && !f.startsWith('docs/'));
      if (unauthorized.length > 0) {
        fail(`Unapproved file changes detected after approvedSourceCommit (${approvedCommit}): ${unauthorized.join(', ')}`);
      }
      // 3) Working tree must not have modified game/asset files either
      const dirtyFiles = (git(['status', '--porcelain'], true) || '')
        .split(/\r?\n/)
        .map(s => s.slice(3).trim())
        .filter(Boolean);
      const dirtyGame = dirtyFiles.filter(f => !allowedMeta.has(f) && !f.startsWith('docs/'));
      if (dirtyGame.length > 0) {
        fail(`Uncommitted non-metadata changes present during --production export: ${dirtyGame.join(', ')}`);
      }
    } else if (!isShallow) {
      fail(`approvedSourceCommit (${approvedCommit}) does not exist in this repository.`);
    } else {
      console.log(`Note: shallow clone detected; skipped git ancestry check for ${approvedCommit} (verified approvedBuildSha256=${actualHtmlCanonicalSha}).`);
    }
  }
}

// Enforce zero external runtime CDN dependencies in exported builds
const forbiddenCdns = [
  'cdn.jsdelivr.net',
  'esm.sh',
  'unpkg.com',
  'cdnjs.cloudflare.com'
];
for (const host of forbiddenCdns) {
  if (html.includes(host)) {
    fail(`External runtime CDN dependency "${host}" found in ${targetBuild}. Vendor dependencies locally before export.`);
  }
}

// 2. Recursively discover all required local scripts, ES modules, and assets
const runtimeFiles = new Set();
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

  for (const host of forbiddenCdns) {
    if (src.includes(host)) {
      fail(`External runtime CDN dependency "${host}" found in ${rel}.`);
    }
  }

  for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.[^'"]+\.(?:js|mjs))['"]/g)) {
    const depRel = toPosix(path.relative(root, path.resolve(dir, m[1])));
    traceJsModule(depRel, rel);
  }

  if (rel.startsWith('vendor/')) {
    const pkgDir = rel.split('/').slice(0, 2).join('/');
    const licPath = path.join(root, pkgDir, 'LICENSE');
    if (fs.existsSync(licPath)) runtimeFiles.add(`${pkgDir}/LICENSE`);
    return;
  }

  for (const m of src.matchAll(/new\s+URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url\s*\)/g)) {
    const raw = m[1];
    const resolved = path.resolve(dir, decodeURIComponent(raw));
    const resolvedRel = toPosix(path.relative(root, resolved));
    if (raw.endsWith('/')) addRequiredDirFiles(resolvedRel, rel);
    else addRequiredFile(resolvedRel, rel);
  }

  if (!rel.startsWith('intro-v2/') && !rel.startsWith('adventure/credits-data-') && !rel.startsWith('adventure/diploma-data-')) {
    for (const m of src.matchAll(/['"](\.\.?\/[^'"]+\.(?:webp|png|jpg|jpeg|svg|glb|mp3|wav|ogg))['"]/gi)) {
      const resolved = path.resolve(dir, decodeURIComponent(m[1]));
      const resolvedRel = toPosix(path.relative(root, resolved));
      addRequiredFile(resolvedRel, rel);
    }
  }

  if (rel.startsWith('adventure/credits-data-') || rel.startsWith('adventure/diploma-data-')) {
    for (const m of src.matchAll(/['"](\.\/(?:assets|intro-v[12]\/assets)\/[^'"]+\.(?:webp|png|jpg|jpeg|svg|mp3|wav|ogg))['"]/gi)) {
      addRequiredFile(toPosix(m[1].replace(/^\.\//, '')), rel);
    }
  }

  if (rel.startsWith('intro-v2/')) {
    for (const m of src.matchAll(/['"](\.\/intro-v[12]\/assets\/[^'"]+\.webp)['"]/gi)) {
      addRequiredFile(toPosix(m[1].replace(/^\.\//, '')), rel);
    }
  }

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

for (const m of html.matchAll(/\bimport\(\s*['"](\.[^'"]+\.(?:js|mjs))['"]\s*\)/g)) {
  traceJsModule(m[1], targetBuild);
}

for (const m of html.matchAll(/['"](\.\/[^'"]+\.(?:webp|png|jpg|jpeg|svg|glb|mp3|wav|ogg))['"]/gi)) {
  addRequiredFile(m[1], targetBuild);
}

const sortedFiles = [...runtimeFiles].sort();
if (!sortedFiles.some(f => f.startsWith('vendor/three-') && f.endsWith('.js'))) {
  fail('No vendored Three.js module found in discovered runtime files.');
}
if (!sortedFiles.some(f => f.startsWith('adventure/quest-'))) {
  fail('No adventure quest module found in discovered runtime files.');
}
if (!sortedFiles.some(f => f.startsWith('intro-v1/intro-') || f.startsWith('intro-v2/intro-'))) {
  fail('No intro script found in discovered runtime files.');
}

// 3. Classify safe cache policies and enforce immutable-asset non-overwrite registry
const IMMUTABLE_DIR_PREFIXES = [
  'vendor/three-0.170.0/',
  'minigames/assets/flora-v2/',
  'assets/music-v1/',
  'assets/sfx-v1/',
  'assets/sfx-interflora-v1/',
  'assets/sfx-school-v1/',
  'assets/sfx-dog-v1/',
  'assets/credits-v1/',
  'assets/diploma-v1/',
  'intro-v2/assets/'
];

export function isVersionedFilename(relPath) {
  const base = path.basename(relPath);
  return /-v\d+(?:[-.]|$)/i.test(base);
}

export function classifyCache(relPath) {
  if (relPath === 'index.html' || relPath.endsWith('.html') || relPath === 'deployment-manifest.json') {
    return { policy: 'revalidate-always', header: 'public, max-age=0, must-revalidate' };
  }
  if (IMMUTABLE_DIR_PREFIXES.some(p => relPath.startsWith(p)) || isVersionedFilename(relPath)) {
    return { policy: 'immutable-versioned', header: 'public, max-age=31536000, immutable' };
  }
  return { policy: 'short-revalidated', header: 'public, max-age=3600, must-revalidate' };
}

let registry = { schema: 'juljakten.immutable-assets.v1', assets: {} };
if (fs.existsSync(registryPath)) {
  try {
    registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    if (!registry.assets || typeof registry.assets !== 'object') throw new Error('missing assets map');
  } catch (e) {
    fail('Invalid scripts/immutable-asset-registry.json: ' + e.message);
  }
}

const newImmutable = [];
const unregisteredImmutable = [];

for (const rel of sortedFiles) {
  const cache = classifyCache(rel);
  if (cache.policy !== 'immutable-versioned') continue;
  const buf = fs.readFileSync(path.join(root, rel));
  const hash = canonicalHash(rel, buf);
  const prev = registry.assets[rel];
  if (prev) {
    if (prev.canonicalSha256 !== hash) {
      fail(
        `IMMUTABLE ASSET OVERWRITE BLOCKED: "${rel}" is cached with max-age=31536000, immutable ` +
        `(first locked in ${prev.firstSeenBuild} as ${prev.canonicalSha256}), ` +
        `but current contents hash to ${hash}. Create a new versioned filename instead of overwriting an immutable URL.`
      );
    }
  } else {
    unregisteredImmutable.push(rel);
    newImmutable.push({ rel, hash });
  }
}

if (recordImmutable) {
  for (const item of newImmutable) {
    registry.assets[item.rel] = {
      canonicalSha256: item.hash,
      firstSeenBuild: targetBuild
    };
  }
  const ordered = Object.fromEntries(Object.keys(registry.assets).sort().map(k => [k, registry.assets[k]]));
  registry.assets = ordered;
  fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n', 'utf8');
  console.log(`IMMUTABLE REGISTRY UPDATED: recorded ${newImmutable.length} new immutable assets (${Object.keys(ordered).length} total locked).`);
  if (modeCount === 0) process.exit(0);
}

if (isProduction && unregisteredImmutable.length > 0) {
  fail(
    `Unregistered immutable-cached assets found in ${targetBuild}: ${unregisteredImmutable.join(', ')}. ` +
    `Run "node scripts/export-production.mjs ${targetBuild} --record-immutable" and commit scripts/immutable-asset-registry.json before production export.`
  );
}

function encodeUrlPath(rel) {
  return '/' + rel.split('/').map(encodeURIComponent).join('/');
}

function matchHeaderPattern(pattern, urlPath) {
  if (pattern === urlPath) return true;
  const rx = new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
  return rx.test(urlPath);
}

// Simulate Cloudflare Pages additive _headers matching: every matching rule appends headers.
export function verifyNoOverlappingHeaders(headersContent, expectedEntries, isStagingChannel) {
  const rules = [];
  let cur = null;
  for (const rawLine of headersContent.split(/\r?\n/)) {
    if (rawLine.length > MAX_CF_HEADER_LINE_LEN) {
      fail(`_headers line exceeds Cloudflare limit (${MAX_CF_HEADER_LINE_LEN} chars): ${rawLine.slice(0, 80)}...`);
    }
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
  if (rules.length > MAX_CF_HEADER_RULES) {
    fail(`Generated _headers has ${rules.length} rules, exceeding Cloudflare Pages limit of ${MAX_CF_HEADER_RULES}.`);
  }

  for (const { urlPath, expectedCacheControl } of expectedEntries) {
    const cacheValues = [];
    const securityValues = new Map();
    for (const rule of rules) {
      if (!matchHeaderPattern(rule.pattern, urlPath)) continue;
      for (const [k, v] of rule.headers) {
        const lk = k.toLowerCase();
        if (lk === 'cache-control') cacheValues.push(`${v} (via "${rule.pattern}")`);
        else securityValues.set(lk, v);
      }
    }
    if (cacheValues.length !== 1) {
      fail(`Cache-Control overlap/missing for "${urlPath}": matched ${cacheValues.length} rules -> [${cacheValues.join(', ')}]`);
    }
    const actualCC = cacheValues[0].replace(/ \(via ".*"\)$/, '');
    if (actualCC !== expectedCacheControl) {
      fail(`Cache-Control mismatch for "${urlPath}": expected "${expectedCacheControl}", got "${actualCC}"`);
    }
    if (securityValues.get('x-content-type-options') !== 'nosniff') {
      fail(`Missing X-Content-Type-Options: nosniff on "${urlPath}"`);
    }
    if (isStagingChannel && securityValues.get('x-robots-tag') !== 'noindex, nofollow') {
      fail(`Missing X-Robots-Tag: noindex, nofollow on staging path "${urlPath}"`);
    }
  }
  return rules.length;
}

function buildHeadersFile(files, isStagingChannel) {
  // Global rule carries ONLY security / staging noindex headers — NEVER Cache-Control,
  // because Cloudflare Pages appends matching _headers blocks rather than overriding.
  const globalLines = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), fullscreen=(self)'
  ];
  if (isStagingChannel) {
    globalLines.push('  X-Robots-Tag: noindex, nofollow');
  }

  const blocks = [
    globalLines,
    ['/', '  Cache-Control: public, max-age=0, must-revalidate'],
    ['/index.html', '  Cache-Control: public, max-age=0, must-revalidate'],
    ['/deployment-manifest.json', '  Cache-Control: public, max-age=0, must-revalidate']
  ];
  if (isStagingChannel) {
    blocks.push(['/robots.txt', '  Cache-Control: public, max-age=3600, must-revalidate']);
  }

  // 1) Immutable versioned directory rules (guaranteed 100% immutable contents)
  for (const prefix of IMMUTABLE_DIR_PREFIXES) {
    if (files.some(f => f.startsWith(prefix))) {
      blocks.push([`/${prefix}*`, '  Cache-Control: public, max-age=31536000, immutable']);
    }
  }

  // 2) Pure-mutable directory rules (ONLY when every file under dir/ is short-revalidated, zero immutable overlap)
  const mutableFiles = files.filter(f => classifyCache(f).policy === 'short-revalidated');
  const immutableFiles = files.filter(f => classifyCache(f).policy === 'immutable-versioned');
  const pureMutableDirPrefixes = [];
  const candidateDirs = [...new Set(mutableFiles.map(f => path.posix.dirname(f)).filter(d => d !== '.'))].sort();

  for (const dir of candidateDirs) {
    const prefix = dir + '/';
    if (pureMutableDirPrefixes.some(p => prefix.startsWith(p))) continue;
    const hasNonMutable = files.some(f => f.startsWith(prefix) && classifyCache(f).policy !== 'short-revalidated');
    if (!hasNonMutable) {
      pureMutableDirPrefixes.push(prefix);
      blocks.push([`/${prefix}*`, '  Cache-Control: public, max-age=3600, must-revalidate']);
    }
  }

  // 3) Root unversioned .mp3 rule (avoids URL-encoding space/ampersand ambiguity if zero immutable .mp3 files exist)
  const rootMutableMp3s = mutableFiles.filter(f => !f.includes('/') && f.toLowerCase().endsWith('.mp3'));
  const hasImmutableMp3 = immutableFiles.some(f => f.toLowerCase().endsWith('.mp3'));
  const useMp3Wildcard = rootMutableMp3s.length > 0 && !hasImmutableMp3;
  if (useMp3Wildcard) {
    blocks.push(['/*.mp3', '  Cache-Control: public, max-age=3600, must-revalidate']);
  }

  // 4) Explicit per-file mutable rules for mixed directories (e.g., adventure/scenes/ which also holds gnutt-v2.webp)
  for (const rel of mutableFiles) {
    if (pureMutableDirPrefixes.some(p => rel.startsWith(p))) continue;
    if (useMp3Wildcard && !rel.includes('/') && rel.toLowerCase().endsWith('.mp3')) continue;
    blocks.push([encodeUrlPath(rel), '  Cache-Control: public, max-age=3600, must-revalidate']);
  }

  // 5) Explicit per-file immutable rules for versioned files outside immutable directories
  for (const rel of immutableFiles) {
    if (IMMUTABLE_DIR_PREFIXES.some(p => rel.startsWith(p))) continue;
    blocks.push([encodeUrlPath(rel), '  Cache-Control: public, max-age=31536000, immutable']);
  }

  if (blocks.length > MAX_CF_HEADER_RULES) {
    fail(`Generated _headers has ${blocks.length} rules, exceeding Cloudflare Pages limit of ${MAX_CF_HEADER_RULES}.`);
  }

  const content = blocks.map(b => b.join('\n')).join('\n\n') + '\n';

  // Build exact verification matrix for every single exported URL
  const expectedEntries = [
    { urlPath: '/', expectedCacheControl: 'public, max-age=0, must-revalidate' },
    { urlPath: '/index.html', expectedCacheControl: 'public, max-age=0, must-revalidate' },
    { urlPath: '/deployment-manifest.json', expectedCacheControl: 'public, max-age=0, must-revalidate' }
  ];
  if (isStagingChannel) {
    expectedEntries.push({ urlPath: '/robots.txt', expectedCacheControl: 'public, max-age=3600, must-revalidate' });
  }
  for (const rel of files) {
    expectedEntries.push({ urlPath: encodeUrlPath(rel), expectedCacheControl: classifyCache(rel).header });
  }
  verifyNoOverlappingHeaders(content, expectedEntries, isStagingChannel);

  return { ruleCount: blocks.length, content };
}

// 4. Clean and write dist/
fs.rmSync(targetDistDir, { recursive: true, force: true });
fs.mkdirSync(targetDistDir, { recursive: true });

const manifestEntries = [];
let totalBytes = 0;

function writeExportFile(destRel, buf) {
  if (buf.length > MAX_CF_FILE_BYTES) {
    fail(`Exported file "${destRel}" is ${(buf.length / 1048576).toFixed(2)} MiB, exceeding Cloudflare Pages 25 MiB limit.`);
  }
  const destAbs = path.join(targetDistDir, destRel);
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
writeExportFile('index.html', htmlBuf);

for (const rel of sortedFiles) {
  writeExportFile(rel, fs.readFileSync(path.join(root, rel)));
}

const headersObj = buildHeadersFile(sortedFiles, isStaging);
const headersBuf = Buffer.from(headersObj.content, 'utf8');
fs.writeFileSync(path.join(targetDistDir, '_headers'), headersBuf);

// On staging, also emit robots.txt disallowing crawlers as defense-in-depth alongside X-Robots-Tag
let extraCount = 2; // _headers + deployment-manifest.json
if (isStaging) {
  fs.writeFileSync(path.join(targetDistDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  extraCount += 1;
}

const gitCommit = git(['rev-parse', 'HEAD'], true);
const totalExportedFileCount = manifestEntries.length + extraCount;
if (totalExportedFileCount > MAX_CF_FILES) {
  fail(`Total exported file count (${totalExportedFileCount}) exceeds Cloudflare Pages Free limit (${MAX_CF_FILES}).`);
}

const manifest = {
  schema: 'juljakten.deployment-manifest.v1',
  sourceBuild: targetBuild,
  sourceBuildCanonicalSha256: actualHtmlCanonicalSha,
  channel,
  gitCommit,
  approvedSourceCommit: isProduction ? config.approvedSourceCommit : null,
  generatedAt: new Date().toISOString(),
  externalCdnFree: true,
  noindex: isStaging,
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
  path.join(targetDistDir, 'deployment-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

// 5. Post-export checksum verification
for (const entry of manifestEntries) {
  const actualBuf = fs.readFileSync(path.join(targetDistDir, entry.path));
  if (sha256(actualBuf) !== entry.sha256) {
    fail(`Checksum mismatch after export for ${entry.path}`);
  }
}

console.log(`EXPORT OK (${manifest.channel}): ${targetBuild} -> dist/index.html`);
console.log(`  Canonical build SHA-256: ${actualHtmlCanonicalSha}`);
console.log(`  Runtime files: ${manifest.fileCount} (+ metadata = ${totalExportedFileCount} total files, _headers: ${headersObj.ruleCount} rules${isStaging ? ', noindex enabled' : ''})`);
console.log(`  Total runtime size: ${manifest.totalBytes.toLocaleString('en-US')} bytes (${manifest.totalMiB} MiB)`);
console.log(`  Immutable versioned files: ${manifestEntries.filter(f => f.cachePolicy === 'immutable-versioned').length} (locked in registry: ${Object.keys(registry.assets).length})`);
console.log(`  Short-revalidated mutable files: ${manifestEntries.filter(f => f.cachePolicy === 'short-revalidated').length}`);
console.log(`  Always-revalidated entry files: ${manifestEntries.filter(f => f.cachePolicy === 'revalidate-always').length}`);
