// Hearthly's pages. Each view is a function of the store's state and returns the HTML for <main>; main.js wires
// the controls afterwards through data-action attributes, so a view never reaches for the DOM itself.

import { ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryOf } from './data.js';
import { budgetsFor, fmt, lastMonths, monthLabel, monthTransactions, shiftMonth, spentByCategory, state, totals } from './store.js';
import { donut, progressBar, ring, trendBars } from './charts.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 8H6"/>',
  cup: '<path d="M7 3v6.5M4.5 3v3.5a2.5 2.5 0 0 0 5 0V3M7 9.5V21M17.5 3c-1.9 0-3.2 2.4-3.2 5.2 0 2.1 1 3.6 3.2 3.6V21"/>',
  car: '<path d="M4.5 15.5 6.2 9.6A2 2 0 0 1 8.1 8.2h7.8a2 2 0 0 1 1.9 1.4l1.7 5.9"/><path d="M3 15.5h18V20h-2.2M3 20h2.4"/><circle cx="7.5" cy="17.8" r="0.4"/><circle cx="16.5" cy="17.8" r="0.4"/><path d="M10 20h4"/>',
  bolt: '<path d="M13 2.5 4.5 14H11l-1 7.5L18.5 10H12l1-7.5z"/>',
  heart: '<path d="M12 20.5C7 16.5 3 13.2 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.3.9 4.3 2.4a5.2 5.2 0 0 1 4.3-2.4c2.5 0 4.7 1.9 4.7 4.8 0 3.9-4 7.2-9 11.2z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3.5H6.5A2.5 2.5 0 0 0 4 6v13.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
  bag: '<path d="M5.5 8h13l-1.1 12.5H6.6L5.5 8z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 3.5V8h-4.5"/>',
  plane: '<path d="M21.5 2.5 11 13"/><path d="M21.5 2.5 14.8 21.5l-3.8-8.5-8.5-3.8 19-6.7z"/>',
  sparkle: '<path d="M12 3.5 13.8 8.7 19 10.5l-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8L12 3.5z"/><path d="M19 16.5v3M17.5 18h3"/>',
  briefcase: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6.5A2.5 2.5 0 0 1 11.5 4h1A2.5 2.5 0 0 1 15 6.5V8M3 13.5h18"/>',
  pen: '<path d="M12 20h9"/><path d="M16.6 3.9a2.1 2.1 0 0 1 3 3L8 18.5 3.5 20 5 15.5 16.6 3.9z"/>',
  chart: '<path d="M4 20h16"/><path d="M7 20v-5M12 20V5M17 20v-8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><path d="M4 6h.5M4 12h.5M4 18h.5"/>',
  pie: '<path d="M12 12 12 3a9 9 0 1 0 9 9z"/><path d="M14.5 2.8A9 9 0 0 1 21.2 9.5H14.5z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>',
  wallet: '<path d="M3.5 7A2.5 2.5 0 0 1 6 4.5h12"/><path d="M3.5 7v10A2.5 2.5 0 0 0 6 19.5h14.5v-13H6A2.5 2.5 0 0 0 3.5 7z"/><circle cx="16.8" cy="13" r="0.6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>',
  trash: '<path d="M4 7h16M9.5 7V4.8h5V7M6.2 7l.9 13h9.8l.9-13"/><path d="M10 11v5M14 11v5"/>',
  alert: '<path d="M12 4 2.8 20h18.4L12 4z"/><path d="M12 10v4.2M12 17.2v.3"/>',
  check: '<path d="m4.5 12.5 5 5L19.5 7"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  dot: '<circle cx="12" cy="12" r="5"/>',
};

