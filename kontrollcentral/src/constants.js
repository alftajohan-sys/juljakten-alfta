/* Juljaktens Kontrollcentral — Shared Constants, Mission Catalog, Event Window & Timezone Utilities.
   Zero external dependencies; runs identically in Cloudflare Workers, Node.js, and browsers. */

export const EVENT_WINDOW_START = '2026-12-24';
export const EVENT_WINDOW_END = '2026-12-28';

export const EVENT_DAYS = [
  { key: '2026-12-24', label: '24 dec (Julafton)', shortLabel: '24 dec' },
  { key: '2026-12-25', label: '25 dec (Juldagen)', shortLabel: '25 dec' },
  { key: '2026-12-26', label: '26 dec (Annandag jul)', shortLabel: '26 dec' },
  { key: '2026-12-27', label: '27 dec', shortLabel: '27 dec' },
  { key: '2026-12-28', label: '28 dec', shortLabel: '28 dec' },
];

export const EVENT_DAY_SET = new Set(EVENT_DAYS.map((d) => d.key));

export const MINIGAME_CATALOG = [
  { id: 'ica',    name: 'ICA Alftahallen' },
  { id: 'ekmans', name: 'Ekmans Hem & Färg' },
  { id: 'apotek', name: 'Apoteket' },
  { id: 'rek',    name: 'Rekonomerna' },
  { id: 'school', name: 'Alftaskolan' },
  { id: 'grill',  name: 'Grillhuset' },
  { id: 'pizza',  name: 'Alfta Restaurang & Pizzeria' },
  { id: 'napoli', name: 'Pizzeria Napoli' },
  { id: 'lin',    name: 'Linbageriet' },
  { id: 'flora',  name: 'Interflora' },
  { id: 'hem',    name: 'Hemköp' },
  { id: 'ok',     name: 'OKQ8' },
  { id: 'wash',   name: 'Woxnadalens Bilservice' },
  { id: 'permia', name: 'Permia Inredningar' },
  { id: 'sport',  name: 'Alfta Sporthall' },
  { id: 'gnutt',  name: 'Bobo & Gnuttarna' },
];

export const VALID_MISSION_IDS = new Set(MINIGAME_CATALOG.map((m) => m.id));
export const VALID_EVENT_TYPES = new Set([
  'start',
  'heartbeat',
  'minigame_complete',
  'game_complete',
  'diploma_created',
]);

export const FORBIDDEN_PII_KEYS = new Set([
  'name', 'firstname', 'first_name', 'lastname', 'last_name', 'fullname', 'full_name',
  'childname', 'child_name', 'email', 'mail', 'phone', 'address',
  'ref', 'diplomaref', 'diploma_ref', 'reference', 'ip', 'ipaddress', 'ip_address',
  'useragent', 'user_agent', 'fingerprint', 'deviceid', 'device_id',
]);

export const ACTIVE_WINDOW_MS = 15 * 60 * 1000;      // 15 minutes
export const LAST_SEEN_THROTTLE_MS = 3 * 60 * 1000;  // Update last_seen_at at most every 3 min (saves D1 indexed writes)
export const HEARTBEAT_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
export const SUMMARY_CACHE_TTL_MS = 60 * 1000;       // 60-second server-side summary cache
export const DEFAULT_RESERVE_PCT = 15;

const stockholmDateFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Stockholm',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const stockholmDateTimeFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Stockholm',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export function toStockholmDayKey(epochMs = Date.now()) {
  return stockholmDateFmt.format(new Date(epochMs));
}

export function isWithinEventWindow(dayKey) {
  return typeof dayKey === 'string' && dayKey >= EVENT_WINDOW_START && dayKey <= EVENT_WINDOW_END;
}

export function formatStockholmTimestamp(epochMs = Date.now()) {
  return `${stockholmDateTimeFmt.format(new Date(epochMs))} (CET)`;
}

export function computePrizePlan(reportedDiplomas, totalConfirmedGifts, reservePct = DEFAULT_RESERVE_PCT) {
  const diplomas = Math.max(0, Number(reportedDiplomas) || 0);
  const confirmed = Math.max(0, Number(totalConfirmedGifts) || 0);
  const pct = Math.max(0, Math.min(100, Number(reservePct) || 0));
  const estimatedRequired = diplomas > 0 ? Math.ceil(diplomas * (1 + pct / 100)) : 0;
  const remainingNeeded = Math.max(0, estimatedRequired - confirmed);
  const surplus = Math.max(0, confirmed - estimatedRequired);
  const coveragePct = estimatedRequired > 0
    ? Math.min(999, Math.round((confirmed / estimatedRequired) * 100))
    : (confirmed > 0 ? 100 : 0);
  return {
    reportedDiplomas: diplomas,
    totalConfirmedGifts: confirmed,
    reservePct: pct,
    estimatedRequired,
    remainingNeeded,
    surplus,
    coveragePct,
  };
}
