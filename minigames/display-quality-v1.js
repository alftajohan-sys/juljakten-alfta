/* Juljakten i Alfta — v3.84 Adaptive High-DPI Display Quality Helper.
 * Keeps modern phones & tablets sharp (up to 2.0× WebGL / 2.5× 2D) while
 * capping weaker devices safely without throttling all touch screens.
 */

export function classifyDevice() {
 if (typeof window === 'undefined') return 'high';
 const nav = typeof navigator !== 'undefined' ? navigator : {};
 const mem = Number(nav.deviceMemory || 0);
 const cores = Number(nav.hardwareConcurrency || 0);
 const saveData = Boolean(nav.connection && nav.connection.saveData);
 // Explicitly low-end hardware only (never treat pointer:coarse or small width alone as low-end).
 if (saveData || (mem > 0 && mem <= 2) || (cores > 0 && cores <= 2)) return 'low';
 if ((mem > 0 && mem <= 4) || (cores > 0 && cores <= 4)) return 'standard';
 return 'high';
}

export function getAdaptivePixelRatio({ kind = 'webgl', maxDpr = null } = {}) {
 const raw = Math.max(1, Number((typeof window !== 'undefined' && window.devicePixelRatio) || 1));
 const tier = classifyDevice();
 const cap = kind === '2d'
  ? (tier === 'low' ? 1.5 : tier === 'standard' ? 2.0 : 2.5)
  : (tier === 'low' ? 1.25 : tier === 'standard' ? 1.75 : 2.0);
 const effCap = maxDpr != null ? Math.min(cap, maxDpr) : cap;
 return Math.round(Math.min(raw, effCap) * 100) / 100;
}

export function getGroundTextureLimit(maxTextureSize = 4096) {
 const tier = classifyDevice();
 return Math.min(maxTextureSize, tier === 'low' ? 3072 : 4096);
}

export function getAnisotropy(renderer) {
 const maxA = Number(renderer?.capabilities?.getMaxAnisotropy?.() || 1);
 const tier = classifyDevice();
 return Math.min(tier === 'low' ? 2 : tier === 'standard' ? 4 : 8, maxA);
}

export function applyRendererQuality(renderer, { kind = 'webgl', maxDpr = null } = {}) {
 const dpr = getAdaptivePixelRatio({ kind, maxDpr });
 if (renderer?.setPixelRatio) renderer.setPixelRatio(dpr);
 if (typeof window !== 'undefined') {
  window.__julDisplayQuality = {
   tier: classifyDevice(),
   rawDpr: Number(window.devicePixelRatio || 1),
   appliedWebGLDpr: kind === 'webgl' ? dpr : (window.__julDisplayQuality?.appliedWebGLDpr ?? dpr),
   applied2DDpr: kind === '2d' ? dpr : (window.__julDisplayQuality?.applied2DDpr ?? getAdaptivePixelRatio({ kind: '2d' })),
  };
 }
 return dpr;
}

export function sizeCanvas2D(canvas, width, height, { maxDpr = null } = {}) {
 if (!canvas) return 1;
 const w = Math.max(1, Math.round(width));
 const h = Math.max(1, Math.round(height));
 const dpr = getAdaptivePixelRatio({ kind: '2d', maxDpr });
 const tw = Math.max(1, Math.round(w * dpr));
 const th = Math.max(1, Math.round(h * dpr));
 if (canvas.width !== tw) canvas.width = tw;
 if (canvas.height !== th) canvas.height = th;
 return dpr;
}
