// The Hearth Ledger store: the household's numbers, kept in memory and saved
// to the browser's own storage when it is available. If storage is blocked
// (a private window, a strict host), the site still works for the visit.
import { CATEGORIES, TRANSACTIONS, BILLS, GOALS, INCOME, SAVINGS_PLAN, MONTHLY_HISTORY } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function save(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: the site keeps working in memory.
  }
}

const saved = loadSaved();

export const state = {
  transactions: saved && Array.isArray(saved.transactions) ? saved.transactions : TRANSACTIONS.slice(),
  bills: saved && Array.isArray(saved.bills) ? saved.bills : BILLS.map((b) => ({ ...b })),
  goals: saved && Array.isArray(saved.goals) ? saved.goals : GOALS.map((g) => ({ ...g })),
  savingsMoved: saved && typeof saved.savingsMoved === 'number' ? saved.savingsMoved : SAVINGS_PLAN.monthly,
};

export function persist() {
  save({
    transactions: state.transactions,
    bills: state.bills,
    goals: state.goals,
    savingsMoved: state.savingsMoved,
  });
}

export function money(amount) {
  const sign = amount < 0 ? '−' : '';
  return sign + '$' + Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function shortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, color: '#7a7268', budget: 0 };
}

export function totalIncome() {
  return INCOME.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpent() {
  return state.transactions.reduce((sum, t) => sum + Math.min(0, t.amount), 0) * -1;
}

export function spentByCategory(categoryId) {
  return state.transactions
    .filter((t) => t.category === categoryId && t.amount < 0)
    .reduce((sum, t) => sum + t.amount, 0) * -1;
}

export function budgetRows() {
  return CATEGORIES.map((c) => {
    const spent = spentByCategory(c.id);
    return { ...c, spent, left: c.budget - spent, pct: c.budget > 0 ? (spent / c.budget) * 100 : 0 };
  });
}

export function totalBudgeted() {
  return CATEGORIES.reduce((sum, c) => sum + c.budget, 0);
}

export function leftToSpend() {
  return totalIncome() - totalSpent() - state.savingsMoved;
}

export function upcomingBills() {
  return state.bills.filter((b) => !b.paid);
}

export function billsDueSoon() {
  const today = new Date('2026-11-28T12:00:00');
  return state.bills
    .filter((b) => !b.paid)
    .map((b) => ({ ...b, days: Math.round((new Date(b.due + 'T12:00:00') - today) / 86400000) }))
    .sort((a, b) => a.days - b.days);
}

export function addTransaction(payee, categoryId, amount) {
  const value = Math.abs(Number(amount));
  if (!payee || !categoryId || !(value > 0)) return null;
  const row = {
    id: 'u' + Date.now().toString(36),
    date: '2026-11-28',
    payee: payee.trim(),
    category: categoryId,
    amount: -value,
  };
  state.transactions.unshift(row);
  persist();
  return row;
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.paid = !bill.paid;
  persist();
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  const value = Number(amount);
  if (!goal || !(value > 0)) return false;
  goal.saved = Math.min(goal.target, goal.saved + value);
  persist();
  return true;
}

export function monthHistory() {
  return MONTHLY_HISTORY;
}

export function resetAll() {
  state.transactions = TRANSACTIONS.slice();
  state.bills = BILLS.map((b) => ({ ...b }));
  state.goals = GOALS.map((g) => ({ ...g }));
  state.savingsMoved = SAVINGS_PLAN.monthly;
  persist();
}
