// The Hearth Ledger wiring: hash routing between the six pages and the
// controls on each one. Nothing here reaches the network; everything the
// household changes is kept in the store.
import { CATEGORIES } from './data.js';
import { state, addTransaction, toggleBill, addToGoal, persist, resetAll } from './store.js';
import {
  dashboardView, transactionsView, budgetsView, goalsView, billsView, reportsView,
} from './views.js';

const viewEl = document.getElementById('view');
const navLinks = Array.from(document.querySelectorAll('[data-route]'));

const ROUTES = {
  '/dashboard': { render: dashboardView, title: 'Dashboard' },
  '/transactions': { render: () => transactionsView(currentFilter), title: 'Transactions' },
  '/budgets': { render: budgetsView, title: 'Budgets' },
  '/goals': { render: goalsView, title: 'Goals' },
  '/bills': { render: billsView, title: 'Bills' },
  '/reports': { render: reportsView, title: 'Reports' },
};

let currentFilter = { category: 'all', query: '' };

function currentRoute() {
  const hash = window.location.hash || '#/dashboard';
  const path = hash.slice(1);
  return ROUTES[path] ? path : '/dashboard';
}

function render() {
  const path = currentRoute();
  const route = ROUTES[path];
  viewEl.innerHTML = route.render();
  document.title = `${route.title} — The Hearth Ledger`;
  navLinks.forEach((a) => {
    const on = a.getAttribute('data-route') === path;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerenderKeepFilter() {
  render();
  const cat = document.getElementById('filter-category');
  const q = document.getElementById('filter-query');
  if (cat) cat.value = currentFilter.category;
  if (q) q.value = currentFilter.query;
}

viewEl.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.id === 'add-tx') {
    const data = new FormData(form);
    const row = addTransaction(String(data.get('payee') || ''), String(data.get('category') || ''), String(data.get('amount') || ''));
    const note = document.getElementById('add-tx-note');
    if (row) {
      form.reset();
      if (note) note.textContent = `Added ${row.payee} — the totals updated.`;
      render();
      const again = document.getElementById('add-tx-note');
      if (again) again.textContent = 'Added. The totals updated everywhere.';
    } else if (note) {
      note.textContent = 'Fill in a payee, a category and an amount over $0.';
    }
    return;
  }
  if (form.classList.contains('budget-edit')) {
    const input = form.querySelector('input');
    const value = Number(input.value);
    const id = form.getAttribute('data-category');
    const cat = CATEGORIES.find((c) => c.id === id);
    if (cat && value >= 0) {
      cat.budget = Math.round(value);
      persist();
      render();
    }
    return;
  }
  if (form.classList.contains('goal-add')) {
    const input = form.querySelector('input');
    const id = form.getAttribute('data-goal');
    if (addToGoal(id, input.value)) render();
    return;
  }
});

viewEl.addEventListener('change', (event) => {
  const el = event.target;
  if (!(el instanceof HTMLElement)) return;
  if (el instanceof HTMLInputElement && el.type === 'checkbox' && el.hasAttribute('data-bill')) {
    toggleBill(el.getAttribute('data-bill'));
    render();
    return;
  }
  if (el.id === 'filter-category') {
    currentFilter.category = el.value;
    rerenderKeepFilter();
  }
});

viewEl.addEventListener('input', (event) => {
  const el = event.target;
  if (el instanceof HTMLInputElement && el.id === 'filter-query') {
    currentFilter.query = el.value;
    const list = viewEl.querySelector('.tx-list');
    const count = viewEl.querySelector('.filter-count');
    if (!list && !count) return;
    // Re-render the list in place so typing never loses focus.
    const html = transactionsView(currentFilter);
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const newList = tmp.querySelector('.tx-list');
    const newCount = tmp.querySelector('.filter-count');
    const empty = tmp.querySelector('.empty');
    const oldEmpty = viewEl.querySelector('.empty');
    if (count && newCount) count.textContent = newCount.textContent;
    if (newList && list) list.replaceWith(newList);
    else if (empty && list) list.replaceWith(empty);
    else if (oldEmpty && newList) oldEmpty.replaceWith(newList);
    else if (oldEmpty && empty) oldEmpty.replaceWith(empty);
  }
});

document.getElementById('reset-data').addEventListener('click', () => {
  if (window.confirm('Reset the ledger to the November seed data? Your added entries will be gone.')) {
    resetAll();
    currentFilter = { category: 'all', query: '' };
    render();
  }
});

window.addEventListener('hashchange', render);

render();
