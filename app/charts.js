// Hand-drawn SVG charts: no library, no canvas, no network. Each chart is real SVG markup with an accessible
// name, so it stays crisp at any size and a screen reader can describe it.

import { fmt, fmtShort } from './store.js';
import { categoryOf } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// A donut of spending by category. Segments are stroke arcs on one circle; the total sits in the middle.
export function donut(entries, size = 208, thickness = 30) {
  const total = entries.reduce((sum, e) => sum + e.amount, 0);
  if (total <= 0) return `<p class="chart-empty">No spending recorded this month yet.</p>`;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const arcs = entries
    .map((e) => {
      const frac = e.amount / total;
      const dash = Math.max(frac * c - 2.5, 0.5);
      const seg = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${categoryOf(e.name).color}" stroke-width="${thickness}" stroke-dasharray="${dash} ${c - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${esc(e.name)}: ${fmt(e.amount)} (${Math.round(frac * 100)}%)</title></circle>`;
      offset += frac * c;
      return seg;
    })
    .join('');
  const label = entries.map((e) => `${e.name} ${Math.round((e.amount / total) * 100)}%`).join(', ');
  return `<svg class="donut" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category: ${esc(label)}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#eceff4" stroke-width="${thickness}"></circle>
    ${arcs}
    <text x="50%" y="47%" text-anchor="middle" class="donut-total">${fmt(total)}</text>
    <text x="50%" y="58%" text-anchor="middle" class="donut-sub">spent</text>
  </svg>`;
}

// Grouped bars: income against spending for a run of months.
export function trendBars(series, width = 640, height = 240) {
  const max = Math.max(...series.flatMap((s) => [s.income, s.spent]), 1);
  const pad = { top: 18, right: 6, bottom: 30, left: 6 };
  const plotH = height - pad.top - pad.bottom;
  const groupW = (width - pad.left - pad.right) / series.length;
  const barW = Math.min(26, groupW / 3.4);
  const parts = [];
  series.forEach((s, i) => {
    const gx = pad.left + i * groupW + groupW / 2;
    const ih = (s.income / max) * plotH;
    const sh = (s.spent / max) * plotH;
    const base = height - pad.bottom;
    parts.push(
      `<rect x="${(gx - barW - 3).toFixed(1)}" y="${(base - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="5" fill="#0b7a5c"><title>Income ${fmt(s.income)}</title></rect>`,
      `<rect x="${(gx + 3).toFixed(1)}" y="${(base - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="5" fill="#f59e0b"><title>Spent ${fmt(s.spent)}</title></rect>`,
      `<text x="${gx}" y="${height - 10}" text-anchor="middle" class="bar-label">${esc(s.label)}</text>`,
      `<text x="${gx}" y="${(base - Math.max(ih, sh) - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${fmtShort(Math.max(s.income, s.spent))}</text>`,
    );
  });
  const desc = series.map((s) => `${s.label}: income ${fmt(s.income)}, spent ${fmt(s.spent)}`).join('; ');
  return `<svg class="trend" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month. ${esc(desc)}" preserveAspectRatio="xMidYMid meet">
    <line x1="${pad.left}" y1="${height - pad.bottom}" x2="${width - pad.right}" y2="${height - pad.bottom}" stroke="#e2e8f0" stroke-width="1"></line>
    ${parts.join('')}
  </svg>`;
}

// A progress bar with a marker at 100% of budget; tone shifts as spending climbs.
export function progressBar(spent, budget, label) {
  if (budget <= 0) return '';
  const pct = Math.min((spent / budget) * 100, 100);
  const tone = spent > budget ? 'over' : spent / budget >= 0.8 ? 'warn' : 'ok';
  return `<div class="bar bar-${tone}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${budget}" aria-valuenow="${Math.min(spent, budget)}"><span style="width:${pct.toFixed(1)}%"></span></div>`;
}

// A ring for a savings goal.
export function ring(pct, color, size = 76, thickness = 8) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const filled = Math.min(Math.max(pct, 0), 1) * c;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${Math.round(pct * 100)}% saved">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#eceff4" stroke-width="${thickness}"></circle>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${thickness}" stroke-linecap="round" stroke-dasharray="${filled.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"></circle>
    <text x="50%" y="54%" text-anchor="middle" class="ring-pct">${Math.round(pct * 100)}%</text>
  </svg>`;
}