export function icon(name, size = 18) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] ?? PATHS.dot}</svg>`;
}

export function catChip(name, size = 30) {
  const c = categoryOf(name);
  return `<span class="cat-chip" style="--cat:${c.color};width:${size}px;height:${size}px">${icon(c.icon, Math.round(size * 0.58))}</span>`;
}

function monthNav() {
  return `<div class="month-nav" role="group" aria-label="Choose month">
    <button class="icon-btn" data-action="month-prev" aria-label="Previous month">${icon('left')}</button>
    <span class="month-name" aria-live="polite">${monthLabel(state.month)}</span>
    <button class="icon-btn" data-action="month-next" aria-label="Next month">${icon('right')}</button>
  </div>`;
}

function pageHead(title, sub, extra = '') {
  return `<div class="page-head">
    <div><h1>${title}</h1><p class="page-sub">${sub}</p></div>
    <div class="head-actions">${monthNav()}${extra}</div>
  </div>`;
}

const addTxButton = `<button class="btn btn-primary" data-action="tx-new">${icon('plus', 16)} Add transaction</button>`;

function deltaChip(current, previous, invert = false) {
  if (!previous) return '';
  const diff = current - previous;
  const pct = Math.abs(Math.round((diff / previous) * 100));
  const up = diff >= 0;
  const good = invert ? !up : up;
  return `<span class="delta ${good ? 'delta-good' : 'delta-bad'}">${up ? '▲' : '▼'} ${pct}% vs last month</span>`;
}

function txRow(t, { actions = false } = {}) {
  const c = categoryOf(t.category);
  return `<li class="tx-row">
    ${catChip(t.category)}
    <div class="tx-main">
      <span class="tx-payee">${esc(t.payee)}</span>
      <span class="tx-note">${esc(t.note || t.category)}</span>
    </div>
    <span class="tx-cat" style="--cat:${c.color}">${esc(t.category)}</span>
    <span class="tx-amount ${t.type === 'income' ? 'is-income' : ''}">${t.type === 'income' ? '+' : '−'}${fmt(t.amount).replace('-', '')}</span>
    ${actions ? `<span class="tx-actions">
      <button class="icon-btn small" data-action="tx-edit" data-id="${t.id}" aria-label="Edit ${esc(t.payee)}">${icon('pen', 15)}</button>
      <button class="icon-btn small danger" data-action="tx-delete" data-id="${t.id}" aria-label="Delete ${esc(t.payee)}">${icon('trash', 15)}</button>
    </span>` : ''}
  </li>`;
}

// ---------------- Dashboard ----------------

export function dashboard() {
  const key = state.month;
  const t = totals(key);
  const prev = totals(shiftMonth(key, -1));
  const budgets = budgetsFor(key);
  const byCat = spentByCategory(key);
  const totalBudget = Object.values(budgets).reduce((a, b) => a + b, 0);
  const savingsRate = t.income > 0 ? Math.max(0, Math.round(((t.income - t.spent) / t.income) * 100)) : 0;
  const spentPct = t.income > 0 ? Math.min(100, Math.round((t.spent / t.income) * 100)) : 0;

  const budgetRows = EXPENSE_CATEGORIES.map((c) => {
    const spent = byCat.find((x) => x.name === c.name)?.amount ?? 0;
    const budget = budgets[c.name] ?? 0;
    return { ...c, spent, budget, ratio: budget ? spent / budget : 0 };
  })
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, 6)
    .map((r) => {
      const status = r.spent > r.budget
        ? `<span class="status over">${icon('alert', 13)} Over by ${fmt(r.spent - r.budget)}</span>`
        : r.ratio >= 1
          ? `<span class="status warn">Fully used</span>`
          : r.ratio >= 0.8
            ? `<span class="status warn">Almost there</span>`
            : `<span class="status ok">${fmt(r.budget - r.spent)} left</span>`;
      return `<li class="budget-row">
        ${catChip(r.name)}
        <div class="budget-main">
          <div class="budget-top"><span class="budget-name">${esc(r.name)}</span><span class="budget-nums"><strong>${fmt(r.spent)}</strong> of ${fmt(r.budget)}</span></div>
          ${progressBar(r.spent, r.budget, `${r.name}: spent ${fmt(r.spent)} of ${fmt(r.budget)} budget`)}
        </div>
        ${status}
      </li>`;
    })
    .join('');

  const legend = byCat.slice(0, 5).map((e) => {
    const total = byCat.reduce((s, x) => s + x.amount, 0);
    return `<li><span class="dot" style="background:${categoryOf(e.name).color}"></span><span class="legend-name">${esc(e.name)}</span><span class="legend-amt">${fmt(e.amount)}</span><span class="legend-pct">${Math.round((e.amount / total) * 100)}%</span></li>`;
  }).join('');

  const recent = monthTransactions(key).slice(0, 6).map((t2) => txRow(t2)).join('');
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
  ${pageHead('Good day, Morgans', 'Here is where the family money stands.', addTxButton)}
  <section class="hero" aria-label="Month summary">
    <div class="hero-main">
      <p class="hero-label">Left to spend in ${monthLabel(key).split(' ')[0]}</p>
      <p class="hero-amount">${fmt(t.left)}</p>
      <p class="hero-sub">of ${fmt(t.income)} income · ${fmt(t.spent)} spent so far</p>
      <div class="bar hero-bar" role="progressbar" aria-label="Share of income spent" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${spentPct}"><span style="width:${spentPct}%"></span></div>
      <p class="hero-note">${spentPct}% of income spent with ${daysLeftText(key)} of the month to go</p>
    </div>
    <div class="hero-side">
      <div class="hero-stat"><span class="hero-stat-label">Savings rate</span><span class="hero-stat-value">${savingsRate}%</span><span class="hero-stat-note">goal 20%</span></div>
      <div class="hero-stat"><span class="hero-stat-label">Saved to goals</span><span class="hero-stat-value">${fmt(goalsTotal)}</span><span class="hero-stat-note">of ${fmt(goalsTarget)} planned</span></div>
    </div>
  </section>
  <section class="stat-grid" aria-label="Key figures">
    <article class="card stat"><span class="stat-label">${icon('wallet', 15)} Total income</span><span class="stat-value">${fmt(t.income)}</span>${deltaChip(t.income, prev.income)}</article>
    <article class="card stat"><span class="stat-label">${icon('cart', 15)} Total spent</span><span class="stat-value">${fmt(t.spent)}</span>${deltaChip(t.spent, prev.spent, true)}</article>
    <article class="card stat"><span class="stat-label">${icon('pie', 15)} Budget used</span><span class="stat-value">${totalBudget ? Math.round((t.spent / totalBudget) * 100) : 0}%</span><span class="delta delta-neutral">${fmt(t.spent)} of ${fmt(totalBudget)} planned</span></article>
  </section>
  <div class="grid-2">
    <section class="card" aria-labelledby="budgets-h">
      <div class="card-head"><h2 id="budgets-h">Budgets by category</h2><a class="card-link" href="#/budgets">All budgets</a></div>
      <ul class="budget-list">${budgetRows}</ul>
    </section>
    <section class="card" aria-labelledby="donut-h">
      <div class="card-head"><h2 id="donut-h">Where it went</h2><a class="card-link" href="#/reports">Reports</a></div>
      <div class="donut-wrap">${donut(byCat)}<ul class="legend">${legend}</ul></div>
    </section>
  </div>
  <div class="grid-2">
    <section class="card" aria-labelledby="recent-h">
      <div class="card-head"><h2 id="recent-h">Recent activity</h2><a class="card-link" href="#/transactions">View all</a></div>
      <ul class="tx-list">${recent || '<li class="empty">Nothing recorded this month yet.</li>'}</ul>
    </section>
    <section class="card" aria-labelledby="goals-h">
      <div class="card-head"><h2 id="goals-h">Savings goals</h2><a class="card-link" href="#/goals">All goals</a></div>
      <ul class="goal-mini">
        ${state.goals.slice(0, 3).map((g) => `<li>${ring(g.saved / g.target, g.color, 54, 6)}<div><span class="goal-mini-name">${esc(g.name)}</span><span class="goal-mini-nums">${fmt(g.saved)} of ${fmt(g.target)}</span></div></li>`).join('')}
      </ul>
    </section>
  </div>`;
}

