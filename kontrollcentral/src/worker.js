/* Juljaktens Kontrollcentral — Production-Hardened Cloudflare Worker.
   - Strict separation: public POST /api/ingest/event vs Cloudflare-Access-protected admin routes (/, /api/admin/*).
   - Accepts text/plain (zero CORS OPTIONS preflights!) AND application/json, with strict Origin & schema validation.
   - Enforces the 24–28 December 2026 (Europe/Stockholm) reporting period at BOTH ingestion and summary queries.
   - Executes every event write inside an atomic D1 db.batch() transaction against idempotent WITHOUT ROWID source tables
     so interrupted/concurrent requests can never drift aggregate counters.
   - Distinguishes daily NEW browser profiles from daily ACTIVE unique browser profiles.
   - Caches admin summary for 60s (invalidated immediately on prize/settings edits) to protect D1 read quotas. */

import {
  EVENT_WINDOW_START,
  EVENT_WINDOW_END,
  EVENT_DAYS,
  MINIGAME_CATALOG,
  VALID_MISSION_IDS,
  VALID_EVENT_TYPES,
  FORBIDDEN_PII_KEYS,
  ACTIVE_WINDOW_MS,
  LAST_SEEN_THROTTLE_MS,
  SUMMARY_CACHE_TTL_MS,
  DEFAULT_RESERVE_PCT,
  toStockholmDayKey,
  isWithinEventWindow,
  formatStockholmTimestamp,
  computePrizePlan,
} from './constants.js';
import { verifyAdminRequest } from './auth.js';
import { renderDashboardHtml } from './dashboard-ui.js';

const OPAQUE_ID_RE = /^[A-Za-z0-9_-]{12,64}$/;
const ALLOWED_INGEST_KEYS = new Set(['event', 'profileId', 'startId', 'missionId', 'diplomaSlotId']);
const MAX_INGEST_BYTES = 1024;
const MAX_ADMIN_BYTES = 4096;

// Volatile per-isolate rate limiter (never persisted to D1 or logs).
const rateBuckets = new Map();
let ephemeralSaltHour = -1;
let ephemeralSaltKey = null;

// Short-lived per-isolate summary cache to protect D1 Free row-read quotas.
let summaryCache = null; // { summary, expiresAt, nowMs }

async function ephemeralRateKey(rawIp, nowMs) {
  const hour = Math.floor(nowMs / 3600000);
  if (hour !== ephemeralSaltHour || !ephemeralSaltKey) {
    ephemeralSaltHour = hour;
    const raw = new Uint8Array(32);
    crypto.getRandomValues(raw);
    ephemeralSaltKey = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    rateBuckets.clear();
  }
  const mac = await crypto.subtle.sign('HMAC', ephemeralSaltKey, new TextEncoder().encode(rawIp || 'unknown'));
  return Array.from(new Uint8Array(mac).slice(0, 10), (b) => b.toString(16).padStart(2, '0')).join('');
}

