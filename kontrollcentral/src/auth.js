/* Juljaktens Kontrollcentral — Cloudflare Access JWT Verification (Web Crypto API).
   Zero external dependencies. Verifies RS256 signatures against Cloudflare Access JWKS,
   enforces AUD, ISS, EXP/NBF, and an explicit email allowlist (restricted to Johan).
   Fails closed whenever Access config is missing or placeholder. */

const jwksCache = new Map(); // teamDomain -> { keys, fetchedAt }
const JWKS_TTL_MS = 10 * 60 * 1000;

function base64UrlToBytes(b64u) {
  const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64u.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeJwtPart(b64u) {
  const bytes = base64UrlToBytes(b64u);
  return JSON.parse(new TextDecoder().decode(bytes));
}

function extractAccessJwt(request) {
  const header = request.headers.get('cf-access-jwt-assertion') || request.headers.get('Cf-Access-Jwt-Assertion');
  if (header && header.trim()) return header.trim();
  const cookie = request.headers.get('cookie') || '';
  const m = cookie.match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
  return m ? decodeURIComponent(m[1]).trim() : null;
}

async function getJwks(teamDomain, env, forceRefresh = false) {
  if (env?.JWKS_OVERRIDE) {
    return Array.isArray(env.JWKS_OVERRIDE) ? env.JWKS_OVERRIDE : env.JWKS_OVERRIDE.keys || [];
  }
  const cached = jwksCache.get(teamDomain);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < JWKS_TTL_MS) {
    return cached.keys;
  }
  const url = `https://${teamDomain}/cdn-cgi/access/certs`;
  const res = await fetch(url, { cf: { cacheTtl: 300 } });
  if (!res.ok) throw new Error(`JWKS fetch failed (${res.status})`);
  const data = await res.json();
  const keys = Array.isArray(data?.keys) ? data.keys : [];
  jwksCache.set(teamDomain, { keys, fetchedAt: Date.now() });
  return keys;
}

async function verifySignature(signingInput, sigBytes, jwk) {
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  return crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    sigBytes,
    new TextEncoder().encode(signingInput)
  );
}

function isPlaceholder(val) {
  return !val || String(val).trim() === '' || String(val).includes('REPLACE_WITH_');
}

export async function verifyAdminRequest(request, env) {
  if (env?.DEV_BYPASS_ACCESS === 'true') {
    return { ok: true, email: 'local-dev@alfta.test', bypass: true };
  }

  const teamDomain = String(env?.CF_ACCESS_TEAM_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/+$/, '').trim();
  const expectedAud = String(env?.CF_ACCESS_AUD || '').trim();
  const allowedEmails = String(env?.ALLOWED_ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (isPlaceholder(teamDomain) || isPlaceholder(expectedAud) || allowedEmails.length === 0) {
    return {
      ok: false,
      status: 503,
      error: 'Cloudflare Access är inte konfigurerat på servern (CF_ACCESS_TEAM_DOMAIN / CF_ACCESS_AUD / ALLOWED_ADMIN_EMAILS saknas).',
    };
  }

  const token = extractAccessJwt(request);
  if (!token) {
    return { ok: false, status: 401, error: 'Autentisering via Cloudflare Access krävs.' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Ogiltig autentiseringstoken.' };
  }

  let header, payload;
  try {
    header = decodeJwtPart(parts[0]);
    payload = decodeJwtPart(parts[1]);
  } catch {
    return { ok: false, status: 401, error: 'Kunde inte läsa autentiseringstoken.' };
  }

  if (header?.alg !== 'RS256') {
    return { ok: false, status: 403, error: 'Ogiltig signeringsalgoritm.' };
  }

  const nowSec = Math.floor((env?.NOW_MS ? Number(env.NOW_MS) : Date.now()) / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec - 30) {
    return { ok: false, status: 401, error: 'Sessionen har löpt ut. Logga in igen via Cloudflare Access.' };
  }
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 60) {
    return { ok: false, status: 403, error: 'Token är inte giltig ännu.' };
  }

  const expectedIss = `https://${teamDomain}`;
  if (payload.iss !== expectedIss) {
    return { ok: false, status: 403, error: 'Ogiltig utfärdare (iss).' };
  }

  const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audList.includes(expectedAud)) {
    return { ok: false, status: 403, error: 'Ogiltig applikations-AUD.' };
  }

  const email = String(payload.email || '').trim().toLowerCase();
  if (!email || !allowedEmails.includes(email)) {
    return { ok: false, status: 403, error: 'Kontot saknar behörighet till Juljaktens Kontrollcentral.' };
  }

  const sigBytes = base64UrlToBytes(parts[2]);
  const signingInput = `${parts[0]}.${parts[1]}`;

  try {
    let keys = await getJwks(teamDomain, env, false);
    let candidate = header.kid ? keys.find((k) => k.kid === header.kid) : keys[0];
    if (!candidate) {
      keys = await getJwks(teamDomain, env, true);
      candidate = header.kid ? keys.find((k) => k.kid === header.kid) : keys[0];
    }
    if (!candidate) {
      return { ok: false, status: 403, error: 'Matchande signeringsnyckel hittades inte.' };
    }
    const valid = await verifySignature(signingInput, sigBytes, candidate);
    if (!valid) {
      return { ok: false, status: 403, error: 'Ogiltig JWT-signatur.' };
    }
  } catch {
    return { ok: false, status: 503, error: 'Kunde inte verifiera Cloudflare Access-certifikat.' };
  }

  return { ok: true, email };
}
