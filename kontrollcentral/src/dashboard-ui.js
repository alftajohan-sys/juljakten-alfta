/* Juljaktens Kontrollcentral — Responsive Swedish Admin Dashboard Template.
   Matches Juljakten i Alfta's forest-green, antique-gold and warm Christmas palette.
   Used both by the Cloudflare Worker (live D1 mode) and by the isolated synthetic preview build. */

import { EVENT_DAYS, MINIGAME_CATALOG, computePrizePlan, formatStockholmTimestamp } from './constants.js';

export function createSyntheticPreviewData(now = Date.now()) {
  const daily = [
    { dayKey: EVENT_DAYS[0].key, label: EVENT_DAYS[0].label, shortLabel: EVENT_DAYS[0].shortLabel, newProfiles: 486, activeProfiles: 486, gameStarts: 612, completedGames: 318, diplomasReported: 412 },
    { dayKey: EVENT_DAYS[1].key, label: EVENT_DAYS[1].label, shortLabel: EVENT_DAYS[1].shortLabel, newProfiles: 238, activeProfiles: 342, gameStarts: 310, completedGames: 164, diplomasReported: 215 },
    { dayKey: EVENT_DAYS[2].key, label: EVENT_DAYS[2].label, shortLabel: EVENT_DAYS[2].shortLabel, newProfiles: 142, activeProfiles: 229, gameStarts: 184, completedGames: 98,  diplomasReported: 129 },
    { dayKey: EVENT_DAYS[3].key, label: EVENT_DAYS[3].label, shortLabel: EVENT_DAYS[3].shortLabel, newProfiles: 79,  activeProfiles: 131, gameStarts: 102, completedGames: 54,  diplomasReported: 68 },
    { dayKey: EVENT_DAYS[4].key, label: EVENT_DAYS[4].label, shortLabel: EVENT_DAYS[4].shortLabel, newProfiles: 41,  activeProfiles: 74,  gameStarts: 55,  completedGames: 29,  diplomasReported: 37 },
  ];
  const uniqueProfiles = daily.reduce((s, d) => s + d.newProfiles, 0);
  const totalStarts = daily.reduce((s, d) => s + d.gameStarts, 0);
  const completedGames = daily.reduce((s, d) => s + d.completedGames, 0);
  const reportedDiplomas = daily.reduce((s, d) => s + d.diplomasReported, 0);

  const mgCounts = {
    ica: 884, ekmans: 842, apotek: 796, rek: 771,
    school: 825, grill: 788, pizza: 754, napoli: 762,
    lin: 792, flora: 814, hem: 749, ok: 731,
    wash: 805, permia: 744, sport: 778, gnutt: 819,
  };
  const minigames = MINIGAME_CATALOG.map((m) => ({
    id: m.id,
    name: m.name,
    completions: mgCounts[m.id] || 0,
  }));

  const pledges = [
    { id: 'syn-1', companyName: 'ICA Alftahallen (Exempel)', giftType: 'Julgodispåse', confirmedQty: 300, notes: 'Exempelpost — hämtas i butiken 27–30 dec', createdAt: now, updatedAt: now },
    { id: 'syn-2', companyName: 'Linbageriet (Exempel)', giftType: 'Lussekatt & varm choklad-kupong', confirmedQty: 250, notes: 'Exempelpost — gäller barn med diplom', createdAt: now, updatedAt: now },
    { id: 'syn-3', companyName: 'Ekmans Hem & Färg (Exempel)', giftType: 'Liten julöverraskning', confirmedQty: 200, notes: 'Exempelpost — bekräftad via telefon', createdAt: now, updatedAt: now },
    { id: 'syn-4', companyName: 'OKQ8 Alfta (Exempel)', giftType: 'Reflex & julfika', confirmedQty: 150, notes: 'Exempelpost — kan ev. utökas vid behov', createdAt: now, updatedAt: now },
  ];
  const totalConfirmedGifts = pledges.reduce((s, p) => s + p.confirmedQty, 0);
  const prizePlan = computePrizePlan(reportedDiplomas, totalConfirmedGifts, 15);

  return {
    mode: 'synthetic',
    timezone: 'Europe/Stockholm',
    reportingPeriod: { start: '2026-12-24', end: '2026-12-28', currentDayKey: '2026-12-24', active: true },
    updatedAtIso: new Date(now).toISOString(),
    updatedAtLabel: formatStockholmTimestamp(now),
    kpis: {
      activeSessions15m: 47,
      uniqueProfiles,
      totalStarts,
      completedGames,
      reportedDiplomas,
      completionRatePct: Math.round((completedGames / uniqueProfiles) * 1000) / 10,
    },
    daily,
    minigames,
    prizes: {
      ...prizePlan,
      pledges,
    },
  };
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function renderDashboardHtml({ previewMode = false, adminEmail = '' } = {}) {
  const bootstrapJson = previewMode
    ? JSON.stringify(createSyntheticPreviewData()).replace(/</g, '\\u003c')
    : 'null';
  const adminBadge = previewMode
    ? 'Syntetisk förhandsvisning'
    : `Inloggad: ${escapeHtml(adminEmail || 'Arrangör')}`;

  return `<!doctype html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0d201c">
<title>${previewMode ? '[EXEMPELDATA] ' : ''}Juljaktens Kontrollcentral — Juljakten i Alfta</title>
<style>
:root{
  --bg-deep:#081411;
  --bg-forest:#0e231e;
  --bg-card:#132e27;
  --bg-card-2:#17362e;
  --bg-input:#091714;
  --gold:#e6c271;
  --gold-bright:#f7dfa0;
  --gold-soft:rgba(230,194,113,.30);
  --gold-faint:rgba(230,194,113,.14);
  --crimson:#b8313a;
  --crimson-hi:#cf3d47;
  --emerald:#4ec78c;
  --amber:#f2b650;
  --ink:#fff9ec;
  --ink-muted:#c4d4cf;
  --ink-dim:#8fa8a1;
  --radius:16px;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:radial-gradient(ellipse at 20% 0%,#16352d 0%,var(--bg-deep) 65%);color:var(--ink);font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;min-height:100vh;overflow-x:hidden;max-width:100%}
button,input,select,textarea{font:inherit}
.kc-synthetic-banner{
  background:linear-gradient(90deg,#7a4508,#b5680c,#7a4508);
  border-bottom:2px solid #ffd57a;
  color:#fff8e6;
  padding:11px 18px;
  text-align:center;
  font-weight:700;
  font-size:13.5px;
  letter-spacing:.2px;
  position:sticky;top:0;z-index:50;
  box-shadow:0 6px 20px rgba(0,0,0,.45);
}
.kc-synthetic-banner span{display:inline-block;padding:2px 9px;border-radius:999px;background:#3a1d00;border:1px solid #ffd57a;margin-right:8px;font-size:11.5px;letter-spacing:.7px;text-transform:uppercase}
.kc-wrap{max-width:1280px;margin:0 auto;padding:20px clamp(14px,3vw,28px) 48px}
.kc-header{
  display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;
  padding:22px 24px;border-radius:var(--radius);
  background:linear-gradient(135deg,#183a31 0%,#102721 60%,#0c1d18 100%);
  border:1px solid var(--gold-soft);
  box-shadow:0 18px 50px rgba(0,0,0,.42),inset 0 1px 0 rgba(247,223,160,.16);
  margin-bottom:20px;
}
.kc-brand-eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--gold);font-size:12px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;margin-bottom:4px}
.kc-brand-eyebrow::before{content:'✦';font-size:13px}
.kc-header h1{margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:clamp(26px,3.6vw,38px);letter-spacing:.4px;color:#fff7e2;line-height:1.1}
.kc-sub{margin:6px 0 0;color:var(--ink-muted);font-size:13.5px}
.kc-meta-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;font-size:12.5px;color:var(--ink-dim)}
.kc-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(230,194,113,.25);color:var(--ink-muted)}
.kc-pill strong{color:var(--gold-bright)}
.kc-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.kc-btn{
  appearance:none;cursor:pointer;min-height:40px;padding:8px 15px;border-radius:10px;
  border:1px solid rgba(230,194,113,.45);background:rgba(25,58,49,.92);color:var(--ink);
  font-weight:650;font-size:13.5px;transition:background .15s,border-color .15s,transform .12s;
  display:inline-flex;align-items:center;gap:7px;white-space:nowrap;
}
.kc-btn[hidden]{display:none!important}
.kc-btn:hover{background:#214e42;border-color:var(--gold-bright)}
.kc-btn:active{transform:translateY(1px)}
.kc-btn-primary{background:linear-gradient(180deg,var(--crimson-hi),#8d2028);border-color:var(--gold);color:#fff9ec;box-shadow:0 4px 14px rgba(0,0,0,.32)}
.kc-btn-primary:hover{background:linear-gradient(180deg,#dc4751,#9c262f)}
.kc-btn-gold{background:linear-gradient(180deg,#e9c675,#c59743);border-color:#fff0be;color:#142822}
.kc-btn-gold:hover{background:linear-gradient(180deg,#f3d489,#d4a54f)}
.kc-btn-ghost{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.18);color:var(--ink-muted)}
.kc-btn-danger{background:rgba(184,49,58,.18);border-color:rgba(235,105,115,.45);color:#ffd0d4}
.kc-btn-danger:hover{background:rgba(184,49,58,.36)}
.kc-btn-sm{min-height:32px;padding:4px 10px;font-size:12.5px;border-radius:8px}
.kc-select{
  min-height:40px;padding:7px 11px;border-radius:10px;
  border:1px solid rgba(230,194,113,.38);background:var(--bg-input);color:var(--ink);font-size:13px;
}

.kc-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:20px}
@media(max-width:1120px){.kc-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:640px){.kc-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kc-kpi{
  min-width:0;
  background:linear-gradient(180deg,var(--bg-card-2),var(--bg-card));
  border:1px solid var(--gold-soft);border-radius:14px;padding:15px 16px;
  display:flex;flex-direction:column;gap:4px;
  box-shadow:0 10px 26px rgba(0,0,0,.28);
}
.kc-kpi-live{border-color:rgba(78,199,140,.55);background:linear-gradient(180deg,#183f34,#122d26)}
.kc-kpi-label{font-size:12px;font-weight:700;letter-spacing:.03em;color:var(--gold);text-transform:uppercase;display:flex;align-items:center;gap:6px}
.kc-dot{width:8px;height:8px;border-radius:50%;background:var(--emerald);box-shadow:0 0 10px var(--emerald);display:inline-block}
.kc-kpi-val{font-family:Georgia,'Times New Roman',serif;font-size:clamp(26px,3vw,34px);color:#fff8e8;font-variant-numeric:tabular-nums;line-height:1.15;margin-top:2px}
.kc-kpi-note{font-size:11.8px;color:var(--ink-dim);line-height:1.35;margin-top:auto}

.kc-grid-2{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;margin-bottom:20px}
@media(max-width:960px){.kc-grid-2{grid-template-columns:1fr}}
.kc-panel{
  background:linear-gradient(180deg,var(--bg-card),#0f241f);
  border:1px solid var(--gold-soft);border-radius:var(--radius);
  padding:20px 22px;box-shadow:0 14px 36px rgba(0,0,0,.32);
}
.kc-panel-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--gold-faint)}
.kc-panel h2{margin:0;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:21px;color:#fff5dc}
.kc-panel-sub{font-size:12.5px;color:var(--ink-dim)}

.kc-chart{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;align-items:end;height:155px;padding:12px 6px 4px;margin-bottom:14px;background:rgba(6,16,13,.45);border-radius:12px;border:1px solid rgba(230,194,113,.12)}
.kc-bar-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:5px}
.kc-bar-pair{display:flex;align-items:flex-end;gap:3px;height:102px;width:100%;justify-content:center}
.kc-bar{width:13px;min-height:3px;border-radius:4px 4px 2px 2px;transition:height .35s ease}
.kc-bar-new{background:linear-gradient(180deg,#5eb898,#2c765c)}
.kc-bar-act{background:linear-gradient(180deg,#68a8d8,#34678f)}
.kc-bar-dip{background:linear-gradient(180deg,var(--gold-bright),#c08f38)}
.kc-bar-num{font-size:11px;font-variant-numeric:tabular-nums;color:var(--ink-muted)}
.kc-bar-day{font-size:11.5px;font-weight:700;color:var(--gold);text-align:center}
.kc-legend{display:flex;gap:14px;font-size:12px;color:var(--ink-muted);margin-bottom:12px}
.kc-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:middle}

.kc-table-wrap{overflow-x:auto}
table.kc-table{width:100%;border-collapse:collapse;font-size:13.5px;font-variant-numeric:tabular-nums}
table.kc-table th,table.kc-table td{padding:9px 10px;text-align:left;border-bottom:1px solid rgba(230,194,113,.12)}
table.kc-table th{color:var(--gold);font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
table.kc-table td.num,table.kc-table th.num{text-align:right}
table.kc-table tbody tr:hover{background:rgba(255,255,255,.03)}

.kc-mg-list{display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto;padding-right:4px}
.kc-mg-row{display:grid;grid-template-columns:minmax(130px,1.2fr) minmax(80px,1.5fr) 54px;align-items:center;gap:10px;font-size:13px}
.kc-mg-name{color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kc-mg-track{height:10px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid rgba(230,194,113,.14)}
.kc-mg-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#c59743,var(--gold-bright));transition:width .35s ease}
.kc-mg-val{text-align:right;font-variant-numeric:tabular-nums;font-weight:700;color:var(--gold-bright)}

.kc-disclaimer{
  padding:12px 15px;border-radius:12px;margin-bottom:16px;
  background:rgba(242,182,80,.10);border:1px solid rgba(242,182,80,.42);
  color:#ffe9be;font-size:13px;line-height:1.45;
}
.kc-disclaimer strong{color:#ffd984}
.kc-prize-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
@media(max-width:860px){.kc-prize-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kc-prize-stat{min-width:0;background:rgba(7,19,16,.65);border:1px solid var(--gold-faint);border-radius:12px;padding:13px 15px}
.kc-prize-stat .lbl{font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-dim);font-weight:700}
.kc-prize-stat .val{font-family:Georgia,serif;font-size:28px;color:#fff7e2;margin-top:3px;font-variant-numeric:tabular-nums}
.kc-prize-stat .sub{font-size:11.8px;color:var(--ink-dim);margin-top:2px}
.kc-prize-stat.is-need{border-color:rgba(242,182,80,.55)}
.kc-prize-stat.is-ok{border-color:rgba(78,199,140,.55)}
.kc-reserve-box{display:flex;align-items:center;gap:8px;margin-top:6px}
.kc-reserve-box input{width:76px;min-height:36px;padding:5px 8px;border-radius:8px;border:1px solid rgba(230,194,113,.4);background:var(--bg-input);color:var(--ink);font-weight:700;text-align:right}
.kc-cov-bar{height:10px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid rgba(230,194,113,.2);margin-bottom:18px}
.kc-cov-fill{height:100%;background:linear-gradient(90deg,#3ea977,#7ce2ad);transition:width .35s ease}
.kc-cov-fill.is-short{background:linear-gradient(90deg,#c8822b,#f4c265)}

.kc-form{display:grid;grid-template-columns:1.2fr 1.2fr .65fr 1.4fr auto;gap:9px;align-items:end;padding:14px;border-radius:12px;background:rgba(7,19,16,.55);border:1px solid var(--gold-faint);margin-bottom:14px}
@media(max-width:920px){.kc-form{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.kc-form{grid-template-columns:1fr}}
.kc-field{display:flex;flex-direction:column;gap:4px}
.kc-field label{font-size:11.5px;font-weight:700;color:var(--gold);letter-spacing:.03em;text-transform:uppercase}
.kc-field input{min-height:40px;padding:8px 11px;border-radius:9px;border:1px solid rgba(230,194,113,.35);background:var(--bg-input);color:var(--ink)}
.kc-field input:focus{outline:2px solid var(--gold);outline-offset:1px}
.kc-toast{margin-top:8px;font-size:13px;min-height:20px;color:#a8ecc8}
.kc-toast.is-err{color:#ffb4ba}
.kc-footer{margin-top:26px;padding-top:16px;border-top:1px solid var(--gold-faint);display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;font-size:12px;color:var(--ink-dim)}
</style>
</head>
<body>
${previewMode ? `<div class="kc-synthetic-banner" role="status"><span>Syntetisk förhandsvisning</span>Visar påhittad exempeldata för granskning. Ingen riktig spelstatistik blandas in och produktionsspårning är avstängd.</div>` : ''}
<div class="kc-wrap">
  <header class="kc-header">
    <div>
      <div class="kc-brand-eyebrow">Juljakten i Alfta · Arrangörspanel</div>
      <h1>Juljaktens Kontrollcentral</h1>
      <p class="kc-sub">Anonym översikt över julevenemanget 24–28 december 2026 samt prisplanering för medverkande företag.</p>
      <div class="kc-meta-row">
        <span class="kc-pill">${adminBadge}</span>
        <span class="kc-pill">Rapportperiod: <strong>24–28 dec 2026 (Europe/Stockholm)</strong></span>
        <span class="kc-pill" id="kcWindowPill">Status: <strong>—</strong></span>
        <span class="kc-pill">Senast uppdaterad: <strong id="kcUpdated">—</strong></span>
      </div>
    </div>
    <div class="kc-controls">
      <select id="kcAutoRefresh" class="kc-select" aria-label="Automatisk uppdatering">
        <option value="0">Auto-uppdatering: Av</option>
        <option value="120000">Varannan minut</option>
        <option value="300000">Var 5:e minut</option>
        <option value="600000" selected>Var 10:e minut (rek.)</option>
        <option value="900000">Var 15:e minut</option>
      </select>
      <button type="button" class="kc-btn" id="kcRefreshBtn">↻ Uppdatera nu</button>
      <button type="button" class="kc-btn kc-btn-gold" id="kcExportBtn">⬇ Exportera CSV</button>
    </div>
  </header>

  <section class="kc-kpis" aria-label="Nyckeltal">
    <article class="kc-kpi kc-kpi-live">
      <div class="kc-kpi-label"><i class="kc-dot"></i>Aktiva (15 min)</div>
      <div class="kc-kpi-val" id="kpiActive">—</div>
      <div class="kc-kpi-note">Uppskattat aktiva sessioner med synlig flik senaste 15 minuterna.</div>
    </article>
    <article class="kc-kpi">
      <div class="kc-kpi-label">Webbläsarprofiler</div>
      <div class="kc-kpi-val" id="kpiProfiles">—</div>
      <div class="kc-kpi-note">Unika deltagande webbläsarprofiler (ej samma som enskilda personer).</div>
    </article>
    <article class="kc-kpi">
      <div class="kc-kpi-label">Spelstarter</div>
      <div class="kc-kpi-val" id="kpiStarts">—</div>
      <div class="kc-kpi-note">Totalt antal registrerade spelstarter (omladdningar räknas ej).</div>
    </article>
    <article class="kc-kpi">
      <div class="kc-kpi-label">Slutförda spel</div>
      <div class="kc-kpi-val" id="kpiCompleted">—</div>
      <div class="kc-kpi-note">Profiler som slutfört alla 16 uppdrag och julskinkefinalen.</div>
    </article>
    <article class="kc-kpi">
      <div class="kc-kpi-label">Slutförandegrad</div>
      <div class="kc-kpi-val" id="kpiRate">—</div>
      <div class="kc-kpi-note">Andel deltagande webbläsarprofiler som spelat klart hela äventyret.</div>
    </article>
    <article class="kc-kpi">
      <div class="kc-kpi-label">Rapporterade diplom</div>
      <div class="kc-kpi-val" id="kpiDiplomas">—</div>
      <div class="kc-kpi-note">Enskilda sparade diplom inkl. syskon (omtryck &amp; stavningsändring räknas ej).</div>
    </article>
  </section>

  <div class="kc-grid-2">
    <section class="kc-panel" aria-labelledby="dailyHeading">
      <div class="kc-panel-head">
        <h2 id="dailyHeading">Daglig statistik · 24–28 december</h2>
        <span class="kc-panel-sub">Europe/Stockholm (CET)</span>
      </div>
      <div class="kc-legend">
        <span><i style="background:#4aa482"></i>Nya webbläsarprofiler</span>
        <span><i style="background:#5393c4"></i>Aktiva unika profiler (inkl. återkommande)</span>
        <span><i style="background:#e6c271"></i>Rapporterade diplom</span>
      </div>
      <div class="kc-chart" id="kcDailyChart" aria-hidden="true"></div>
      <div class="kc-table-wrap">
        <table class="kc-table">
          <thead>
            <tr>
              <th>Datum</th>
              <th class="num" title="Webbläsarprofiler som deltog för allra första gången denna dag">Nya profiler</th>
              <th class="num" title="Unika webbläsarprofiler med aktivitet denna dag (nya + återkommande)">Aktiva profiler</th>
              <th class="num">Starter</th>
              <th class="num">Slutförda</th>
              <th class="num">Diplom</th>
            </tr>
          </thead>
          <tbody id="kcDailyBody"></tbody>
        </table>
      </div>
    </section>

    <section class="kc-panel" aria-labelledby="mgHeading">
      <div class="kc-panel-head">
        <h2 id="mgHeading">Slutförda minispel (16 uppdrag)</h2>
        <span class="kc-panel-sub">Max 1 registrering per profil &amp; uppdrag</span>
      </div>
      <div class="kc-mg-list" id="kcMgList"></div>
    </section>
  </div>

  <section class="kc-panel" aria-labelledby="prizeHeading">
    <div class="kc-panel-head">
      <h2 id="prizeHeading">Prisplanering &amp; medverkande företag</h2>
      <span class="kc-panel-sub">Manuell uppföljning av bekräftade gåvor mot rapporterade diplom</span>
    </div>
    <div class="kc-disclaimer" role="note">
      <strong>Planeringsuppskattning — inte garanterad prisrätt:</strong> Det beräknade gåvobehovet bygger på frivillig anonym statistik (inklusive syskondiplom) plus vald reservmarginal. Siffran är endast ett planeringsstöd för arrangören och utgör ingen garanti eller verifiering av prisutlämning.
    </div>

    <div class="kc-prize-kpis">
      <div class="kc-prize-stat">
        <div class="lbl">Bekräftade gåvor</div>
        <div class="val" id="pzConfirmed">—</div>
        <div class="sub">Summa från företagen nedan</div>
      </div>
      <div class="kc-prize-stat">
        <div class="lbl">Rapporterade diplom</div>
        <div class="val" id="pzDiplomas">—</div>
        <div class="sub">Enskilda diplom inkl. syskon</div>
      </div>
      <div class="kc-prize-stat">
        <div class="lbl">Reservmarginal (%)</div>
        <div class="kc-reserve-box">
          <input type="number" id="pzReserveInput" min="0" max="100" step="1" value="15" aria-label="Reservmarginal i procent">
          <button type="button" class="kc-btn kc-btn-sm" id="pzSaveReserve">Spara %</button>
        </div>
        <div class="sub">Planerat behov inkl. reserv: <strong id="pzEstimated">—</strong></div>
      </div>
      <div class="kc-prize-stat" id="pzNeedCard">
        <div class="lbl">Återstående behov (uppskattning)</div>
        <div class="val" id="pzRemaining">—</div>
        <div class="sub" id="pzCovText">—</div>
      </div>
    </div>

    <div class="kc-cov-bar" aria-hidden="true"><div class="kc-cov-fill" id="pzCovFill" style="width:0%"></div></div>

    <form class="kc-form" id="kcPrizeForm">
      <input type="hidden" id="pzEditId" value="">
      <div class="kc-field">
        <label for="pzCompany">Företag</label>
        <input type="text" id="pzCompany" required maxlength="120" placeholder="t.ex. ICA Alftahallen">
      </div>
      <div class="kc-field">
        <label for="pzGift">Typ av gåva</label>
        <input type="text" id="pzGift" required maxlength="160" placeholder="t.ex. Julgodispåse">
      </div>
      <div class="kc-field">
        <label for="pzQty">Bekräftat antal</label>
        <input type="number" id="pzQty" required min="0" max="100000" step="1" value="50">
      </div>
      <div class="kc-field">
        <label for="pzNotes">Anteckningar</label>
        <input type="text" id="pzNotes" maxlength="400" placeholder="Kontakt, hämtning, villkor…">
      </div>
      <div style="display:flex;gap:6px">
        <button type="submit" class="kc-btn kc-btn-primary" id="pzSubmitBtn">+ Lägg till</button>
        <button type="button" class="kc-btn kc-btn-ghost" id="pzCancelBtn" hidden>Avbryt</button>
      </div>
    </form>
    <div class="kc-toast" id="kcToast" role="status" aria-live="polite"></div>

    <div class="kc-table-wrap">
      <table class="kc-table">
        <thead>
          <tr>
            <th>Företag</th>
            <th>Typ av gåva</th>
            <th class="num">Bekräftat antal</th>
            <th>Anteckningar</th>
            <th class="num">Åtgärd</th>
          </tr>
        </thead>
        <tbody id="kcPrizeBody"></tbody>
      </table>
    </div>
  </section>

  <footer class="kc-footer">
    <span>Juljaktens Kontrollcentral · Integritetsskyddad evenemangsstatistik (inga namn, inga diplomreferenser, ingen IP-lagring).</span>
    <span>Utvecklarsessioner, företagsförhandsvisningar, staging och automatiserad QA exkluderas alltid.</span>
  </footer>
</div>

<script>
(() => {
  const PREVIEW_MODE = ${previewMode ? 'true' : 'false'};
  let state = ${bootstrapJson};
  let refreshTimer = null;
  let lastLoadedAt = 0;

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Number(n || 0).toLocaleString('sv-SE');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  function toast(msg, isErr = false) {
    const el = $('kcToast');
    el.textContent = msg;
    el.className = 'kc-toast' + (isErr ? ' is-err' : '');
  }

  function recalcSyntheticPrizes() {
    if (!state) return;
    const confirmed = state.prizes.pledges.reduce((s, p) => s + Number(p.confirmedQty || 0), 0);
    const dipl = Number(state.kpis.reportedDiplomas || 0);
    const pct = Math.max(0, Math.min(100, Number(state.prizes.reservePct || 0)));
    const estimated = dipl > 0 ? Math.ceil(dipl * (1 + pct / 100)) : 0;
    const rem = Math.max(0, estimated - confirmed);
    const surplus = Math.max(0, confirmed - estimated);
    state.prizes.totalConfirmedGifts = confirmed;
    state.prizes.reportedDiplomas = dipl;
    state.prizes.estimatedRequired = estimated;
    state.prizes.remainingNeeded = rem;
    state.prizes.surplus = surplus;
    state.prizes.coveragePct = estimated > 0 ? Math.round((confirmed / estimated) * 100) : (confirmed > 0 ? 100 : 0);
  }

  function render(data) {
    state = data;
    $('kcUpdated').textContent = data.updatedAtLabel || '—';
    const wp = $('kcWindowPill');
    if (wp) {
      const active = data.reportingPeriod?.active;
      wp.innerHTML = PREVIEW_MODE
        ? 'Periodstatus: <strong>Simulerad julafton (exempel)</strong>'
        : (active ? 'Periodstatus: <strong>Pågående (24–28 dec)</strong>' : 'Periodstatus: <strong>Utanför 24–28 dec (endast perioddata visas)</strong>');
    }
    $('kpiActive').textContent = fmt(data.kpis.activeSessions15m);
    $('kpiProfiles').textContent = fmt(data.kpis.uniqueProfiles);
    $('kpiStarts').textContent = fmt(data.kpis.totalStarts);
    $('kpiCompleted').textContent = fmt(data.kpis.completedGames);
    $('kpiRate').textContent = Number(data.kpis.completionRatePct || 0).toLocaleString('sv-SE', { maximumFractionDigits: 1 }) + ' %';
    $('kpiDiplomas').textContent = fmt(data.kpis.reportedDiplomas);

    // Daily chart & table (distinguishes Daily NEW vs Daily ACTIVE unique browser profiles)
    const maxDaily = Math.max(1, ...data.daily.map((d) => Math.max(d.newProfiles, d.activeProfiles, d.diplomasReported)));
    $('kcDailyChart').innerHTML = data.daily.map((d) => {
      const hNew = Math.max(3, Math.round((d.newProfiles / maxDaily) * 96));
      const hAct = Math.max(3, Math.round((d.activeProfiles / maxDaily) * 96));
      const hDip = Math.max(3, Math.round((d.diplomasReported / maxDaily) * 96));
      return '<div class="kc-bar-col">'
        + '<div class="kc-bar-num" title="Nya / Aktiva / Diplom">' + fmt(d.newProfiles) + ' / ' + fmt(d.activeProfiles) + '</div>'
        + '<div class="kc-bar-pair">'
        + '<div class="kc-bar kc-bar-new" style="height:' + hNew + 'px" title="Nya webbläsarprofiler: ' + d.newProfiles + '"></div>'
        + '<div class="kc-bar kc-bar-act" style="height:' + hAct + 'px" title="Aktiva unika profiler: ' + d.activeProfiles + '"></div>'
        + '<div class="kc-bar kc-bar-dip" style="height:' + hDip + 'px" title="Rapporterade diplom: ' + d.diplomasReported + '"></div>'
        + '</div>'
        + '<div class="kc-bar-day">' + esc(d.shortLabel) + '</div>'
        + '</div>';
    }).join('');

    $('kcDailyBody').innerHTML = data.daily.map((d) =>
      '<tr><td>' + esc(d.label) + '</td>'
      + '<td class="num">' + fmt(d.newProfiles) + '</td>'
      + '<td class="num">' + fmt(d.activeProfiles) + '</td>'
      + '<td class="num">' + fmt(d.gameStarts) + '</td>'
      + '<td class="num">' + fmt(d.completedGames) + '</td>'
      + '<td class="num"><strong>' + fmt(d.diplomasReported) + '</strong></td></tr>'
    ).join('');

    // Mini-games
    const maxMg = Math.max(1, data.kpis.uniqueProfiles, ...data.minigames.map((m) => m.completions));
    $('kcMgList').innerHTML = data.minigames.map((m) => {
      const pct = Math.min(100, Math.round((m.completions / maxMg) * 100));
      return '<div class="kc-mg-row">'
        + '<span class="kc-mg-name" title="' + esc(m.name) + '">' + esc(m.name) + '</span>'
        + '<div class="kc-mg-track"><div class="kc-mg-fill" style="width:' + pct + '%"></div></div>'
        + '<span class="kc-mg-val">' + fmt(m.completions) + '</span>'
        + '</div>';
    }).join('');

    // Prizes
    const pz = data.prizes;
    $('pzConfirmed').textContent = fmt(pz.totalConfirmedGifts);
    $('pzDiplomas').textContent = fmt(pz.reportedDiplomas);
    $('pzReserveInput').value = pz.reservePct;
    $('pzEstimated').textContent = fmt(pz.estimatedRequired) + ' st';
    $('pzRemaining').textContent = pz.remainingNeeded > 0 ? fmt(pz.remainingNeeded) + ' st' : '0 st';
    const needCard = $('pzNeedCard');
    needCard.className = 'kc-prize-stat ' + (pz.remainingNeeded > 0 ? 'is-need' : 'is-ok');
    $('pzCovText').textContent = pz.remainingNeeded > 0
      ? 'Täckningsgrad: ' + pz.coveragePct + ' % av planeringsuppskattningen'
      : 'Täcker planeringsuppskattningen (+' + fmt(pz.surplus) + ' i marginal)';
    const covFill = $('pzCovFill');
    covFill.style.width = Math.min(100, pz.coveragePct) + '%';
    covFill.className = 'kc-cov-fill' + (pz.remainingNeeded > 0 ? ' is-short' : '');

    if (!pz.pledges.length) {
      $('kcPrizeBody').innerHTML = '<tr><td colspan="5" style="color:var(--ink-dim);text-align:center;padding:18px">Inga medverkande företag inlagda ännu. Lägg till första gåvoposten ovan.</td></tr>';
    } else {
      $('kcPrizeBody').innerHTML = pz.pledges.map((p) =>
        '<tr>'
        + '<td><strong>' + esc(p.companyName) + '</strong></td>'
        + '<td>' + esc(p.giftType) + '</td>'
        + '<td class="num"><strong>' + fmt(p.confirmedQty) + '</strong></td>'
        + '<td style="color:var(--ink-muted)">' + esc(p.notes || '—') + '</td>'
        + '<td class="num" style="white-space:nowrap">'
        + '<button type="button" class="kc-btn kc-btn-ghost kc-btn-sm" data-edit="' + esc(p.id) + '">Ändra</button> '
        + '<button type="button" class="kc-btn kc-btn-danger kc-btn-sm" data-del="' + esc(p.id) + '">Ta bort</button>'
        + '</td></tr>'
      ).join('');
    }
  }

  async function loadSummary(forceFresh = false) {
    if (PREVIEW_MODE) {
      const nowStr = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Europe/Stockholm', year:'numeric', month:'2-digit', day:'2-digit',
        hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false
      }).format(new Date()) + ' (CET)';
      state.updatedAtLabel = nowStr;
      recalcSyntheticPrizes();
      render(state);
      lastLoadedAt = Date.now();
      return;
    }
    try {
      const res = await fetch('/api/admin/summary' + (forceFresh ? '?fresh=1' : ''), { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      render(data);
      lastLoadedAt = Date.now();
    } catch (err) {
      toast('Kunde inte hämta statistik: ' + err.message, true);
    }
  }

  function resetForm() {
    $('pzEditId').value = '';
    $('pzCompany').value = '';
    $('pzGift').value = '';
    $('pzQty').value = '50';
    $('pzNotes').value = '';
    $('pzSubmitBtn').textContent = '+ Lägg till';
    $('pzCancelBtn').hidden = true;
  }

  $('kcPrizeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = $('pzEditId').value.trim();
    const payload = {
      companyName: $('pzCompany').value.trim(),
      giftType: $('pzGift').value.trim(),
      confirmedQty: parseInt($('pzQty').value, 10),
      notes: $('pzNotes').value.trim(),
    };
    if (!payload.companyName || !payload.giftType || !Number.isInteger(payload.confirmedQty) || payload.confirmedQty < 0) {
      toast('Kontrollera företagsnamn, gåvotyp och antal (heltal >= 0).', true);
      return;
    }
    if (PREVIEW_MODE) {
      if (editId) {
        const idx = state.prizes.pledges.findIndex((p) => p.id === editId);
        if (idx >= 0) state.prizes.pledges[idx] = { ...state.prizes.pledges[idx], ...payload };
        toast('Uppdaterade exempelpost i förhandsvisningen (sparas ej på servern).');
      } else {
        state.prizes.pledges.push({ id: 'syn-' + Date.now(), ...payload });
        toast('Lade till exempelpost i förhandsvisningen (sparas ej på servern).');
      }
      recalcSyntheticPrizes();
      render(state);
      resetForm();
      return;
    }
    try {
      const url = editId ? '/api/admin/prizes/' + encodeURIComponent(editId) : '/api/admin/prizes';
      const res = await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Kunde inte spara.');
      render(json.summary);
      resetForm();
      toast(editId ? 'Företagsposten uppdaterades.' : 'Nytt medverkande företag sparat.');
    } catch (err) {
      toast(err.message, true);
    }
  });

  $('pzCancelBtn').addEventListener('click', resetForm);

  $('kcPrizeBody').addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      const id = editBtn.dataset.edit;
      const item = state?.prizes?.pledges?.find((p) => p.id === id);
      if (!item) return;
      $('pzEditId').value = item.id;
      $('pzCompany').value = item.companyName;
      $('pzGift').value = item.giftType;
      $('pzQty').value = item.confirmedQty;
      $('pzNotes').value = item.notes || '';
      $('pzSubmitBtn').textContent = 'Spara ändring';
      $('pzCancelBtn').hidden = false;
      $('pzCompany').focus();
      return;
    }
    const delBtn = e.target.closest('[data-del]');
    if (delBtn) {
      const id = delBtn.dataset.del;
      if (PREVIEW_MODE) {
        state.prizes.pledges = state.prizes.pledges.filter((p) => p.id !== id);
        recalcSyntheticPrizes();
        render(state);
        toast('Tog bort exempelpost i förhandsvisningen.');
        return;
      }
      try {
        const res = await fetch('/api/admin/prizes/' + encodeURIComponent(id), { method: 'DELETE', credentials: 'same-origin' });
        const json = await res.json();
        if (!res.ok || !json.ok) throw new Error(json.error || 'Kunde inte ta bort.');
        render(json.summary);
        toast('Posten togs bort.');
      } catch (err) {
        toast(err.message, true);
      }
    }
  });

  $('pzSaveReserve').addEventListener('click', async () => {
    const pct = Number($('pzReserveInput').value);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      toast('Ange en reservmarginal mellan 0 och 100 %.', true);
      return;
    }
    if (PREVIEW_MODE) {
      state.prizes.reservePct = pct;
      recalcSyntheticPrizes();
      render(state);
      toast('Uppdaterade reservmarginal till ' + pct + ' % i förhandsvisningen.');
      return;
    }
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservePct: pct }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Kunde inte spara.');
      render(json.summary);
      toast('Reservmarginal sparad (' + pct + ' %).');
    } catch (err) {
      toast(err.message, true);
    }
  });

  function exportPreviewCsv() {
    const cell = (v) => {
      let s = String(v ?? '');
      if (/^[=+\\-@\\t\\r]/.test(s)) s = "'" + s;
      return /[;"\\r\\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [];
    const r = (...a) => lines.push(a.map(cell).join(';'));
    r('Juljaktens Kontrollcentral — Statistikexport');
    r('Läge', 'SYNTETISK FÖRHANDSVISNING (EXEMPELDATA)');
    r('Tidszon', 'Europe/Stockholm');
    r('Senast uppdaterad', state.updatedAtLabel);
    lines.push('');
    r('ÖVERSIKT', 'Värde');
    r('Aktiva sessioner (15 min)', state.kpis.activeSessions15m);
    r('Unika webbläsarprofiler', state.kpis.uniqueProfiles);
    r('Totalt spelstarter', state.kpis.totalStarts);
    r('Slutförda spel', state.kpis.completedGames);
    r('Slutförandegrad (%)', state.kpis.completionRatePct + '%');
    r('Rapporterade diplom (inkl. syskon)', state.kpis.reportedDiplomas);
    lines.push('');
    r('DAGLIG STATISTIK (24-28 DEC 2026)', 'Nya webbläsarprofiler', 'Aktiva unika profiler', 'Starter', 'Slutförda', 'Diplom');
    for (const d of state.daily) r(d.label, d.newProfiles, d.activeProfiles, d.gameStarts, d.completedGames, d.diplomasReported);
    lines.push('');
    r('MINISPEL', 'ID', 'Slutföranden');
    for (const m of state.minigames) r(m.name, m.id, m.completions);
    lines.push('');
    r('PRISPLANERING (PLANERINGSUPPSKATTNING)');
    r('Bekräftade gåvor', state.prizes.totalConfirmedGifts);
    r('Rapporterade diplom', state.prizes.reportedDiplomas);
    r('Reservmarginal (%)', state.prizes.reservePct + '%');
    r('Uppskattat behov inkl. reserv', state.prizes.estimatedRequired);
    r('Återstående behov', state.prizes.remainingNeeded);
    lines.push('');
    r('Företag', 'Gåva', 'Antal', 'Anteckningar');
    for (const p of state.prizes.pledges) r(p.companyName, p.giftType, p.confirmedQty, p.notes);
    const blob = new Blob(['\\uFEFF' + lines.join('\\r\\n') + '\\r\\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'juljakten-kontrollcentral-EXEMPELDATA.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  $('kcExportBtn').addEventListener('click', () => {
    if (PREVIEW_MODE) { exportPreviewCsv(); toast('Laddade ner CSV med exempeldata.'); return; }
    window.location.href = '/api/admin/export.csv';
  });

  $('kcRefreshBtn').addEventListener('click', () => {
    loadSummary(true);
    toast(PREVIEW_MODE ? 'Uppdaterade förhandsvisningens tidsstämpel.' : 'Statistik uppdaterad.');
  });

  function clearRefreshTimer() {
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
  }

  function setupAutoRefresh() {
    clearRefreshTimer();
    const ms = Number($('kcAutoRefresh').value || 0);
    if (ms <= 0 || document.visibilityState === 'hidden') return;
    refreshTimer = setInterval(() => {
      if (document.visibilityState === 'hidden') {
        clearRefreshTimer();
        return;
      }
      loadSummary();
    }, ms);
  }
  $('kcAutoRefresh').addEventListener('change', setupAutoRefresh);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      clearRefreshTimer();
      return;
    }
    const ms = Number($('kcAutoRefresh').value || 0);
    if (ms > 0 && lastLoadedAt > 0 && (Date.now() - lastLoadedAt) >= ms) {
      loadSummary();
    }
    setupAutoRefresh();
  });

  loadSummary();
  setupAutoRefresh();
})();
</script>
</body>
</html>`;
}
