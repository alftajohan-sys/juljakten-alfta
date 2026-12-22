/* Juljakten i Alfta — v4.13 Release-Hardened Opt-In Event Telemetry Client (accepted:false safe).
   - Strictly opt-in (zero requests sent unless the player explicitly accepts).
   - Zero restriction on gameplay or diploma generation if declined or ignored.
   - Zero PII: never sends names, actual diploma references, emails, IPs, or fingerprints.
   - Ack-gated persistence: events are NEVER marked as reported in localStorage until
     acknowledged by the server (HTTP 2xx). Failed deliveries stay in a bounded retry queue
     with stable idempotent event IDs and exponential backoff (max 4 attempts).
   - Preflight-free CORS POST: uses Content-Type: text/plain;charset=UTF-8 (CORS-safelisted)
     with JSON body so browsers send ZERO OPTIONS preflight requests.
   - Automatically excludes ?dev=1, company previews, staging builds, GitHub Pages dev hosts,
     localhost, and automated QA (navigator.webdriver / HeadlessChrome).
   - Lightweight 10-minute heartbeat ONLY while the page is actively visible.
   - Fail-safe: storage/network errors are silently ignored and can never affect gameplay. */

export const CONSENT_STORAGE_KEY = 'juljakten.telemetry.consent.v1';
export const TELEMETRY_STATE_KEY = 'juljakten.telemetry.state.v2';
export const HEARTBEAT_MS = 10 * 60 * 1000; // 10 minutes
export const MAX_PENDING_QUEUE = 32;
export const MAX_RETRY_ATTEMPTS = 4;
export const RETRY_BACKOFF_MS = [15000, 60000, 180000]; // 15s, 60s, 3m
export const VALID_MISSIONS = new Set([
  'wash', 'ica', 'ekmans', 'grill', 'pizza', 'school', 'apotek', 'rek',
  'lin', 'flora', 'permia', 'napoli', 'sport', 'ok', 'gnutt', 'hem',
]);

