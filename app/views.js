// Views for The Hearth Ledger. Each view is a page a household keeping its
// budget actually needs, reached from the top navigation, with real figures
// from the store and every control wired to do what it says.
import { HOUSEHOLD, CATEGORIES, SAVINGS_PLAN, TIPS } from './data.js';
import {
  state, money, moneyWhole, shortDate, categoryById, totalIncome, totalSpent,
  budgetRows, totalBudgeted, leftToSpend, billsDueSoon, monthHistory,
} from './store.js';
import { donut, monthBars } from './charts.js';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function budgetBar(row, showAmounts) {
  const pct = Math.min(100, row.pct);
  const tone = row.pct > 100 ? 'over' : row.pct > 85 ? 'warm' : 'ok';
  return `<li class="budget-row">
    <div class="budget-head"><span class="dot" style="background:${row.color}"></span><span class="budget-name">${escapeHtml(row.name)}</span><span class="budget-amounts">${money(row.spent)} of ${money(row.budget)}</span></div>
    <div class="bar"><span class="bar-fill ${tone}" style="width:${pct.toFixed(1)}%"></span></div>
    ${showAmounts ? `<div class="budget-foot"><span>${row.pct.toFixed(0)}% used</span><span>${row.left >= 0 ? money(row.left) + ' left' : money(row.left * -1) + ' over'}</span></div>` : ''}
  </li>`;
}

function transactionRow(t) {
  const cat = categoryById(t.category);
  return `<li class="tx-row">
    <span class="dot" style="background:${cat.color}"></span>
    <span class="tx-main"><span class="tx-payee">${escapeHtml(t.payee)}</span><span class="tx-meta">${escapeHtml(cat.name)} · ${shortDate(t.date)}</span></span>
    <span class="tx-amount out">${money(t.amount)}</span>
  </li>`;
}

export function dashboardView() {
  const rows = budgetRows();
  const topRows = rows.slice().sort((a, b) => b.spent - a.spent).slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const due = billsDueSoon().slice(0, 3);
  const income = totalIncome();
  const spent = totalSpent();
  const left = leftToSpend();
  return `
  <section class="hero">
    <p class="eyebrow">${escapeHtml(HOUSEHOLD.month)} · ${escapeHtml(HOUSEHOLD.members)}</p>
    <h1>November at a glance</h1>
    <p class="lede">The Riveras have spent ${money(spent)} of ${money(income)} earned this month, and moved ${money(state.savingsMoved)} to savings.</p>
    <div class="closing">
      <span class="closing-label">Left to spend</span>
      <span class="closing-value">${money(left)}</span>
      <span class="closing-note">Two days left in the month — the page closes on the 30th.</span>
    </div>
  </section>
  <section class="stat-strip" aria-label="Month totals">
    <div class="stat"><span class="stat-label">Income</span><span class="stat-value">${money(income)}</span><span class="stat-note">Two salaries, paid Nov 1</span></div>
    <div class="stat"><span class="stat-label">Spent</span><span class="stat-value">${money(spent)}</span><span class="stat-note">${moneyWhole(totalBudgeted())} budgeted · ${CATEGORIES.length} categories</span></div>
    <div class="stat"><span class="stat-label">To savings</span><span class="stat-value">${money(state.savingsMoved)}</span><span class="stat-note">${moneyWhole(SAVINGS_PLAN.monthly)} planned each month</span></div>
    <div class="stat"><span class="stat-label">Budgeted</span><span class="stat-value">${money(totalBudgeted())}</span><span class="stat-note">${money(totalBudgeted() - spent)} left across the plan</span></div>
  </section>
  <div class="two-col">
    <section class="card" aria-label="Where the money went">
      <h2>Where November's money went</h2>
      ${donut(rows, 220)}
      <ul class="legend">${rows.map((r) => `<li><span class="dot" style="background:${r.color}"></span>${escapeHtml(r.name)}<span class="legend-amount">${money(r.spent)}</span></li>`).join('')}</ul>
    </section>
    <section class="card" aria-label="Biggest budgets">
      <h2>Biggest budgets</h2>
      <ul class="budget-list">${topRows.map((r) => budgetBar(r, true)).join('')}</ul>
      <p class="card-link"><a href="#/budgets">See all ${CATEGORIES.length} budgets →</a></p>
    </section>
  </div>
  <div class="two-col">
    <section class="card" aria-label="Recent spending">
      <h2>Recent spending</h2>
      <ul class="tx-list">${recent.map(transactionRow).join('')}</ul>
      <p class="card-link"><a href="#/transactions">All ${state.transactions.length} November transactions →</a></p>
    </section>
    <section class="card" aria-label="Bills coming up">
      <h2>Bills coming up</h2>
      ${due.length === 0 ? '<p class="empty">Every bill is paid. Nothing is due.</p>' : `<ul class="bill-list">${due.map((b) => `<li><span class="bill-name">${escapeHtml(b.name)}</span><span class="bill-due">${b.days === 0 ? 'Due today' : b.days === 1 ? 'Due tomorrow' : 'Due in ' + b.days + ' days'}</span><span class="bill-amount">${money(b.amount)}</span></li>`).join('')}</ul>`}
      <p class="card-link"><a href="#/bills">All bills →</a></p>
      <h2 class="subhead">Notes from the ledger</h2>
      <ul class="tips">${TIPS.map((t) => `<li><strong>${escapeHtml(t.title)}</strong><span>${escapeHtml(t.body)}</span></li>`).join('')}</ul>
    </section>
  </div>`;
}