function daysLeftText(key) {
  const [y, m] = key.split('-').map(Number);
  const now = new Date();
  if (now.getFullYear() === y && now.getMonth() + 1 === m) {
    const last = new Date(y, m, 0).getDate();
    return `${last - now.getDate()} days`;
  }
  return 'the whole month';
}

// ---------------- Transactions ----------------

export const txFilters = { q: '', category: 'All', type: 'all' };

export function transactions() {
  const key = state.month;
  let rows = monthTransactions(key);
  const all = rows.length;
  if (txFilters.type !== 'all') rows = rows.filter((t) => t.type === txFilters.type);
  if (txFilters.category !== 'All') rows = rows.filter((t) => t.category === txFilters.category);
  if (txFilters.q) {
    const q = txFilters.q.toLowerCase();
    rows = rows.filter((t) => `${t.payee} ${t.note} ${t.category}`.toLowerCase().includes(q));
  }
  const out = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const inc = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const groups = new Map();
  for (const t of rows) {
    if (!groups.has(t.date)) groups.set(t.date, []);
    groups.get(t.date).push(t);
  }
  const body = [...groups.entries()].map(([date, items]) => {
    const dayTotal = items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
    const label = new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return `<li class="day-group"><div class="day-head"><span>${label}</span><span class="day-total ${dayTotal >= 0 ? 'is-income' : ''}">${dayTotal >= 0 ? '+' : '−'}${fmt(Math.abs(dayTotal))}</span></div>
      <ul class="tx-list">${items.map((t) => txRow(t, { actions: true })).join('')}</ul></li>`;
  }).join('');

  const catOptions = ['All', ...ALL_CATEGORIES.map((c) => c.name)]
    .map((n) => `<option value="${esc(n)}" ${txFilters.category === n ? 'selected' : ''}>${n === 'All' ? 'All categories' : esc(n)}</option>`)
    .join('');

  return `
  ${pageHead('Transactions', 'Every dollar in and out, by day.', addTxButton)}
  <section class="card">
    <form class="filters" id="tx-filters" aria-label="Filter transactions">
      <label class="search-box">${icon('search', 16)}<input type="search" id="f-q" placeholder="Search payee, note or category" value="${esc(txFilters.q)}" aria-label="Search transactions"></label>
      <label class="sr-only" for="f-cat">Category</label>
      <select id="f-cat">${catOptions}</select>
      <label class="sr-only" for="f-type">Type</label>
      <select id="f-type">
        <option value="all" ${txFilters.type === 'all' ? 'selected' : ''}>Income and spending</option>
        <option value="expense" ${txFilters.type === 'expense' ? 'selected' : ''}>Spending only</option>
        <option value="income" ${txFilters.type === 'income' ? 'selected' : ''}>Income only</option>
      </select>
    </form>
    <p class="tx-summary" role="status">Showing ${rows.length} of ${all} entries for ${monthLabel(key)} · <strong>${fmt(out)}</strong> out · <strong>${fmt(inc)}</strong> in</p>
    ${rows.length ? `<ul class="day-list">${body}</ul>` : `<div class="empty-state"><p>No entries match those filters.</p><button class="btn btn-ghost" data-action="tx-clear-filters">Clear filters</button></div>`}
  </section>`;
}

