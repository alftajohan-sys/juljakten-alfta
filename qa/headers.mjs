import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { root, build, html } from './release.mjs';

const hasLegacyCdn = /cdn\.jsdelivr\.net|esm\.sh/.test(html);
if (hasLegacyCdn) {
  console.log('SKIP', build, '(legacy external-CDN build; Cloudflare _headers validation applies to vendored v359+ builds)');
  process.exit(0);
}

function parseAdditiveHeaders(text) {
  const rules = [];
  let cur = null;
  for (const rawLine of text.split(/\r?\n/)) {
    assert(rawLine.length <= 2000, 'Header line exceeds Cloudflare 2000-char limit');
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
  assert(rules.length <= 100, `Cloudflare _headers rule limit exceeded: ${rules.length} > 100`);
  return rules;
}

function matchPattern(pattern, urlPath) {
  if (pattern === urlPath) return true;
  return new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(urlPath);
}

function checkExport(modeArgs, expectStaging) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jul-hdr-'));
  try {
    const r = spawnSync(
      process.execPath,
      [path.join(root, 'scripts', 'export-production.mjs'), ...modeArgs, '--out', tmpDir],
      { cwd: root, encoding: 'utf8' }
    );
    assert.equal(r.status, 0, `Export failed for ${modeArgs.join(' ')}:\n${r.stderr}\n${r.stdout}`);

    const manifest = JSON.parse(fs.readFileSync(path.join(tmpDir, 'deployment-manifest.json'), 'utf8'));
    const headersText = fs.readFileSync(path.join(tmpDir, '_headers'), 'utf8');
    const rules = parseAdditiveHeaders(headersText);

    const targets = [
      { urlPath: '/', expected: 'public, max-age=0, must-revalidate' },
      { urlPath: '/index.html', expected: 'public, max-age=0, must-revalidate' },
      { urlPath: '/deployment-manifest.json', expected: 'public, max-age=0, must-revalidate' }
    ];
    if (expectStaging) {
      targets.push({ urlPath: '/robots.txt', expected: 'public, max-age=3600, must-revalidate' });
    }
    for (const f of manifest.files) {
      if (f.path === 'index.html') continue;
      targets.push({
        urlPath: '/' + f.path.split('/').map(encodeURIComponent).join('/'),
        expected: f.cacheControl
      });
    }

    for (const t of targets) {
      const matchedCC = [];
      let hasNosniff = false;
      let hasNoindex = false;
      for (const rule of rules) {
        if (!matchPattern(rule.pattern, t.urlPath)) continue;
        for (const [k, v] of rule.headers) {
          const lk = k.toLowerCase();
          if (lk === 'cache-control') matchedCC.push(`${v} [${rule.pattern}]`);
          if (lk === 'x-content-type-options' && v === 'nosniff') hasNosniff = true;
          if (lk === 'x-robots-tag' && /noindex/i.test(v)) hasNoindex = true;
        }
      }
      assert.equal(
        matchedCC.length,
        1,
        `Expected exactly 1 Cache-Control match for ${t.urlPath}, got ${matchedCC.length}: ${matchedCC.join(' ; ')}`
      );
      const actual = matchedCC[0].replace(/ \[.*\]$/, '');
      assert.equal(actual, t.expected, `Wrong Cache-Control for ${t.urlPath}`);
      assert.equal((actual.match(/max-age=/gi) || []).length, 1, `Multiple max-age directives on ${t.urlPath}`);
      assert(hasNosniff, `Missing nosniff on ${t.urlPath}`);
      if (expectStaging) assert(hasNoindex, `Missing noindex on staging ${t.urlPath}`);
      else assert(!hasNoindex, `Unexpected noindex on non-staging ${t.urlPath}`);
    }
    return { checkedPaths: targets.length, ruleCount: rules.length };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const previewRes = checkExport([build, '--preview'], false);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'release-config.json'), 'utf8'));
let stagingInfo = '';
if (cfg.stagingBuild === build) {
  const stagingRes = checkExport(['--staging'], true);
  stagingInfo = `, staging (${stagingRes.checkedPaths} paths, ${stagingRes.ruleCount} rules, noindex verified)`;
}
console.log(
  'PASS',
  build,
  `Cloudflare _headers zero-overlap verified: preview (${previewRes.checkedPaths} paths, ${previewRes.ruleCount} rules)${stagingInfo}`
);