export function transactionsView(filter) {
  const query = (filter.query || '').trim().toLowerCase();
  const cat = filter.category || 'all';
  let rows = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (cat !== 'all') rows = rows.filter((t) => t.category === cat);
  if (query) rows = rows.filter((t) => t.payee.toLowerCase().includes(query) || categoryById(t.category).name.toLowerCase().includes(query));
  const shownSpent = rows.reduce((s, t) => s + Math.min(0, t.amount), 0) * -1;
  return `
  <section class="hero slim">
    <p class="eyebrow">November 2026</p>
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out, ${state.transactions.length} entries. Add one below and the totals everywhere update at once.</p>
  </section>
  <section class="card">
    <form id="add-tx" class="add-form" action="#/transactions">
      <h2>Add spending</h2>
      <label>What was it for?<input name="payee" type="text" required maxlength="80" placeholder="e.g. Whole Foods Market" autocomplete="off"></label>
      <label>Category<select name="category">${CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === 'groceries' ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}</select></label>
      <label>Amount ($)<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" inputmode="decimal"></label>
      <button type="submit" class="btn">Add to the ledger</button>
      <p class="form-note" id="add-tx-note" role="status"></p>
    </form>
  </section>
  <section class="card">
    <div class="filter-row">
      <label>Category <select id="filter-category">${['all', ...CATEGORIES.map((c) => c.id)].map((id) => `<option value="${id}" ${id === cat ? 'selected' : ''}>${id === 'all' ? 'All categories' : escapeHtml(categoryById(id).name)}</option>`).join('')}</select></label>
      <label>Search <input id="filter-query" type="search" value="${escapeHtml(filter.query || '')}" placeholder="Payee or category" autocomplete="off"></label>
      <span class="filter-count">${rows.length} shown · ${money(shownSpent)} spent</span>
    </div>
    ${rows.length === 0 ? '<p class="empty">Nothing matches. Clear the search or pick another category.</p>' : `<ul class="tx-list">${rows.map(transactionRow).join('')}</ul>`}
  </section>`;
}

export function budgetsView() {
  const rows = budgetRows();
  const totalSpentAll = totalSpent();
  const totalBud = totalBudgeted();
  return `
  <section class="hero slim">
    <p class="eyebrow">November 2026</p>
    <h1>Budgets</h1>
    <p class="lede">${money(totalSpentAll)} spent of ${money(totalBud)} budgeted — ${Math.round((totalSpentAll / totalBud) * 100)}% of the month's plan. Change a budget below and it sticks.</p>
  </section>
  <section class="card">
    <ul class="budget-list full">${rows.map((r) => `<li class="budget-row">
      <div class="budget-head"><span class="dot" style="background:${r.color}"></span><span class="budget-name">${escapeHtml(r.name)}</span><span class="budget-amounts">${money(r.spent)} of ${money(r.budget)}</span></div>
      <div class="bar"><span class="bar-fill ${r.pct > 100 ? 'over' : r.pct > 85 ? 'warm' : 'ok'}" style="width:${Math.min(100, r.pct).toFixed(1)}%"></span></div>
      <div class="budget-foot"><span>${r.pct.toFixed(0)}% used</span><span>${r.left >= 0 ? money(r.left) + ' left' : money(r.left * -1) + ' over'}</span></div>
      <form class="budget-edit" data-category="${r.id}"><label>Monthly budget $<input type="number" min="0" step="1" value="${r.budget}" required></label><button type="submit" class="btn small">Save</button></form>
    </li>`).join('')}</ul>
  </section>
  <section class="card">
    <h2>How the plan is built</h2>
    <p>Budgets are set on the 1st of the month, from last month's real spending plus what the month ahead holds. Housing is fixed; groceries flex with the weeks; fun money is capped so the savings transfer always goes out first. A category over 85% turns amber, over 100% turns red — utilities crossed the line this month, and the ledger says why.</p>
  </section>`;
}