// ---------------- Budgets ----------------

export function budgets() {
  const key = state.month;
  const plan = budgetsFor(key);
  const byCat = spentByCategory(key);
  const spentOf = (name) => byCat.find((x) => x.name === name)?.amount ?? 0;
  const totalBudget = Object.values(plan).reduce((a, b) => a + b, 0);
  const totalSpent = byCat.reduce((s, x) => s + x.amount, 0);

  const alerts = EXPENSE_CATEGORIES
    .map((c) => ({ ...c, spent: spentOf(c.name), budget: plan[c.name] ?? 0 }))
    .filter((r) => r.budget > 0 && r.spent / r.budget >= 0.8)
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget);

  const cards = EXPENSE_CATEGORIES.map((c) => {
    const spent = spentOf(c.name);
    const budget = plan[c.name] ?? 0;
    const left = budget - spent;
    const note = left < 0
      ? `<span class="status over">${icon('alert', 13)} Over by ${fmt(-left)}</span>`
      : `<span class="status ${budget && spent / budget >= 0.8 ? 'warn' : 'ok'}">${fmt(left)} left</span>`;
    return `<article class="card budget-card">
      <div class="budget-card-head">${catChip(c.name, 36)}<h3>${esc(c.name)}</h3>${note}</div>
      <p class="budget-card-nums"><strong>${fmt(spent)}</strong> spent</p>
      ${progressBar(spent, budget, `${c.name}: spent ${fmt(spent)} of ${fmt(budget)} budget`)}
      <form class="budget-form" data-budget-form="${esc(c.name)}">
        <label>Monthly budget $<input type="number" name="amount" min="0" step="1" value="${Math.round(budget / 100)}" inputmode="decimal" aria-label="Monthly budget for ${esc(c.name)} in dollars"></label>
        <button class="btn btn-small" type="submit">Save</button>
      </form>
    </article>`;
  }).join('');

  return `
  ${pageHead('Budgets', `The plan for ${monthLabel(key)} — edit any category and the whole site follows.`)}
  <section class="card plan-summary" aria-label="Plan summary">
    <div class="plan-nums">
      <div><span class="stat-label">Total budget</span><span class="stat-value">${fmt(totalBudget)}</span></div>
      <div><span class="stat-label">Spent so far</span><span class="stat-value">${fmt(totalSpent)}</span></div>
      <div><span class="stat-label">Still available</span><span class="stat-value ${totalBudget - totalSpent < 0 ? 'neg' : ''}">${fmt(totalBudget - totalSpent)}</span></div>
    </div>
    ${progressBar(totalSpent, totalBudget, `Overall: spent ${fmt(totalSpent)} of ${fmt(totalBudget)}`)}
    ${alerts.length ? `<div class="alert-box" role="alert"><h3>${icon('alert', 16)} Needs attention</h3><ul>${alerts.map((r) => `<li><strong>${esc(r.name)}</strong> — ${r.spent > r.budget ? `${fmt(r.spent - r.budget)} over its ${fmt(r.budget)} budget` : `at ${Math.round((r.spent / r.budget) * 100)}% of its ${fmt(r.budget)} budget`}</li>`).join('')}</ul></div>` : `<p class="all-good">${icon('check', 15)} Every category is comfortably inside its budget.</p>`}
  </section>
  <div class="budget-grid">${cards}</div>`;
}

