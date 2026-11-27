// Hearthly's wiring: a hash router, the modal, and every control's behaviour. Views (views.js) render pure HTML
// from the store; this file owns the DOM and the events, and saves the store after each change.
//
//   #/                dashboard
//   #/transactions    the ledger, searchable, with add / edit / delete
//   #/budgets         the month's plan, editable per category
//   #/reports         charts and notes
//   #/goals           savings goals, with contributions
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot script knows
// when to capture.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { budgetsFor, monthKey, newId, resetDemo, save, shiftMonth, state } from './store.js';
import { budgets, dashboard, goalForm, goals, reports, transactionForm, transactions, txFilters } from './views.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');

const ROUTES = {
  dashboard: { title: 'Dashboard', view: dashboard },
  transactions: { title: 'Transactions', view: transactions },
  budgets: { title: 'Budgets', view: budgets },
  reports: { title: 'Reports', view: reports },
  goals: { title: 'Goals', view: goals },
};

function routeName() {
  const name = location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES[name] ? name : 'dashboard';
}

function render() {
  window.__shotReady = false;
  const name = routeName();
  document.title = name === 'dashboard' ? 'Hearthly — Household Budget' : `${ROUTES[name].title} | Hearthly`;
  app.innerHTML = ROUTES[name].view();
  for (const a of document.querySelectorAll('[data-nav]')) {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// ---------------- modal ----------------

function openModal(html) {
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal-panel" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = modalRoot.querySelector('input, select, button');
  if (first) first.focus();
}

function closeModal() {
  modalRoot.innerHTML = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ---------------- actions ----------------

function dollarsToCents(value) {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'month-prev' || action === 'month-next') {
    state.month = shiftMonth(state.month, action === 'month-prev' ? -1 : 1);
    save();
    render();
  } else if (action === 'tx-new') {
    openModal(transactionForm(null));
  } else if (action === 'tx-edit') {
    const t = state.transactions.find((x) => x.id === el.dataset.id);
    if (t) openModal(transactionForm(t));
  } else if (action === 'tx-delete') {
    const t = state.transactions.find((x) => x.id === el.dataset.id);
    if (t && window.confirm(`Delete “${t.payee}” (${t.date})? This cannot be undone.`)) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      save();
      render();
    }
  } else if (action === 'tx-clear-filters') {
    txFilters.q = '';
    txFilters.category = 'All';
    txFilters.type = 'all';
    render();
  } else if (action === 'tx-type') {
    const form = el.closest('form');
    const data = new FormData(form);
    const current = {
      id: form.dataset.id || undefined,
      payee: data.get('payee'),
      amount: dollarsToCents(data.get('amount')),
      date: data.get('date'),
      note: data.get('note'),
      type: el.dataset.type,
      category: el.dataset.type === 'income' ? INCOME_CATEGORIES[0].name : EXPENSE_CATEGORIES[1].name,
    };
    openModal(transactionForm(current));
  } else if (action === 'goal-new') {
    openModal(goalForm(null));
  } else if (action === 'goal-edit') {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g) openModal(goalForm(g));
  } else if (action === 'goal-delete') {
    const g = state.goals.find((x) => x.id === el.dataset.id);
    if (g && window.confirm(`Delete the goal “${g.name}”? Its savings record goes with it.`)) {
      state.goals = state.goals.filter((x) => x.id !== g.id);
      save();
      render();
    }
  } else if (action === 'modal-close') {
    closeModal();
  } else if (action === 'modal-backdrop') {
    if (e.target === el) closeModal();
  } else if (action === 'reset-demo') {
    if (window.confirm('Restore the sample family ledger? Your own edits will be replaced.')) {
      resetDemo();
      closeModal();
      render();
    }
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target;

  if (form.id === 'modal-form') {
    e.preventDefault();
    const data = new FormData(form);
    if (form.dataset.kind === 'transaction') {
      const entry = {
        date: data.get('date'),
        type: data.get('type'),
        category: data.get('category'),
        payee: String(data.get('payee')).trim(),
        amount: dollarsToCents(data.get('amount')),
        note: String(data.get('note') ?? '').trim(),
      };
      if (!entry.payee || entry.amount <= 0 || !entry.date) return;
      if (form.dataset.id) {
        Object.assign(state.transactions.find((x) => x.id === form.dataset.id) ?? {}, entry);
      } else {
        state.transactions.unshift({ id: newId('t'), ...entry });
      }
      state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      if (!location.hash.includes('transactions')) state.month = monthKey(entry.date);
    } else if (form.dataset.kind === 'goal') {
      const goal = {
        name: String(data.get('name')).trim(),
        target: dollarsToCents(data.get('target')),
        saved: dollarsToCents(data.get('saved')),
        due: data.get('due'),
        color: data.get('color'),
        note: String(data.get('note') ?? '').trim(),
      };
      if (!goal.name || goal.target <= 0 || !goal.due) return;
      if (form.dataset.id) Object.assign(state.goals.find((x) => x.id === form.dataset.id) ?? {}, goal);
      else state.goals.push({ id: newId('g'), ...goal });
    }
    save();
    closeModal();
    render();
    return;
  }

  if (form.dataset.budgetForm) {
    e.preventDefault();
    const data = new FormData(form);
    const plan = budgetsFor(state.month);
    plan[form.dataset.budgetForm] = Math.max(0, dollarsToCents(data.get('amount')));
    save();
    render();
    return;
  }

  if (form.dataset.contribute) {
    e.preventDefault();
    const data = new FormData(form);
    const goal = state.goals.find((x) => x.id === form.dataset.contribute);
    const amount = dollarsToCents(data.get('amount'));
    if (goal && amount > 0) {
      goal.saved = Math.min(goal.saved + amount, goal.target);
      save();
      render();
    }
  }
});

// Live filters on the transactions page. Re-rendering would drop the caret from the search box, so it is
// restored to the end of what was typed.
document.addEventListener('input', (e) => {
  if (e.target.id === 'f-q') {
    txFilters.q = e.target.value;
    render();
    const box = document.getElementById('f-q');
    if (box) {
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'f-cat') {
    txFilters.category = e.target.value;
    render();
  } else if (e.target.id === 'f-type') {
    txFilters.type = e.target.value;
    render();
  }
});

window.addEventListener('hashchange', render);
render();
