/* Juljakten i Alfta — v4.22: Dedicated Guide Dog Wayfinding Engine
 *
 * Separate from the compass navigation module (wayfinding-v3.js), which remains untouched.
 * Built specifically for the full overworld `blocked` collision geometry (buildings,
 * fences, snowbanks, shrubs, Voxnan river/bridges, railway barriers/crossings, map bounds):
 *
 *  - Finer 16-unit grid resolution (configurable via `step`) for narrow crossings/bridges.
 *  - Lazy cached walkability + edge validation (fast startup, low mobile memory).
 *  - Never skips an intermediate turning waypoint unless the direct segment to the NEXT
 *    waypoint is collision-free (prevents cutting corners into fences/railway/river).
 *  - String-pulling simplification ALWAYS validates the final segment into `target`.
 *  - Goal cells are validated for a clear final line to `target`.
 *  - Never returns an obstructed direct fallback while calculating or when a search fails.
 *  - Spreads A* work across frames without starving or cancelling in-progress long searches.
 *  - Supports full-map distances (OKQ8/Linbageriet south of the railway -> Tommy's PV).
 */

const DEFAULT_STEP = 16;
const DIST = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const DIRS = [
 [1, 0], [-1, 0], [0, 1], [0, -1],
 [1, 1], [1, -1], [-1, 1], [-1, -1]
];

class MinHeap {
 constructor() { this.a = []; }
 push(node) {
  const a = this.a;
  a.push(node);
  let i = a.length - 1;
  while (i > 0) {
   const p = (i - 1) >> 1;
   if (a[p].f <= node.f) break;
   a[i] = a[p];
   i = p;
  }
  a[i] = node;
 }
 pop() {
  const a = this.a;
  if (!a.length) return null;
  const top = a[0];
  const last = a.pop();
  if (a.length) {
   let i = 0;
   while (true) {
    let c = i * 2 + 1;
    if (c >= a.length) break;
    if (c + 1 < a.length && a[c + 1].f < a[c].f) c++;
    if (a[c].f >= last.f) break;
    a[i] = a[c];
    i = c;
   }
   a[i] = last;
  }
  return top;
 }
 get length() { return this.a.length; }
}

