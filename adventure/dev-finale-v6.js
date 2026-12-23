/* Juljakten i Alfta — v4.19 release lock: Developer-only test menu (?dev=1).
   Completely disabled on the public production origin (https://juljakten-alfta.pages.dev).
   Preserved on GitHub Pages review builds, localhost, and staging.
   Completely isolated in-memory storage; never touches real localStorage. */

export const PRODUCTION_ORIGIN = 'https://juljakten-alfta.pages.dev';

export function isProductionOrigin(origin = (typeof window !== 'undefined' ? window.location?.origin : '')) {
 return origin === PRODUCTION_ORIGIN;
}

export function isDevMode(search = '', origin = (typeof window !== 'undefined' ? window.location?.origin : '')) {
 if (isProductionOrigin(origin)) return false;
 try {
  return new URLSearchParams(search).get('dev') === '1';
 } catch {
  return false;
 }
}

export function createMemoryStorage() {
 const map = new Map();
 return {
  getItem: k => (map.has(k) ? map.get(k) : null),
  setItem: (k, v) => { map.set(k, String(v)); },
  removeItem: k => { map.delete(k); }
 };
}

export const DEV_FINALE_OPTIONS = [
 { id: 'trapped', label: '1. Dan fast i snön (snöskyffel redo)' },
 { id: 'walk', label: '2. Dan räddad & promenadfilm' },
 { id: 'waiting', label: '3. Dan vid vita huset (16/16 prylar)' },
 { id: 'build', label: '4. Takbygge-film' },
 { id: 'launch', label: '5. Färdig kanon & sista skottet' },
 { id: 'victory', label: '6. Segercinematic & segerskärm' },
 { id: 'credits', label: '7. Eftertexter (förhandsvisning)' },
 { id: 'diploma', label: '8. Diplom-förhandsvisning (TESTDIPLOM)' },
 { id: 'projektbanken', label: '9. Projektbanken (interiör)' },
 { id: 'dog', label: 'Testa hundguiden (16/16)' }
];

const css = `
#julDevFinale{position:fixed;left:12px;bottom:152px;z-index:10050;font:13px/1.35 system-ui,sans-serif;color:#fff4df;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
#julDevFinale button{appearance:none;cursor:pointer;font:700 12px/1.25 system-ui,sans-serif;color:#fff4df;background:#132b33eb;border:1px solid #f0cb7eaa;border-radius:9px;padding:7px 11px;text-align:left;touch-action:manipulation;box-shadow:0 4px 14px #0006}
#julDevFinale button:hover{background:#1f4450}
#julDevFinale .df-panel{display:flex;flex-direction:column;gap:5px;padding:9px;border-radius:12px;background:#0e222aeb;border:1px solid #f0cb7eaa;box-shadow:0 10px 28px #0008;max-width:265px}
#julDevFinale .df-panel[hidden]{display:none!important}
#julDevFinale .df-note{font-size:11px;color:#ffd98a;margin:0 0 3px;font-weight:650}
`;

export function mountDevFinaleMenu({ onAction = () => {} } = {}) {
 if (typeof document === 'undefined' || isProductionOrigin()) return null;
 let root = document.getElementById('julDevFinale');
 if (root) root.remove();
 root = document.createElement('div');
 root.id = 'julDevFinale';
 root.setAttribute('aria-label', 'Utvecklarmeny – Finaltest');
 const buttons = DEV_FINALE_OPTIONS.map(o =>
  `<button type="button" data-dev-action="${o.id}">${o.label}</button>`
 ).join('');
 root.innerHTML = `<style>${css}</style>
  <div class="df-panel" hidden>
   <p class="df-note">DEV-läge · Sparar inte i normal sparfil</p>
   ${buttons}
  </div>
  <button type="button" class="df-toggle" aria-expanded="false">🛠 Finale-test</button>`;
 document.body.append(root);
 const panel = root.querySelector('.df-panel');
 const toggle = root.querySelector('.df-toggle');
 const onToggle = () => {
  const open = panel.hidden;
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
 };
 toggle.addEventListener('click', onToggle);
 root.querySelectorAll('[data-dev-action]').forEach(btn => {
  btn.addEventListener('click', () => {
   panel.hidden = true;
   toggle.setAttribute('aria-expanded', 'false');
   onAction(btn.dataset.devAction);
  });
 });
 return { root, panel, toggle, dispose: () => root.remove() };
}
