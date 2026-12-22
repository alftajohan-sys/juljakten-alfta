/* Juljakten i Alfta — v3.80 Personalized Completion Diploma Data & Storage.
   Stores diplomas strictly locally under a separate versioned key (juljakten.diplomas.v1).
   No external transmission; references are local identifiers only (not prize redemption codes). */

export const DIPLOMA_STORAGE_KEY = 'juljakten.diplomas.v1';
export const DIPLOMA_SCHEMA = 'juljakten.diploma.v1';

export const DIPLOMA_CONFIG = {
 width: 2480,  // A4 landscape @ ~212 dpi
 height: 1754,
 backgroundSrc: './intro-v2/assets/dawn-alfta-nabban.webp',
 isPlaceholder: false,
 placeholderNote: '',
 year: 2026,
 missionsRequired: 16,
};

export const DIPLOMA_TEXT = {
 heading: 'JULHJÄLTEDIPLOM',
 awardedTo: 'Detta diplom tilldelas',
 body: 'För att med mod, klurighet och hjälpsamhet ha genomfört Juljakten i Alfta och räddat julen!',
 missions: '16 av 16 uppdrag slutförda',
 yearLabel: 'Julen 2026',
 closing: 'God jul och bra jobbat!',
 brand: 'Juljakten i Alfta',
};

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // omits 0/O/1/I for readability

export function isDiplomaUnlocked(state) {
 if (!state) return false;
 const earnedCount = typeof state.count === 'number'
  ? state.count
  : Array.isArray(state.earned)
   ? state.earned.length
   : state.earned instanceof Set
    ? state.earned.size
    : 0;
 return earnedCount >= DIPLOMA_CONFIG.missionsRequired && !!state.won;
}

export function normalizeNameParts(firstName = '', lastName = '') {
 const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
 const first = clean(firstName);
 const last = clean(lastName);
 const fullName = [first, last].filter(Boolean).join(' ');
 return { firstName: first, lastName: last, fullName };
}

export function generateDiplomaRef(cryptoObj = globalThis.crypto) {
 const bytes = new Uint8Array(12);
 if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
  cryptoObj.getRandomValues(bytes);
 } else {
  throw new Error('Cryptographic random generator unavailable for diploma reference.');
 }
 const chars = Array.from(bytes, b => REF_ALPHABET[b % REF_ALPHABET.length]).join('');
 return `JJ26-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

export function generateTelemetrySlotId(cryptoObj = globalThis.crypto) {
 if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
  return cryptoObj.randomUUID().replace(/-/g, '');
 }
 const bytes = new Uint8Array(16);
 if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
  cryptoObj.getRandomValues(bytes);
 } else {
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
 }
 return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function loadDiplomas(storage = globalThis.localStorage) {
 try {
  if (!storage) return [];
  const raw = storage.getItem(DIPLOMA_STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  if (!parsed || parsed.schema !== DIPLOMA_SCHEMA || !Array.isArray(parsed.diplomas)) return [];
  return parsed.diplomas.filter(d => d && typeof d.ref === 'string' && typeof d.fullName === 'string' && d.fullName.trim());
 } catch {
  return [];
 }
}

export function saveDiplomas(diplomas, storage = globalThis.localStorage) {
 if (!storage) return false;
 try {
  const payload = {
   schema: DIPLOMA_SCHEMA,
   savedAt: new Date().toISOString(),
   diplomas: diplomas.map(d => ({
    id: d.id || d.ref,
    ref: d.ref,
    telemetrySlotId: d.telemetrySlotId || generateTelemetrySlotId(),
    firstName: d.firstName || '',
    lastName: d.lastName || '',
    fullName: d.fullName,
    year: DIPLOMA_CONFIG.year,
    missionsCompleted: DIPLOMA_CONFIG.missionsRequired,
    createdAt: d.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    // Reserved for optional future server-side prize verification (unused locally).
    serverVerification: null,
   })),
  };
  storage.setItem(DIPLOMA_STORAGE_KEY, JSON.stringify(payload));
  return true;
 } catch {
  return false;
 }
}

export function sanitizeFilename(name) {
 return String(name || 'julhjalte')
  .normalize('NFC')
  .replace(/[^\p{L}\p{N}\s_-]+/gu, '')
  .trim()
  .replace(/\s+/g, '-')
  .slice(0, 48) || 'julhjalte';
}