// ---------------- Reports ----------------

export function reports() {
  const key = state.month;
  const byCat = spentByCategory(key);
  const total = byCat.reduce((s, x) => s + x.amount, 0);
  const keys = lastMonths(6, key);
  const series = keys.map((k) => {
    const t = totals(k);
    return { label: new Date(`${k}-02T12:00:00`).toLocaleDateString('en-US', { month: 'short' }), income: t.income, spent: t.spent };
  });

  const legendRows = byCat.map((e) => `<tr>
      <td><span class="dot" style="background:${categoryOf(e.name).color}"></span>${esc(e.name)}</td>
      <td class="num">${fmt(e.amount)}</td>
      <td class="num">${total ? Math.round((e.amount / total) * 100) : 0}%</td>
    </tr>`).join('');

  const payees = new Map();
  for (const t of monthTransactions(key)) {
    if (t.type !== 'expense') continue;
    const cur = payees.get(t.payee) ?? { amount: 0, count: 0 };
    cur.amount += t.amount;
    cur.count += 1;
    payees.set(t.payee, cur);
  }
  const topPayees = [...payees.entries()].sort((a, b) => b[1].amount - a[1].amount).slice(0, 5);

  const daysElapsed = (() => {
    const [y, m] = key.split('-').map(Number);
    const now = new Date();
    if (now.getFullYear() === y && now.getMonth() + 1 === m) return now.getDate();
    return new Date(y, m, 0).getDate();
  })();
  const t = totals(key);
  const biggest = byCat[0];
  const bestSaver = series.reduce((best, s) => (s.income - s.spent > best.income - best.spent ? s : best), series[0]);
  const plan = budgetsFor(key);
  const diningSpent = byCat.find((x) => x.name === 'Dining Out')?.amount ?? 0;

  return `
  ${pageHead('Reports', 'The shape of the family money, at a glance.')}
  <div class="grid-2">
    <section class="card" aria-labelledby="rep-donut-h">
      <div class="card-head"><h2 id="rep-donut-h">Spending by category — ${monthLabel(key)}</h2></div>
      <div class="donut-wrap big">${donut(byCat, 248, 36)}
        <table class="legend-table">
          <caption class="sr-only">Spending by category in ${monthLabel(key)}</caption>
          <thead><tr><th scope="col">Category</th><th scope="col" class="num">Amount</th><th scope="col" class="num">Share</th></tr></thead>
          <tbody>${legendRows}</tbody>
        </table>
      </div>
    </section>
    <section class="card" aria-labelledby="rep-trend-h">
      <div class="card-head"><h2 id="rep-trend-h">Income vs spending</h2></div>
      <p class="chart-legend"><span class="dot" style="background:#0b7a5c"></span> Income <span class="dot" style="background:#f59e0b"></span> Spending</p>
      ${trendBars(series)}
      <p class="chart-note">Six months, ${series[0].label} to ${series[series.length - 1].label}. The family has spent less than it earned in ${series.filter((s) => s.spent < s.income).length} of them.</p>
    </section>
  </div>
  <section class="stat-grid insights" aria-label="Insights">
    <article class="card stat"><span class="stat-label">${icon('pie', 15)} Biggest category</span><span class="stat-value">${biggest ? esc(biggest.name) : '—'}</span><span class="delta delta-neutral">${biggest ? `${fmt(biggest.amount)} · ${Math.round((biggest.amount / total) * 100)}% of all spending` : ''}</span></article>
    <article class="card stat"><span class="stat-label">${icon('calendar', 15)} Everyday pace</span><span class="stat-value">${fmt(Math.round(t.spent / Math.max(daysElapsed, 1)))}/day</span><span class="delta delta-neutral">across ${daysElapsed} days of ${monthLabel(key).split(' ')[0]}</span></article>
    <article class="card stat"><span class="stat-label">${icon('target', 15)} Best saving month</span><span class="stat-value">${bestSaver.label}</span><span class="delta delta-good">kept ${fmt(bestSaver.income - bestSaver.spent)} of ${fmt(bestSaver.income)}</span></article>
  </section>
  <div class="grid-2">
    <section class="card" aria-labelledby="payees-h">
      <div class="card-head"><h2 id="payees-h">Top payees this month</h2></div>
      <table class="payee-table">
        <thead><tr><th scope="col">Payee</th><th scope="col" class="num">Visits</th><th scope="col" class="num">Total</th></tr></thead>
        <tbody>${topPayees.map(([name, v]) => `<tr><td>${esc(name)}</td><td class="num">${v.count}</td><td class="num">${fmt(v.amount)}</td></tr>`).join('')}</tbody>
      </table>
    </section>
    <section class="card insight-note" aria-labelledby="coach-h">
      <div class="card-head"><h2 id="coach-h">Coach's notes</h2></div>
      <ul class="coach-list">
        <li>${icon('check', 15)} Rent is fixed at ${fmt(plan.Housing)} and lands on the 1st — the month is planned around it.</li>
        <li>${diningSpent > (plan['Dining Out'] ?? 0) ? `${icon('alert', 15)} Dining Out is ${fmt(diningSpent - plan['Dining Out'])} over plan after the anniversary dinner — the December plan could borrow from Shopping, which still has room.` : `${icon('check', 15)} Dining Out is inside its ${fmt(plan['Dining Out'])} plan with room to spare.`}</li>
        <li>${icon('check', 15)} Groceries run about ${fmt(Math.round((byCat.find((x) => x.name === 'Groceries')?.amount ?? 0) / 4.3))} a week across two stores — the farmers market trips are the cheaper ones per bag.</li>
        <li>${icon('check', 15)} The Kyoto goal crossed two-thirds saved this month thanks to the freelance invoice.</li>
      </ul>
    </section>
  </div>`;
}