function randomOpaqueId(cryptoObj = globalThis.crypto) {
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID().replace(/-/g, '');
  }
  const bytes = new Uint8Array(16);
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function isTelemetryEnvironmentExcluded({
  location = globalThis.location,
  navigator = globalThis.navigator,
  devMode = false,
} = {}) {
  try {
    if (devMode) return true;
    const protocol = String(location?.protocol || '');
    const host = String(location?.hostname || '').toLowerCase();
    const pathname = String(location?.pathname || '').toLowerCase();
    const search = String(location?.search || '').toLowerCase();

    if (protocol !== 'https:' && protocol !== 'http:') return true;
    if (!host || host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local')) return true;
    if (host.includes('staging') || host.endsWith('.github.io')) return true;
    if (pathname.includes('preview') || pathname.includes('kontrollcentral')) return true;
    if (/([?&])(dev|preview|qa|test|company)=/i.test(search) || /(?:^|[?&])dev=1(?:&|$)/i.test(search)) return true;

    if (navigator?.webdriver === true) return true;
    const ua = String(navigator?.userAgent || '');
    if (/HeadlessChrome|Playwright|Puppeteer|Selenium/i.test(ua)) return true;

    return false;
  } catch {
    return true;
  }
}

export function createTelemetryClient({
  endpoint = null, // Remains null until Johan explicitly approves and activates production tracking
  storage = globalThis.localStorage,
  fetchFn = globalThis.fetch ? globalThis.fetch.bind(globalThis) : null,
  location = globalThis.location,
  navigator = globalThis.navigator,
  documentObj = globalThis.document,
  windowObj = globalThis.window,
  cryptoObj = globalThis.crypto,
  nowFn = () => Date.now(),
  devMode = false,
  heartbeatMs = HEARTBEAT_MS,
  retryBackoffMs = RETRY_BACKOFF_MS,
  maxRetryAttempts = MAX_RETRY_ATTEMPTS,
  allowTestTransport = false,
} = {}) {
  let heartbeatTimer = null;
  let retryTimer = null;
  let flushing = false;
  let sessionStarted = false;
  let currentStartId = null;
  let disposed = false;

  function getConsent() {
    try {
      const v = storage?.getItem(CONSENT_STORAGE_KEY);
      return v === 'granted' || v === 'declined' ? v : 'unset';
    } catch {
      return 'unset';
    }
  }

  const isEligible = () => {
    if (disposed || !endpoint || !fetchFn) return false;
    if (!allowTestTransport && isTelemetryEnvironmentExcluded({ location, navigator, devMode })) return false;
    return getConsent() === 'granted';
  };

  function loadState() {
    try {
      const raw = storage?.getItem(TELEMETRY_STATE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || typeof p.profileId !== 'string') return null;
      return {
        profileId: p.profileId,
        ackedMissions: Array.isArray(p.ackedMissions) ? p.ackedMissions : [],
        ackedComplete: p.ackedComplete === true,
        ackedDiplomaSlots: Array.isArray(p.ackedDiplomaSlots) ? p.ackedDiplomaSlots : [],
        ackedStarts: Array.isArray(p.ackedStarts) ? p.ackedStarts.slice(-10) : [],
        pending: Array.isArray(p.pending) ? p.pending.slice(0, MAX_PENDING_QUEUE) : [],
      };
    } catch {
      return null;
    }
  }

  function saveState(st) {
    try {
      storage?.setItem(TELEMETRY_STATE_KEY, JSON.stringify(st));
    } catch {}
  }

  function ensureProfileState() {
    let st = loadState();
    if (!st) {
      st = {
        profileId: randomOpaqueId(cryptoObj),
        ackedMissions: [],
        ackedComplete: false,
        ackedDiplomaSlots: [],
        ackedStarts: [],
        pending: [],
      };
      saveState(st);
    }
    return st;
  }

  function setConsent(choice) {
    try {
      if (choice === 'granted') {
        storage?.setItem(CONSENT_STORAGE_KEY, 'granted');
        ensureProfileState();
        if (sessionStarted) startHeartbeatLoop();
        flushPending();
      } else {
        storage?.setItem(CONSENT_STORAGE_KEY, 'declined');
        storage?.removeItem(TELEMETRY_STATE_KEY);
        stopHeartbeatLoop();
        stopRetryTimer();
      }
    } catch {}
  }

  async function sendSingle(payload) {
    if (!isEligible()) return { status: 'skip' };
    try {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => { try { controller.abort(); } catch {} }, 4000) : null;
      try {
        // Content-Type: text/plain;charset=UTF-8 is a CORS-safelisted simple request -> ZERO OPTIONS preflights!
        const res = await fetchFn(endpoint, {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          keepalive: true,
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify(payload),
          signal: controller?.signal,
        });
        if (res && res.ok) {
          let body = null;
          if (typeof res.json === 'function') {
            try { body = await res.json(); } catch {}
          } else if (typeof res.text === 'function') {
            try { const txt = await res.text(); body = txt ? JSON.parse(txt) : null; } catch {}
          }
          // NEVER mark permanently acknowledged when server explicitly reports accepted:false or ok:false!
          if (body && (body.accepted === false || body.ok === false)) {
            return body.retryable === true ? { status: 'retry' } : { status: 'drop' };
          }
          return { status: 'acked' };
        }
        const code = Number(res?.status || 0);
        // Permanent client/schema/origin errors (400/403/405/413): drop without retrying
        if (code >= 400 && code < 500 && code !== 429 && code !== 408) {
          return { status: 'drop' };
        }
        return { status: 'retry' };
      } finally {
        if (timer) clearTimeout(timer);
      }
    } catch {
      return { status: 'retry' };
    }
  }

  function markAcked(st, item) {
    const p = item.payload;
    if (p.event === 'start' && p.startId) {
      if (!st.ackedStarts.includes(p.startId)) st.ackedStarts = [...st.ackedStarts.slice(-9), p.startId];
    } else if (p.event === 'minigame_complete' && p.missionId) {
      if (!st.ackedMissions.includes(p.missionId)) st.ackedMissions.push(p.missionId);
    } else if (p.event === 'game_complete') {
      st.ackedComplete = true;
    } else if (p.event === 'diploma_created' && p.diplomaSlotId) {
      if (!st.ackedDiplomaSlots.includes(p.diplomaSlotId)) st.ackedDiplomaSlots.push(p.diplomaSlotId);
    }
  }

  function isAlreadyAcked(st, key, payload) {
    if (payload.event === 'start') return st.ackedStarts.includes(payload.startId);
    if (payload.event === 'minigame_complete') return st.ackedMissions.includes(payload.missionId);
    if (payload.event === 'game_complete') return st.ackedComplete === true;
    if (payload.event === 'diploma_created') return st.ackedDiplomaSlots.includes(payload.diplomaSlotId);
    return false;
  }

  function stopRetryTimer() {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  function scheduleNextRetry(st) {
    stopRetryTimer();
    if (disposed || !isEligible() || !st?.pending?.length) return;
    const now = nowFn();
    let earliest = Infinity;
    for (const item of st.pending) {
      if (item.nextAt < earliest) earliest = item.nextAt;
    }
    if (!Number.isFinite(earliest)) return;
    const delay = Math.max(250, Math.min(earliest - now, 300000));
    retryTimer = setTimeout(() => {
      retryTimer = null;
      flushPending();
    }, delay);
  }

  async function flushPending({ forceNow = false } = {}) {
    if (flushing || !isEligible()) return 0;
    flushing = true;
    let ackedCount = 0;
    try {
      let st = loadState();
      if (!st || !st.pending.length) return 0;
      const now = nowFn();
      const nextQueue = [];
      for (const item of st.pending) {
        if (isAlreadyAcked(st, item.key, item.payload)) continue;
        if (!forceNow && item.nextAt > now) {
          nextQueue.push(item);
          continue;
        }
        const outcome = await sendSingle(item.payload);
        if (outcome.status === 'acked') {
          markAcked(st, item);
          ackedCount++;
        } else if (outcome.status === 'retry') {
          const attempts = Number(item.attempts || 0) + 1;
          if (attempts < maxRetryAttempts) {
            const backoff = retryBackoffMs[Math.min(attempts - 1, retryBackoffMs.length - 1)] ?? 60000;
            nextQueue.push({ ...item, attempts, nextAt: nowFn() + backoff });
          }
          // After maxRetryAttempts, drop from pending WITHOUT marking acked!
        }
        // 'drop' discards without marking acked; 'skip' preserves item if still eligible
        else if (outcome.status === 'skip') {
          nextQueue.push(item);
        }
      }
      st.pending = nextQueue.slice(0, MAX_PENDING_QUEUE);
      saveState(st);
      scheduleNextRetry(st);
      return ackedCount;
    } finally {
      flushing = false;
    }
  }

  function enqueueAndFlush(key, payload) {
    if (!isEligible()) return Promise.resolve(0);
    const st = ensureProfileState();
    if (isAlreadyAcked(st, key, payload)) return Promise.resolve(0);
    if (!st.pending.some((i) => i.key === key)) {
      if (st.pending.length >= MAX_PENDING_QUEUE) st.pending.shift();
      st.pending.push({ key, payload, attempts: 0, nextAt: 0 });
      saveState(st);
    }
    return flushPending();
  }

  function reportGameStart() {
    sessionStarted = true;
    if (!isEligible()) return Promise.resolve(0);
    const st = ensureProfileState();
    if (!currentStartId) currentStartId = randomOpaqueId(cryptoObj);
    startHeartbeatLoop();
    return enqueueAndFlush(`start:${currentStartId}`, {
      event: 'start',
      profileId: st.profileId,
      startId: currentStartId,
    });
  }

  function reportHeartbeat() {
    if (!isEligible() || !sessionStarted) return Promise.resolve(false);
    if (documentObj && documentObj.visibilityState && documentObj.visibilityState !== 'visible') {
      return Promise.resolve(false);
    }
    const st = ensureProfileState();
    flushPending();
    return sendSingle({ event: 'heartbeat', profileId: st.profileId }).then((r) => r.status === 'acked');
  }

  function reportMinigameComplete(missionId) {
    if (!VALID_MISSIONS.has(missionId) || !isEligible()) return Promise.resolve(0);
    const st = ensureProfileState();
    return enqueueAndFlush(`mg:${missionId}`, {
      event: 'minigame_complete',
      profileId: st.profileId,
      missionId,
    });
  }

  function reportGameComplete() {
    if (!isEligible()) return Promise.resolve(0);
    const st = ensureProfileState();
    return enqueueAndFlush('win', { event: 'game_complete', profileId: st.profileId });
  }

  function reportDiplomaSlots(slotIds) {
    if (!Array.isArray(slotIds) || !slotIds.length || !isEligible()) return Promise.resolve(0);
    const st = ensureProfileState();
    let queued = false;
    for (const rawId of slotIds) {
      const id = String(rawId || '').trim();
      if (!/^[A-Za-z0-9_-]{12,64}$/.test(id)) continue;
      if (st.ackedDiplomaSlots.includes(id)) continue;
      const key = `dip:${id}`;
      if (st.pending.some((i) => i.key === key)) continue;
      if (st.pending.length >= MAX_PENDING_QUEUE) st.pending.shift();
      st.pending.push({
        key,
        payload: { event: 'diploma_created', profileId: st.profileId, diplomaSlotId: id },
        attempts: 0,
        nextAt: 0,
      });
      queued = true;
    }
    if (queued) saveState(st);
    return flushPending();
  }

  function startHeartbeatLoop() {
    stopHeartbeatLoop();
    if (!isEligible() || !sessionStarted) return;
    heartbeatTimer = setInterval(() => {
      if (documentObj?.visibilityState === 'visible') {
        reportHeartbeat();
      }
    }, heartbeatMs);
  }

  function stopHeartbeatLoop() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  const onVisChange = () => {
    if (documentObj?.visibilityState === 'visible') {
      if (sessionStarted && isEligible() && !heartbeatTimer) startHeartbeatLoop();
      if (isEligible()) flushPending();
    } else {
      stopHeartbeatLoop();
    }
  };
  const onOnline = () => {
    if (isEligible()) flushPending({ forceNow: true });
  };
  try { documentObj?.addEventListener?.('visibilitychange', onVisChange); } catch {}
  try { windowObj?.addEventListener?.('online', onOnline); } catch {}

  function dispose() {
    disposed = true;
    stopHeartbeatLoop();
    stopRetryTimer();
    try { documentObj?.removeEventListener?.('visibilitychange', onVisChange); } catch {}
    try { windowObj?.removeEventListener?.('online', onOnline); } catch {}
  }

  return {
    getConsent,
    setConsent,
    isEligible,
    reportGameStart,
    reportHeartbeat,
    reportMinigameComplete,
    reportGameComplete,
    reportDiplomaSlots,
    flushPending,
    getStateSnapshot: () => loadState(),
    dispose,
  };
}

export function mountTelemetryConsentBanner(container, telemetry) {
  if (!container || !telemetry || typeof document === 'undefined') return null;
  if (document.getElementById('julConsentBar')) return document.getElementById('julConsentBar');

  const style = document.createElement('style');
  style.id = 'julConsentCss';
  style.textContent = `
#julConsentBar{
  position:absolute;left:max(14px,env(safe-area-inset-left,0px));top:max(14px,env(safe-area-inset-top,0px));
  z-index:4;max-width:min(360px,calc(100vw - 82px));pointer-events:auto;
  font-family:system-ui,-apple-system,sans-serif;color:#f7f2e6;
}
@media(min-width:760px){
 #julConsentBar{top:auto;bottom:max(14px,env(safe-area-inset-bottom,0px));max-width:340px;}
}
#julConsentBar .jc-card{
  background:rgba(13,32,28,.88);border:1px solid rgba(230,194,113,.48);
  border-radius:14px;padding:11px 14px;backdrop-filter:blur(8px);
  box-shadow:0 10px 28px rgba(0,0,0,.48);
}
#julConsentBar .jc-title{font-size:12.5px;font-weight:750;color:#f5d892;margin:0 0 4px;letter-spacing:.02em}
#julConsentBar .jc-text{font-size:12px;line-height:1.42;color:#d6e2de;margin:0 0 9px}
#julConsentBar .jc-btns{display:flex;flex-wrap:wrap;gap:7px}
#julConsentBar button{
  appearance:none;cursor:pointer;min-height:34px;padding:6px 12px;border-radius:999px;
  font:650 12px/1.1 system-ui,-apple-system,sans-serif;touch-action:manipulation;
  border:1px solid rgba(230,194,113,.45);transition:background .15s,border-color .15s;
}
#julConsentBar .jc-yes{background:linear-gradient(180deg,#25594a,#183d33);color:#fff8e6;border-color:#e6c271}
#julConsentBar .jc-yes:hover{background:#2d6b59}
#julConsentBar .jc-no{background:rgba(255,255,255,.07);color:#d4e0dc;border-color:rgba(255,255,255,.24)}
#julConsentBar .jc-no:hover{background:rgba(255,255,255,.15)}
#julConsentBar .jc-chip{
  display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;
  background:rgba(13,32,28,.72);border:1px solid rgba(230,194,113,.36);
  color:#e4ece9;font-size:12px;font-weight:600;backdrop-filter:blur(6px);
}
#julConsentBar .jc-chip b{color:#f5d892}
@media(max-height:430px){#julConsentBar .jc-text{font-size:11px;margin-bottom:6px}#julConsentBar .jc-card{padding:8px 10px}}
`;
  if (!document.getElementById('julConsentCss')) document.head.append(style);

  const host = document.createElement('aside');
  host.id = 'julConsentBar';
  host.setAttribute('aria-label', 'Inställning för anonym spelstatistik');

  let expanded = telemetry.getConsent() === 'unset';
  const render = () => {
    const choice = telemetry.getConsent();
    if (!expanded && choice !== 'unset') {
      host.innerHTML = `<button type="button" class="jc-chip" data-toggle>Anonym statistik: <b>${choice === 'granted' ? 'På' : 'Av'}</b> · Ändra</button>`;
      host.querySelector('[data-toggle]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        expanded = true;
        render();
      });
      return;
    }
    host.innerHTML = `<div class="jc-card">
      <p class="jc-title">Valfri anonym besöksstatistik</p>
      <p class="jc-text">Vill du dela helt anonym statistik (utan namn, diplomkod eller personuppgifter) så arrangören vet ungefär hur många som spelar och hur många priser som behövs? Spelet och diplomen fungerar precis likadant om du säger nej.</p>
      <div class="jc-btns">
        <button type="button" class="jc-yes" data-yes>Ja, dela anonym statistik</button>
        <button type="button" class="jc-no" data-no>Nej tack</button>
      </div>
    </div>`;
    host.querySelector('[data-yes]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      telemetry.setConsent('granted');
      expanded = false;
      render();
    });
    host.querySelector('[data-no]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      telemetry.setConsent('declined');
      expanded = false;
      render();
    });
  };
  render();
  container.append(host);
  return host;
}
