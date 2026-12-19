import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { root, build } from './release.mjs';

const registryPath = path.join(root, 'scripts', 'immutable-asset-registry.json');
assert(fs.existsSync(registryPath), 'Missing scripts/immutable-asset-registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
assert(registry.assets && typeof registry.assets === 'object', 'Invalid immutable asset registry');

const TEXT_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.md', '']);
function canonicalHash(relPath, buf) {
  const ext = path.extname(relPath).toLowerCase();
  const base = path.basename(relPath);
  const data = (TEXT_EXTS.has(ext) || base === 'LICENSE')
    ? Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8')
    : buf;
  return crypto.createHash('sha256').update(data).digest('hex');
}

let verified = 0;
for (const [rel, meta] of Object.entries(registry.assets)) {
  const abs = path.join(root, rel);
  assert(fs.existsSync(abs), `Locked immutable asset missing: ${rel} (first locked in ${meta.firstSeenBuild})`);
  const actual = canonicalHash(rel, fs.readFileSync(abs));
  assert.equal(
    actual,
    meta.canonicalSha256,
    `IMMUTABLE ASSET OVERWRITE DETECTED for ${rel}: expected ${meta.canonicalSha256}, got ${actual}. Version the filename instead of modifying in place.`
  );
  verified++;
}
console.log('PASS', build, verified, 'locked immutable assets verified unchanged');