function checkBucket(key, limit, windowMs, nowMs) {
  if (rateBuckets.size > 5000) rateBuckets.clear();
  const entry = rateBuckets.get(key);
  if (!entry || nowMs >= entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: nowMs + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

export function resetWorkerCachesForTest() {
  rateBuckets.clear();
  summaryCache = null;
}

function nowOf(env) {
  return env?.NOW_MS ? Number(env.NOW_MS) : Date.now();
}

function parseAllowedOrigins(env) {
  return String(env?.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => Boolean(s) && s !== '*' && /^https?:\/\//i.test(s));
}

function isTelemetryEnabled(env) {
  return String(env?.TELEMETRY_ENABLED || '').trim().toLowerCase() === 'true';
}

function corsHeaders(request, env) {
  const origin = request.headers.get('origin') || '';
  const allowed = parseAllowedOrigins(env);
  const h = {
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
  if (origin && allowed.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
  }
  return h;
}

function jsonRes(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders,
    },
  });
}

function validateIngestPayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'Payload måste vara ett JSON-objekt.';
  }
  for (const k of Object.keys(data)) {
    const low = k.toLowerCase();
    if (FORBIDDEN_PII_KEYS.has(low)) {
      return `Förbjudet personuppgiftsfält: ${k}`;
    }
    if (!ALLOWED_INGEST_KEYS.has(k)) {
      return `Otillåtet fält: ${k}`;
    }
  }
  if (!VALID_EVENT_TYPES.has(data.event)) {
    return 'Ogiltig händelsetyp.';
  }
  if (typeof data.profileId !== 'string' || !OPAQUE_ID_RE.test(data.profileId)) {
    return 'Ogiltigt profil-ID.';
  }
  if (data.event === 'start') {
    if (typeof data.startId !== 'string' || !OPAQUE_ID_RE.test(data.startId)) {
      return 'Ogiltigt start-ID.';
    }
  }
  if (data.event === 'minigame_complete') {
    if (typeof data.missionId !== 'string' || !VALID_MISSION_IDS.has(data.missionId)) {
      return 'Ogiltigt uppdrags-ID.';
    }
  }
  if (data.event === 'diploma_created') {
    if (typeof data.diplomaSlotId !== 'string' || !OPAQUE_ID_RE.test(data.diplomaSlotId)) {
      return 'Ogiltigt diplomplats-ID.';
    }
  }
  return null;
}