// ---------------- Goals ----------------

export function goals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = g.target ? g.saved / g.target : 0;
    const dueLabel = new Date(`${g.due}-02T12:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return `<article class="card goal-card">
      <div class="goal-top">${ring(pct, g.color, 84, 9)}
        <div class="goal-info">
          <h3>${esc(g.name)}</h3>
          <p class="goal-nums"><strong>${fmt(g.saved)}</strong> of ${fmt(g.target)}</p>
          <p class="goal-left">${fmt(g.target - g.saved)} to go · by ${dueLabel}</p>
        </div>
        <span class="goal-actions">
          <button class="icon-btn small" data-action="goal-edit" data-id="${g.id}" aria-label="Edit ${esc(g.name)}">${icon('pen', 15)}</button>
          <button class="icon-btn small danger" data-action="goal-delete" data-id="${g.id}" aria-label="Delete ${esc(g.name)}">${icon('trash', 15)}</button>
        </span>
      </div>
      <p class="goal-note">${esc(g.note)}</p>
      <form class="contribute" data-contribute="${g.id}">
        <label class="sr-only" for="amt-${g.id}">Add to ${esc(g.name)}, in dollars</label>
        <span class="money-input">$<input id="amt-${g.id}" type="number" name="amount" min="1" step="1" placeholder="50" required></span>
        <button class="btn btn-small btn-primary" type="submit">Add savings</button>
      </form>
    </article>`;
  }).join('');

  return `
  ${pageHead('Savings goals', 'What the family is putting money aside for.', `<button class="btn btn-primary" data-action="goal-new">${icon('plus', 16)} New goal</button>`)}
  <section class="card plan-summary" aria-label="Goals summary">
    <div class="plan-nums">
      <div><span class="stat-label">Saved altogether</span><span class="stat-value">${fmt(totalSaved)}</span></div>
      <div><span class="stat-label">Across ${state.goals.length} goals</span><span class="stat-value">${totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0}%</span></div>
      <div><span class="stat-label">Still to save</span><span class="stat-value">${fmt(totalTarget - totalSaved)}</span></div>
    </div>
    ${progressBar(totalSaved, totalTarget, `Saved ${fmt(totalSaved)} of ${fmt(totalTarget)} across all goals`)}
  </section>
  <div class="goal-grid">${cards || '<p class="empty">No goals yet — add the first one.</p>'}</div>`;
}

// ---------------- Forms (rendered into the modal by main.js) ----------------

export function transactionForm(t) {
  const editing = Boolean(t);
  const v = t ?? { date: `${state.month}-26`, type: 'expense', category: 'Groceries', payee: '', amount: 0, note: '' };
  const cats = v.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return `<form id="modal-form" data-kind="transaction" data-id="${editing ? v.id : ''}">
    <h2>${editing ? 'Edit transaction' : 'Add transaction'}</h2>
    <div class="seg" role="group" aria-label="Type">
      <button type="button" class="seg-btn ${v.type === 'expense' ? 'on' : ''}" data-action="tx-type" data-type="expense">Expense</button>
      <button type="button" class="seg-btn ${v.type === 'income' ? 'on' : ''}" data-action="tx-type" data-type="income">Income</button>
    </div>
    <input type="hidden" name="type" value="${v.type}">
    <label>Payee<input name="payee" required maxlength="60" value="${esc(v.payee)}" placeholder="e.g. Green Basket Market"></label>
    <div class="form-2col">
      <label>Amount $<input name="amount" type="number" min="0.01" step="0.01" required value="${v.amount ? (v.amount / 100).toFixed(2) : ''}" placeholder="0.00"></label>
      <label>Date<input name="date" type="date" required value="${esc(v.date)}"></label>
    </div>
    <label>Category<select name="category">${cats.map((c) => `<option value="${esc(c.name)}" ${v.category === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label>Note <span class="optional">(optional)</span><input name="note" maxlength="80" value="${esc(v.note)}" placeholder="What was it for?"></label>
    <div class="form-actions">
      <button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>
      <button type="submit" class="btn btn-primary">${editing ? 'Save changes' : 'Add transaction'}</button>
    </div>
  </form>`;
}

export function goalForm(g) {
  const editing = Boolean(g);
  const v = g ?? { name: '', target: 0, saved: 0, due: '2027-12', note: '', color: '#0b7a5c' };
  return `<form id="modal-form" data-kind="goal" data-id="${editing ? v.id : ''}">
    <h2>${editing ? 'Edit goal' : 'New savings goal'}</h2>
    <label>Goal name<input name="name" required maxlength="48" value="${esc(v.name)}" placeholder="e.g. Emergency fund"></label>
    <div class="form-2col">
      <label>Target $<input name="target" type="number" min="1" step="1" required value="${v.target ? Math.round(v.target / 100) : ''}" placeholder="5000"></label>
      <label>Saved so far $<input name="saved" type="number" min="0" step="1" value="${v.saved ? Math.round(v.saved / 100) : ''}" placeholder="0"></label>
    </div>
    <div class="form-2col">
      <label>Reach it by<input name="due" type="month" required value="${esc(v.due)}"></label>
      <label>Colour<input name="color" type="color" value="${esc(v.color)}"></label>
    </div>
    <label>Note <span class="optional">(optional)</span><input name="note" maxlength="110" value="${esc(v.note)}" placeholder="Why this goal matters"></label>
    <div class="form-actions">
      <button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>
      <button type="submit" class="btn btn-primary">${editing ? 'Save changes' : 'Create goal'}</button>
    </div>
  </form>`;
}