export function goalsView() {
  return `
  <section class="hero slim">
    <p class="eyebrow">Saving for what's next</p>
    <h1>Goals</h1>
    <p class="lede">Three things the family is saving for. Add to any goal and the bar moves — the money itself moves on payday, $1,200 a month, split by the plan below.</p>
  </section>
  <div class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.min(100, (g.saved / g.target) * 100);
      return `<section class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="goal-note">${escapeHtml(g.note)}</p>
      <div class="goal-amounts"><span class="goal-saved">${money(g.saved)}</span><span class="goal-target">of ${money(g.target)}</span></div>
      <div class="bar big"><span class="bar-fill ok" style="width:${pct.toFixed(1)}%"></span></div>
      <p class="goal-pct">${pct.toFixed(0)}% there · ${money(g.target - g.saved)} to go</p>
      <form class="goal-add" data-goal="${g.id}"><label>Add $<input type="number" min="1" step="1" placeholder="25" required></label><button type="submit" class="btn small">Add to goal</button></form>
    </section>`;
    }).join('')}
  </div>
  <section class="card">
    <h2>The savings plan</h2>
    <p>On the 1st, $1,200 leaves the checking account before anything else is spent: $700 to the emergency fund, $300 to the holiday, $200 to the bikes. At that pace the emergency fund is full by March, the bikes by January, and the coast trip is booked in May.</p>
  </section>`;
}

export function billsView() {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const billItem = (b) => `<li class="bill-row ${b.paid ? 'paid' : ''}">
    <label class="bill-check"><input type="checkbox" data-bill="${b.id}" ${b.paid ? 'checked' : ''}><span class="bill-name">${escapeHtml(b.name)}</span></label>
    <span class="bill-meta">${escapeHtml(b.recurring)} · due ${shortDate(b.due)}</span>
    <span class="bill-amount">${money(b.amount)}</span>
  </li>`;
  return `
  <section class="hero slim">
    <p class="eyebrow">November 2026 · recurring bills</p>
    <h1>Bills</h1>
    <p class="lede">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} still to pay, ${money(unpaidTotal)} in all. Tick one when it is paid and it moves down the list.</p>
  </section>
  <section class="card">
    <h2>Still to pay</h2>
    ${unpaid.length === 0 ? '<p class="empty">Every bill is paid. Nothing is due.</p>' : `<ul class="bill-list full">${unpaid.map(billItem).join('')}</ul>`}
  </section>
  <section class="card">
    <h2>Paid this month</h2>
    <ul class="bill-list full">${paid.map(billItem).join('')}</ul>
  </section>`;
}

export function reportsView() {
  const history = monthHistory();
  const rows = budgetRows().slice().sort((a, b) => b.spent - a.spent);
  const spent = totalSpent();
  const avg = history.reduce((s, h) => s + h.spent, 0) / history.length;
  return `
  <section class="hero slim">
    <p class="eyebrow">Six months of the ledger</p>
    <h1>Reports</h1>
    <p class="lede">November cost ${money(spent)} — ${spent > avg ? money(spent - avg) + ' above' : money(avg - spent) + ' below'} the six-month average of ${money(avg)}. August was the dearest month: back-to-school week.</p>
  </section>
  <section class="card">
    <h2>Spending by month</h2>
    ${monthBars(history, 640, 260)}
  </section>
  <div class="two-col">
    <section class="card">
      <h2>November by category</h2>
      <table class="report-table">
        <thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th>Left</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td><span class="dot" style="background:${r.color}"></span> ${escapeHtml(r.name)}</td><td>${money(r.budget)}</td><td>${money(r.spent)}</td><td class="${r.left < 0 ? 'over-text' : ''}">${money(r.left)}</td></tr>`).join('')}</tbody>
        <tfoot><tr><td>Total</td><td>${money(totalBudgeted())}</td><td>${money(spent)}</td><td>${money(totalBudgeted() - spent)}</td></tr></tfoot>
      </table>
    </section>
    <section class="card">
      <h2>What the numbers say</h2>
      <ul class="tips">${TIPS.map((t) => `<li><strong>${escapeHtml(t.title)}</strong><span>${escapeHtml(t.body)}</span></li>`).join('')}</ul>
      <p>November's pattern is the household's usual one: housing fixed, groceries the swing category, and the fun budget spent on one family night out rather than many small ones. The plan for December is to hold groceries to $700 and put the difference toward the holiday goal.</p>
    </section>
  </div>`;
}