async function handleIngest(request, env) {
  const ch = corsHeaders(request, env);
  const origin = request.headers.get('origin') || '';
  const allowed = parseAllowedOrigins(env);
  const originAuthorized = Boolean(origin && allowed.length > 0 && allowed.includes(origin));

  if (request.method === 'OPTIONS') {
    if (!originAuthorized) {
      return jsonRes({ ok: false, error: 'Otillåten källa (Origin).' }, 403, ch);
    }
    return new Response(null, { status: 204, headers: ch });
  }
  if (request.method !== 'POST') {
    return jsonRes({ ok: false, error: 'Endast POST tillåts.' }, 405, ch);
  }

  // Fail-closed origin check (empty ALLOWED_ORIGINS, wildcards, or missing/unlisted Origin are all rejected).
  // Note: Origin/CORS is an abuse barrier only, NOT authentication; strict validation, PII rejection,
  // rate limiting, and event-window enforcement still apply to every request.
  if (!originAuthorized) {
    return jsonRes({ ok: false, error: 'Otillåten källa (Origin).' }, 403, ch);
  }

  // Explicit server-side telemetry enable/disable kill-switch (defaults to disabled -> zero D1 writes).
  if (!isTelemetryEnabled(env)) {
    return jsonRes({ ok: true, accepted: false, reason: 'telemetry_disabled' }, 202, ch);
  }

  const now = nowOf(env);
  const ipLimit = Number(env?.RATE_LIMIT_IP_PER_MIN || 120);
  const profileLimit = Number(env?.RATE_LIMIT_PROFILE_PER_MIN || 40);
  const ipHash = await ephemeralRateKey(request.headers.get('cf-connecting-ip') || 'local', now);
  if (!checkBucket(`ip:${ipHash}`, ipLimit, 60000, now)) {
    return jsonRes({ ok: false, error: 'För många förfrågningar. Försök igen senare.' }, 429, { ...ch, 'Retry-After': '60' });
  }

  let rawText;
  try {
    rawText = await request.text();
  } catch {
    return jsonRes({ ok: false, error: 'Kunde inte läsa förfrågan.' }, 400, ch);
  }
  if (!rawText || rawText.length > MAX_INGEST_BYTES) {
    return jsonRes({ ok: false, error: 'Förfrågan är tom eller för stor.' }, 413, ch);
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    return jsonRes({ ok: false, error: 'Ogiltig JSON.' }, 400, ch);
  }

  const err = validateIngestPayload(data);
  if (err) {
    return jsonRes({ ok: false, error: err }, 400, ch);
  }

  if (!checkBucket(`p:${data.profileId}`, profileLimit, 60000, now)) {
    return jsonRes({ ok: false, error: 'För många händelser för profilen.' }, 429, { ...ch, 'Retry-After': '60' });
  }

  const dayKey = toStockholmDayKey(now);
  // Strictly restrict Christmas event recording to 24–28 December 2026 (Europe/Stockholm).
  // Outside the window, return 202 accepted:false with ZERO D1 writes so clients don't retry endlessly.
  if (!isWithinEventWindow(dayKey)) {
    return jsonRes({ ok: true, accepted: false, reason: 'outside_event_window', dayKey }, 202, ch);
  }

  const db = env.DB;
  const throttleCutoff = now - LAST_SEEN_THROTTLE_MS;

  // Build ONE atomic D1 batch transaction (all statements succeed or roll back together).
  // No denormalized counter columns exist; all summaries derive directly from idempotent source rows.
  const stmts = [
    // 1. Register profile if new (records first_day for Daily NEW browser profiles)
    db.prepare(
      `INSERT OR IGNORE INTO profiles (profile_id, first_seen_at, last_seen_at, first_day, completed_at, completed_day)
       VALUES (?, ?, ?, ?, NULL, NULL)`
    ).bind(data.profileId, now, now, dayKey),

    // 2. Update last_seen_at at most once every 3 minutes (or immediately on heartbeat) to conserve indexed D1 writes
    db.prepare(
      data.event === 'heartbeat'
        ? `UPDATE profiles SET last_seen_at = ? WHERE profile_id = ? AND last_seen_at < ?`
        : `UPDATE profiles SET last_seen_at = ? WHERE profile_id = ? AND last_seen_at < ?`
    ).bind(now, data.profileId, data.event === 'heartbeat' ? now : throttleCutoff),

    // 3. Record daily ACTIVE unique browser profile (1 write max per profile per Stockholm day)
    db.prepare(
      `INSERT OR IGNORE INTO daily_active_profiles (day_key, profile_id) VALUES (?, ?)`
    ).bind(dayKey, data.profileId),
  ];

  let eventStmtIndex = -1;
  if (data.event === 'start') {
    eventStmtIndex = stmts.length;
    stmts.push(
      db.prepare(
        `INSERT OR IGNORE INTO game_starts (start_id, profile_id, day_key, created_at) VALUES (?, ?, ?, ?)`
      ).bind(data.startId, data.profileId, dayKey, now)
    );
  } else if (data.event === 'minigame_complete') {
    eventStmtIndex = stmts.length;
    stmts.push(
      db.prepare(
        `INSERT OR IGNORE INTO minigame_completions (profile_id, mission_id, day_key, completed_at) VALUES (?, ?, ?, ?)`
      ).bind(data.profileId, data.missionId, dayKey, now)
    );
  } else if (data.event === 'game_complete') {
    eventStmtIndex = stmts.length;
    stmts.push(
      db.prepare(
        `UPDATE profiles SET completed_at = ?, completed_day = ? WHERE profile_id = ? AND completed_at IS NULL`
      ).bind(now, dayKey, data.profileId)
    );
  } else if (data.event === 'diploma_created') {
    eventStmtIndex = stmts.length;
    stmts.push(
      db.prepare(
        `INSERT OR IGNORE INTO diploma_reports (profile_id, diploma_slot_id, day_key, created_at) VALUES (?, ?, ?, ?)`
      ).bind(data.profileId, data.diplomaSlotId, dayKey, now)
    );
  }

  const results = await db.batch(stmts);
  const deduplicated = eventStmtIndex >= 0 ? (results[eventStmtIndex]?.meta?.changes === 0) : false;

  return jsonRes({ ok: true, accepted: true, deduplicated }, 202, ch);
}

