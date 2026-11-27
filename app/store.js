// Hearthly's store: one state object, saved to localStorage on every change, seeded with the sample family
// ledger the first time the site is opened. Everything the pages show is computed from this state, so an edit
// anywhere shows up everywhere.

import { DEFAULT_BUDGETS, DEFAULT_GOALS, seedTransactions } from './data.js';

const KEY = 'hearthly.v1';

function freshState() {
  return {
    transactions: seedTransactions(),
    budgets: { '2026-11': { ...DEFAULT_BUDGETS } },
    goals: structuredClone(DEFAULT_GOALS),
    month: '2026-11',
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export const state = load();
save();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, quota); the site still works for the session.
  }
}

export function resetDemo() {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  state.month = fresh.month;
  save();
}

// ---- month helpers ----

export function monthKey(date) {
  return date.slice(0, 7);
}

export function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function budgetsFor(key) {
  if (!state.budgets[key]) state.budgets[key] = { ...DEFAULT_BUDGETS };
  return state.budgets[key];
}

// ---- money ----

export function fmt(cents, { sign = false } = {}) {
  const value = Math.abs(cents) / 100;
  const text = value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  if (!sign) return cents < 0 ? `−${text}` : text;
  return `${cents < 0 ? '−' : '+'}${text}`;
}

export function fmtShort(cents) {
  const v = cents / 100;
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(Math.abs(v) >= 10000 ? 0 : 1)}k`;
  return `$${Math.round(v)}`;
}

// ---- queries ----

export function monthTransactions(key) {
  return state.transactions.filter((t) => monthKey(t.date) === key);
}

export function totals(key) {
  let income = 0;
  let spent = 0;
  for (const t of monthTransactions(key)) {
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent };
}

export function spentByCategory(key) {
  const map = new Map();
  for (const t of monthTransactions(key)) {
    if (t.type !== 'expense') continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
}

export function lastMonths(count, fromKey) {
  const keys = [];
  let k = fromKey;
  for (let i = 0; i < count; i++) {
    keys.unshift(k);
    k = shiftMonth(k, -1);
  }
  return keys;
}

export function newId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}