export function createDogWayfinder({
 blocked,
 minX,
 maxX,
 minZ,
 maxZ,
 clock = () => performance.now(),
 step = DEFAULT_STEP
} = {}) {
 const ox = Math.ceil(minX / step) * step;
 const oz = Math.ceil(minZ / step) * step;
 const cols = Math.floor((maxX - ox) / step) + 1;
 const rows = Math.floor((maxZ - oz) / step) + 1;
 const N = cols * rows;

 // Lazy walkability & edge caches (0 = unknown, 1 = passable, -1 = blocked)
 const walkable = new Int8Array(N);
 const edges = new Uint8Array(N);
 const edgeKnown = new Uint8Array(N);

 let key = '';
 let tx = NaN;
 let tz = NaN;
 let wps = null;
 let wi = 0;
 let job = null;
 let failed = false;
 let retryAt = -Infinity;
 let directAt = -Infinity;
 let pstart = { x: 0, z: 0 };

 const idx = (c, r) => r * cols + c;
 const point = n => ({ x: ox + (n % cols) * step, z: oz + ((n / cols) | 0) * step });

 function inBounds(x, z) {
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ;
 }

 function pass(n) {
  if (n < 0 || n >= N) return false;
  let v = walkable[n];
  if (!v) {
   const p = point(n);
   v = (!inBounds(p.x, p.z) || blocked(p.x, p.z)) ? -1 : 1;
   walkable[n] = v;
  }
  return v === 1;
 }

 // Strict line-of-sight check sampled every 5 units with optional lateral safety padding.
 function freeLine(a, b, pad = 0) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.5) return true;
  const n = Math.max(1, Math.ceil(d / 5));
  const px = pad ? (-dz / d) * pad : 0;
  const pz = pad ? (dx / d) * pad : 0;
  for (let i = 1; i <= n; i++) {
   const t = i / n;
   const x = a.x + dx * t;
   const z = a.z + dz * t;
   if (!inBounds(x, z) || blocked(x, z)) return false;
   if (pad && i < n) {
    if (!inBounds(x + px, z + pz) || blocked(x + px, z + pz)) return false;
    if (!inBounds(x - px, z - pz) || blocked(x - px, z - pz)) return false;
   }
  }
  return true;
 }

 function canEdge(n, next, dir) {
  const bit = 1 << dir;
  if (edgeKnown[n] & bit) return !!(edges[n] & bit);
  edgeKnown[n] |= bit;
  if (!pass(next)) return false;
  const [dx, dz] = DIRS[dir];
  const col = n % cols;
  const row = (n / cols) | 0;
  // Prevent diagonal corner cutting through fences, walls, or bridge parapets.
  if (dx && dz && (!pass(idx(col + dx, row)) || !pass(idx(col, row + dz)))) return false;
  if (!freeLine(point(n), point(next), 0)) return false;
  edges[n] |= bit;
  return true;
 }

 function nearestStart(pos) {
  const c0 = Math.round((pos.x - ox) / step);
  const r0 = Math.round((pos.z - oz) / step);
  // First search tightly for a node with direct unobstructed line-of-sight from `pos`.
  for (const maxR of [3, 6, 10]) {
   let best = -1;
   let bestD = Infinity;
   for (let dz = -maxR; dz <= maxR; dz++) {
    for (let dx = -maxR; dx <= maxR; dx++) {
     const c = c0 + dx, r = r0 + dz;
     if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
     const n = idx(c, r);
     if (!pass(n)) continue;
     const p = point(n);
     const d = DIST(pos, p);
     if (d >= bestD) continue;
     if (!freeLine(pos, p, 0)) continue;
     best = n;
     bestD = d;
    }
   }
   if (best >= 0) return best;
  }
  return -1;
 }

 function collectGoals(target) {
  const goals = new Set();
  const c0 = Math.round((target.x - ox) / step);
  const r0 = Math.round((target.z - oz) / step);
  for (const gr of [28, 48, 72]) {
   const pad = Math.ceil(gr / step) + 1;
   for (let dz = -pad; dz <= pad; dz++) {
    for (let dx = -pad; dx <= pad; dx++) {
     const c = c0 + dx, r = r0 + dz;
     if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
     const n = idx(c, r);
     const p = point(n);
     if (DIST(target, p) > gr || !pass(n)) continue;
     // CRITICAL: only accept goal nodes that have a verified clear final segment to `target`!
     if (!freeLine(p, target, 0)) continue;
     goals.add(n);
    }
   }
   if (goals.size) return { goals, gr };
  }
  return { goals, gr: 28 };
 }

 function plan(pos, now) {
  job = null;
  failed = false;
  retryAt = now + 2200;
  pstart = { x: pos.x, z: pos.z };
  const target = { x: tx, z: tz };

  // Fast direct path only if clearly unobstructed with a safety margin.
  if (freeLine(pos, target, 4)) {
   wps = [target];
   wi = 0;
   return;
  }

  const initial = nearestStart(pos);
  if (initial < 0) {
   failed = true;
   wps = null;
   return;
  }

  const { goals, gr } = collectGoals(target);
  if (!goals.size) {
   failed = true;
   wps = null;
   return;
  }

  const heuristic = n => Math.max(0, DIST(target, point(n)) - gr);
  const heap = new MinHeap();
  const cost = new Float32Array(N);
  const prev = new Int32Array(N);
  const closed = new Uint8Array(N);
  cost.fill(Infinity);
  prev.fill(-1);
  cost[initial] = 0;
  heap.push({ n: initial, f: heuristic(initial) * 1.18 });
  job = { heap, cost, prev, closed, goals, heuristic, expanded: 0 };
 }

 // String-pulling simplification that NEVER skips across obstacles or leaves an invalid final segment.
 function simplify(list, target) {
  if (!list.length) return [];
  const out = [];
  let i = 0;
  while (i < list.length - 1) {
   let j = list.length - 1;
   while (j > i + 1 && !freeLine(list[i], list[j], 4)) j--;
   out.push(list[j]);
   i = j;
  }
  if (!out.length) out.push(list[list.length - 1]);

  // Only replace/append `target` when the final segment is genuinely collision-free.
  const last = out[out.length - 1];
  if (DIST(last, target) <= 1) {
   out[out.length - 1] = target;
  } else if (freeLine(last, target, 0)) {
   out.push(target);
  }
  return out;
 }

 function work(ms = 6, maxNodes = 480) {
  if (!job) return;
  const stop = clock() + ms;
  let count = 0;
  while (job.heap.length && count < maxNodes) {
   if (count && count % 8 === 0 && clock() >= stop) return;
   count++;
   const { heap, cost, prev, closed, goals, heuristic } = job;
   const popped = heap.pop();
   if (!popped) break;
   const n = popped.n;
   if (closed[n]) continue;
   closed[n] = 1;
   job.expanded++;

   if (goals.has(n)) {
    const list = [];
    for (let k = n; k >= 0; k = prev[k]) list.push(point(k));
    list.reverse();
    job = null;
    failed = false;
    wps = simplify(list, { x: tx, z: tz });
    wi = 0;
    return;
   }

   const col = n % cols;
   const row = (n / cols) | 0;
   for (let i = 0; i < DIRS.length; i++) {
    const [dx, dz] = DIRS[i];
    const c = col + dx, r = row + dz;
    if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
    const next = idx(c, r);
    if (closed[next]) continue;
    const g = cost[n] + step * (dx && dz ? Math.SQRT2 : 1);
    if (g >= cost[next]) continue;
    if (!canEdge(n, next, i)) continue;
    cost[next] = g;
    prev[next] = n;
    heap.push({ n: next, f: g + heuristic(next) * 1.18 });
   }
  }
  if (!job.heap.length) {
   job = null;
   failed = true;
   wps = null;
  }
 }

 function deviation(pos) {
  if (!wps || !wps.length) return Infinity;
  const pts = [pstart, ...wps];
  let best = Infinity;
  for (let k = Math.max(0, wi); k < pts.length - 1; k++) {
   const a = pts[k], b = pts[k + 1];
   const dx = b.x - a.x, dz = b.z - a.z;
   const l2 = dx * dx + dz * dz || 1;
   const u = Math.max(0, Math.min(1, ((pos.x - a.x) * dx + (pos.z - a.z) * dz) / l2));
   best = Math.min(best, Math.hypot(pos.x - a.x - u * dx, pos.z - a.z - u * dz));
  }
  return best;
 }

 function clear() {
  key = '';
  tx = tz = NaN;
  wps = null;
  wi = 0;
  job = null;
  failed = false;
  retryAt = -Infinity;
  directAt = -Infinity;
 }

 function replan(pos, now = clock()) {
  if (!key || !Number.isFinite(tx) || !Number.isFinite(tz)) return;
  plan(pos, now);
 }

 function update(pos, target, now = clock()) {
  if (!target) {
   if (key) clear();
   return null;
  }
  const nextKey = target.id || `${target.x},${target.z}`;
  if (key !== nextKey || tx !== target.x || tz !== target.z) {
   clear();
   key = nextKey;
   tx = target.x;
   tz = target.z;
   plan(pos, now);
  }

  // Spread long-distance A* work across frames without aborting it.
  if (job) work();

  if (wps && wps.length) {
   // Never skip a turning waypoint unless the segment to the NEXT waypoint is genuinely collision-free.
   while (wi < wps.length - 1) {
    const dCurr = DIST(pos, wps[wi]);
    if (dCurr < 14) {
     wi++;
    } else if (dCurr < 36 && freeLine(pos, wps[wi + 1], 4)) {
     wi++;
    } else {
     break;
    }
   }

   if (now >= directAt) {
    directAt = now + 450;
    const t = { x: tx, z: tz };
    const isDirect = wps.length === 1 && wps[0].x === tx && wps[0].z === tz;
    if (!isDirect) {
     if (freeLine(pos, t, 6)) {
      wps = [t];
      wi = 0;
     } else if (!job && now >= retryAt && deviation(pos) > 140) {
      plan(pos, now);
     }
    } else if (!job && !freeLine(pos, t, 0) && now >= retryAt) {
     plan(pos, now);
    }
   }

   const aim = wps[Math.min(wi, wps.length - 1)];
   if (aim && DIST(pos, aim) > 1) {
    return { x: aim.x, z: aim.z, routed: true, calculating: !!job, failed: false };
   }
  }

  // While calculating or if search failed, NEVER tell the dog to walk straight through obstacles.
  if (job) {
   return { x: pos.x, z: pos.z, routed: false, calculating: true, failed: false };
  }
  if (failed) {
   if (now >= retryAt) plan(pos, now);
   return { x: pos.x, z: pos.z, routed: false, calculating: !!job, failed: !job };
  }
  return { x: tx, z: tz, routed: true, calculating: false, failed: false };
 }

 return {
  update,
  clear,
  replan,
  freeLine,
  get pending() { return !!job; },
  get failed() { return failed; },
  get path() { return wps ? wps.map(p => ({ ...p })) : null; }
 };
}