async function buildSummary(db, now, { bypassCache = false } = {}) {
  const cacheTtl = SUMMARY_CACHE_TTL_MS;
  if (!bypassCache && summaryCache && Math.abs(now - summaryCache.nowMs) < cacheTtl && now < summaryCache.expiresAt) {
    return summaryCache.summary;
  }

  const todayKey = toStockholmDayKey(now);
  const inEventWindow = isWithinEventWindow(todayKey);
  const activeCutoff = now - ACTIVE_WINDOW_MS;

  // All KPIs, daily stats, and mini-game stats are strictly restricted to 2026-12-24 .. 2026-12-28 (Europe/Stockholm).
  const [
    activeRow,
    profileTotRow,
    startsTotRow,
    diplomasTotRow,
    dailyNewRes,
    dailyActiveRes,
    dailyStartsRes,
    dailyCompletedRes,
    dailyDiplomasRes,
    mgRes,
    pledgeRes,
    settingRow,
  ] = await Promise.all([
    inEventWindow
      ? db.prepare(
          `SELECT COUNT(*) AS cnt FROM profiles
           WHERE last_seen_at >= ? AND first_day BETWEEN ? AND ?`
        ).bind(activeCutoff, EVENT_WINDOW_START, EVENT_WINDOW_END).first()
      : Promise.resolve({ cnt: 0 }),

    db.prepare(
      `SELECT
         COUNT(*) AS unique_profiles,
         SUM(CASE WHEN completed_day BETWEEN ? AND ? THEN 1 ELSE 0 END) AS completed_games
       FROM profiles
       WHERE first_day BETWEEN ? AND ?`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END, EVENT_WINDOW_START, EVENT_WINDOW_END).first(),

    db.prepare(
      `SELECT COUNT(*) AS cnt FROM game_starts WHERE day_key BETWEEN ? AND ?`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).first(),

    db.prepare(
      `SELECT COUNT(*) AS cnt FROM diploma_reports WHERE day_key BETWEEN ? AND ?`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).first(),

    db.prepare(
      `SELECT first_day AS day_key, COUNT(*) AS cnt FROM profiles
       WHERE first_day BETWEEN ? AND ? GROUP BY first_day`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT day_key, COUNT(*) AS cnt FROM daily_active_profiles
       WHERE day_key BETWEEN ? AND ? GROUP BY day_key`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT day_key, COUNT(*) AS cnt FROM game_starts
       WHERE day_key BETWEEN ? AND ? GROUP BY day_key`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT completed_day AS day_key, COUNT(*) AS cnt FROM profiles
       WHERE completed_day BETWEEN ? AND ? GROUP BY completed_day`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT day_key, COUNT(*) AS cnt FROM diploma_reports
       WHERE day_key BETWEEN ? AND ? GROUP BY day_key`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT mission_id, COUNT(*) AS cnt FROM minigame_completions
       WHERE day_key BETWEEN ? AND ? GROUP BY mission_id`
    ).bind(EVENT_WINDOW_START, EVENT_WINDOW_END).all(),

    db.prepare(
      `SELECT id, company_name, gift_type, confirmed_qty, notes, created_at, updated_at
       FROM prize_pledges
       ORDER BY company_name COLLATE NOCASE ASC, created_at ASC`
    ).all(),

    db.prepare(`SELECT value FROM admin_settings WHERE key = 'reserve_pct'`).first(),
  ]);

  const toMap = (res) => new Map((res?.results || []).map((r) => [r.day_key, Number(r.cnt || 0)]));
  const newMap = toMap(dailyNewRes);
  const activeMap = toMap(dailyActiveRes);
  const startsMap = toMap(dailyStartsRes);
  const completedMap = toMap(dailyCompletedRes);
  const diplomasMap = toMap(dailyDiplomasRes);

  const daily = EVENT_DAYS.map((d) => ({
    dayKey: d.key,
    label: d.label,
    shortLabel: d.shortLabel,
    newProfiles: newMap.get(d.key) || 0,
    activeProfiles: activeMap.get(d.key) || 0,
    gameStarts: startsMap.get(d.key) || 0,
    completedGames: completedMap.get(d.key) || 0,
    diplomasReported: diplomasMap.get(d.key) || 0,
  }));

  const mgMap = new Map((mgRes?.results || []).map((r) => [r.mission_id, Number(r.cnt || 0)]));
  const minigames = MINIGAME_CATALOG.map((m) => ({
    id: m.id,
    name: m.name,
    completions: mgMap.get(m.id) || 0,
  }));

  const uniqueProfiles = Number(profileTotRow?.unique_profiles || 0);
  const completedGames = Number(profileTotRow?.completed_games || 0);
  const totalStarts = Number(startsTotRow?.cnt || 0);
  const reportedDiplomas = Number(diplomasTotRow?.cnt || 0);
  const completionRatePct = uniqueProfiles > 0
    ? Math.round((completedGames / uniqueProfiles) * 1000) / 10
    : 0;

  const reservePct = settingRow ? Number(settingRow.value) : DEFAULT_RESERVE_PCT;
  const pledges = (pledgeRes?.results || []).map((r) => ({
    id: r.id,
    companyName: r.company_name,
    giftType: r.gift_type,
    confirmedQty: Number(r.confirmed_qty || 0),
    notes: r.notes || '',
    createdAt: Number(r.created_at || 0),
    updatedAt: Number(r.updated_at || 0),
  }));
  const totalConfirmedGifts = pledges.reduce((sum, p) => sum + p.confirmedQty, 0);
  const prizePlan = computePrizePlan(reportedDiplomas, totalConfirmedGifts, reservePct);

  const summary = {
    mode: 'live',
    timezone: 'Europe/Stockholm',
    reportingPeriod: {
      start: EVENT_WINDOW_START,
      end: EVENT_WINDOW_END,
      currentDayKey: todayKey,
      active: inEventWindow,
    },
    updatedAtIso: new Date(now).toISOString(),
    updatedAtLabel: formatStockholmTimestamp(now),
    kpis: {
      activeSessions15m: Number(activeRow?.cnt || 0),
      uniqueProfiles,
      totalStarts,
      completedGames,
      reportedDiplomas,
      completionRatePct,
    },
    daily,
    minigames,
    prizes: {
      ...prizePlan,
      pledges,
    },
  };

  summaryCache = { summary, nowMs: now, expiresAt: now + cacheTtl };
  return summary;
}

function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[;"\r\n,]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildSummaryCsv(summary) {
  const lines = [];
  const row = (...cols) => lines.push(cols.map(csvCell).join(';'));

  row('Juljaktens Kontrollcentral — Statistikexport');
  row('Läge', summary.mode === 'synthetic' ? 'SYNTETISK FÖRHANDSVISNING (EXEMPELDATA)' : 'Produktion (live)');
  row('Rapportperiod', '2026-12-24 – 2026-12-28 (Europe/Stockholm)');
  row('Senast uppdaterad', summary.updatedAtLabel);
  lines.push('');

  row('ÖVERSIKT (24–28 DECEMBER 2026)', 'Värde', 'Notering');
  row('Uppskattat aktiva sessioner (senaste 15 min)', summary.kpis.activeSessions15m, 'Endast under pågående evenemangsperiod (aktiv flik)');
  row('Totalt unika deltagande webbläsarprofiler', summary.kpis.uniqueProfiles, 'Ej samma som unika personer (syskon kan dela enhet)');
  row('Totalt antal spelstarter', summary.kpis.totalStarts, 'Idempotenta spelstarter under 24–28 dec');
  row('Slutförda spel', summary.kpis.completedGames, 'Profiler som klarat alla 16 uppdrag och finalen');
  row('Slutförandegrad (%)', `${summary.kpis.completionRatePct}%`, 'Slutförda spel / unika webbläsarprofiler');
  row('Rapporterade enskilda diplom (inkl. syskon)', summary.kpis.reportedDiplomas, 'Räknar nya syskondiplom separat; omtryck/stavningsändringar räknas ej dubbelt');
  lines.push('');

  row('DAGLIG STATISTIK (24–28 DECEMBER 2026, EUROPE/STOCKHOLM)');
  row('Datum', 'Nya webbläsarprofiler', 'Aktiva unika webbläsarprofiler', 'Spelstarter', 'Slutförda spel', 'Rapporterade diplom');
  for (const d of summary.daily) {
    row(d.label, d.newProfiles, d.activeProfiles, d.gameStarts, d.completedGames, d.diplomasReported);
  }
  lines.push('');

  row('SLUTFÖRDA MINISPEL (24–28 DEC)');
  row('Minispel', 'ID', 'Antal slutföranden');
  for (const m of summary.minigames) {
    row(m.name, m.id, m.completions);
  }
  lines.push('');

  row('PRISPLANERING (PLANERINGSUPPSKATTNING — EJ GARANTERAD PRISRÄTT)');
  row('Rapporterade diplom', summary.prizes.reportedDiplomas);
  row('Reservmarginal (%)', `${summary.prizes.reservePct}%`);
  row('Uppskattat behov inkl. reserv', summary.prizes.estimatedRequired);
  row('Totalt bekräftade gåvor', summary.prizes.totalConfirmedGifts);
  row('Återstående behov (uppskattning)', summary.prizes.remainingNeeded);
  lines.push('');

  row('MEDVERKANDE FÖRETAG OCH GÅVOR');
  row('Företag', 'Typ av gåva', 'Bekräftat antal', 'Anteckningar');
  for (const p of summary.prizes.pledges) {
    row(p.companyName, p.giftType, p.confirmedQty, p.notes);
  }

  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function validatePrizeInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Ogiltig data.' };
  const companyName = String(body.companyName || '').trim().slice(0, 120);
  const giftType = String(body.giftType || '').trim().slice(0, 160);
  const notes = String(body.notes || '').trim().slice(0, 400);
  const confirmedQty = Number(body.confirmedQty);
  if (!companyName) return { error: 'Ange företagsnamn.' };
  if (!giftType) return { error: 'Ange typ av gåva.' };
  if (!Number.isInteger(confirmedQty) || confirmedQty < 0 || confirmedQty > 100000) {
    return { error: 'Bekräftat antal måste vara ett heltal (0–100000).' };
  }
  return { companyName, giftType, confirmedQty, notes };
}

async function readAdminJson(request) {
  const txt = await request.text();
  if (!txt || txt.length > MAX_ADMIN_BYTES) throw new Error('Ogiltig storlek på förfrågan.');
  return JSON.parse(txt);
}

async function handleAdmin(request, env, url) {
  const auth = await verifyAdminRequest(request, env);
  if (!auth.ok) {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return new Response(
        `<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Åtkomst nekad — Juljaktens Kontrollcentral</title></head><body style="font-family:system-ui;background:#0d201c;color:#f7f2e6;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px"><main style="max-width:520px;background:#15302a;border:1px solid #e6c27166;border-radius:16px;padding:28px"><h1 style="font-family:Georgia,serif;color:#fff6de;margin:0 0 12px">Åtkomst kräver Cloudflare Access</h1><p style="margin:0;line-height:1.5;color:#d6e2de">${auth.error}</p></main></body></html>`,
        {
          status: auth.status,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow',
            'X-Frame-Options': 'DENY',
          },
        }
      );
    }
    return jsonRes({ ok: false, error: auth.error }, auth.status);
  }

  const db = env.DB;
  const now = nowOf(env);

  if ((url.pathname === '/' || url.pathname === '/index.html') && request.method === 'GET') {
    return new Response(renderDashboardHtml({ previewMode: false, adminEmail: auth.email }), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
  }

  if (url.pathname === '/api/admin/summary' && request.method === 'GET') {
    const force = url.searchParams.get('fresh') === '1';
    const summary = await buildSummary(db, now, { bypassCache: force });
    return jsonRes(summary, 200);
  }

  if (url.pathname === '/api/admin/export.csv' && request.method === 'GET') {
    const summary = await buildSummary(db, now, { bypassCache: true });
    const csv = buildSummaryCsv(summary);
    const stamp = toStockholmDayKey(now);
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="juljakten-kontrollcentral-${stamp}.csv"`,
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (url.pathname === '/api/admin/prizes' && request.method === 'GET') {
    const summary = await buildSummary(db, now, { bypassCache: true });
    return jsonRes({ ok: true, prizes: summary.prizes }, 200);
  }

  if (url.pathname === '/api/admin/prizes' && request.method === 'POST') {
    let body;
    try { body = await readAdminJson(request); } catch { return jsonRes({ ok: false, error: 'Ogiltig JSON.' }, 400); }
    const v = validatePrizeInput(body);
    if (v.error) return jsonRes({ ok: false, error: v.error }, 400);
    const id = crypto.randomUUID();
    await db.prepare(
      `INSERT INTO prize_pledges (id, company_name, gift_type, confirmed_qty, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(id, v.companyName, v.giftType, v.confirmedQty, v.notes, now, now).run();
    summaryCache = null;
    const summary = await buildSummary(db, now, { bypassCache: true });
    return jsonRes({ ok: true, id, summary }, 201);
  }

  const prizeIdMatch = url.pathname.match(/^\/api\/admin\/prizes\/([A-Za-z0-9_-]{8,64})$/);
  if (prizeIdMatch) {
    const id = prizeIdMatch[1];
    if (request.method === 'PUT') {
      let body;
      try { body = await readAdminJson(request); } catch { return jsonRes({ ok: false, error: 'Ogiltig JSON.' }, 400); }
      const v = validatePrizeInput(body);
      if (v.error) return jsonRes({ ok: false, error: v.error }, 400);
      const r = await db.prepare(
        `UPDATE prize_pledges SET company_name = ?, gift_type = ?, confirmed_qty = ?, notes = ?, updated_at = ? WHERE id = ?`
      ).bind(v.companyName, v.giftType, v.confirmedQty, v.notes, now, id).run();
      if (!r?.meta?.changes) return jsonRes({ ok: false, error: 'Posten hittades inte.' }, 404);
      summaryCache = null;
      const summary = await buildSummary(db, now, { bypassCache: true });
      return jsonRes({ ok: true, summary }, 200);
    }
    if (request.method === 'DELETE') {
      const r = await db.prepare(`DELETE FROM prize_pledges WHERE id = ?`).bind(id).run();
      if (!r?.meta?.changes) return jsonRes({ ok: false, error: 'Posten hittades inte.' }, 404);
      summaryCache = null;
      const summary = await buildSummary(db, now, { bypassCache: true });
      return jsonRes({ ok: true, summary }, 200);
    }
  }

  if (url.pathname === '/api/admin/settings' && request.method === 'PUT') {
    let body;
    try { body = await readAdminJson(request); } catch { return jsonRes({ ok: false, error: 'Ogiltig JSON.' }, 400); }
    const reservePct = Number(body?.reservePct);
    if (!Number.isFinite(reservePct) || reservePct < 0 || reservePct > 100) {
      return jsonRes({ ok: false, error: 'Reservmarginal måste vara mellan 0 och 100 %.' }, 400);
    }
    const rounded = Math.round(reservePct * 10) / 10;
    await db.prepare(
      `INSERT INTO admin_settings (key, value, updated_at) VALUES ('reserve_pct', ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).bind(String(rounded), now).run();
    summaryCache = null;
    const summary = await buildSummary(db, now, { bypassCache: true });
    return jsonRes({ ok: true, summary }, 200);
  }

  return jsonRes({ ok: false, error: 'Hittades inte.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ingest/event') {
      return handleIngest(request, env);
    }
    if (url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
    return handleAdmin(request, env, url);
  },
};
