// Seed data for The Hearth Ledger — the Rivera household's November 2026 budget.
// Every figure is the household's own record: income, budgets, transactions,
// recurring bills, savings goals and six months of spending history.

export const HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya & Tom, with Leo (9) and June (6)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
};

export const INCOME = [
  { id: 'inc-1', date: '2026-11-01', source: "Maya's salary — Northside Clinic", amount: 4600 },
  { id: 'inc-2', date: '2026-11-01', source: "Tom's salary — Harbor Logistics", amount: 3250 },
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2e6b4f', budget: 1850 },
  { id: 'groceries', name: 'Groceries', color: '#c96f3f', budget: 780 },
  { id: 'utilities', name: 'Utilities', color: '#d9a441', budget: 340 },
  { id: 'transport', name: 'Transport', color: '#4a7fa5', budget: 420 },
  { id: 'dining', name: 'Dining out', color: '#b0578d', budget: 240 },
  { id: 'kids', name: 'Kids & school', color: '#6a8caf', budget: 380 },
  { id: 'health', name: 'Health', color: '#5a9e6f', budget: 260 },
  { id: 'fun', name: 'Fun & streaming', color: '#8a6fc0', budget: 180 },
  { id: 'clothing', name: 'Clothing', color: '#a0855b', budget: 120 },
];

export const SAVINGS_PLAN = { id: 'savings', name: 'Savings', color: '#2e6b4f', monthly: 1200 };

// November 2026 transactions. Positive amounts are money in, negative are money out.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', payee: 'Harbor Apartments — rent', category: 'housing', amount: -1850.0 },
  { id: 't02', date: '2026-11-02', payee: 'Whole Foods Market', category: 'groceries', amount: -96.4 },
  { id: 't03', date: '2026-11-02', payee: 'Shell — Maple Ave', category: 'transport', amount: -42.1 },
  { id: 't04', date: '2026-11-03', payee: 'Netflix', category: 'fun', amount: -15.49 },
  { id: 't05', date: '2026-11-04', payee: "Trader Joe's", category: 'groceries', amount: -78.25 },
  { id: 't06', date: '2026-11-05', payee: 'City Gym — family plan', category: 'health', amount: -39.0 },
  { id: 't07', date: '2026-11-06', payee: 'Chipotle', category: 'dining', amount: -34.6 },
  { id: 't08', date: '2026-11-07', payee: 'Target — school supplies', category: 'kids', amount: -52.3 },
  { id: 't09', date: '2026-11-08', payee: 'Costco', category: 'groceries', amount: -112.8 },
  { id: 't10', date: '2026-11-09', payee: 'Uber', category: 'transport', amount: -18.75 },
  { id: 't11', date: '2026-11-10', payee: 'CVS Pharmacy', category: 'health', amount: -24.6 },
  { id: 't12', date: '2026-11-11', payee: 'City Power — electric', category: 'utilities', amount: -128.4 },
  { id: 't13', date: '2026-11-12', payee: 'Whole Foods Market', category: 'groceries', amount: -88.15 },
  { id: 't14', date: '2026-11-13', payee: 'Olive Garden — family dinner', category: 'dining', amount: -56.8 },
  { id: 't15', date: '2026-11-14', payee: 'Bookshop — June’s birthday books', category: 'fun', amount: -41.99 },
  { id: 't16', date: '2026-11-15', payee: 'City Water', category: 'utilities', amount: -64.2 },
  { id: 't17', date: '2026-11-16', payee: "Trader Joe's", category: 'groceries', amount: -71.5 },
  { id: 't18', date: '2026-11-17', payee: 'Shell — Maple Ave', category: 'transport', amount: -38.9 },
  { id: 't19', date: '2026-11-18', payee: 'Northlink Internet', category: 'utilities', amount: -79.99 },
  { id: 't20', date: '2026-11-19', payee: 'Old Navy — winter coats', category: 'clothing', amount: -64.0 },
  { id: 't21', date: '2026-11-20', payee: 'Costco', category: 'groceries', amount: -98.45 },
  { id: 't22', date: '2026-11-21', payee: 'Piano lessons — Leo', category: 'kids', amount: -120.0 },
  { id: 't23', date: '2026-11-22', payee: 'SafeDrive car insurance', category: 'transport', amount: -96.0 },
  { id: 't24', date: '2026-11-23', payee: 'CVS Pharmacy', category: 'health', amount: -18.3 },
  { id: 't25', date: '2026-11-24', payee: 'Whole Foods Market', category: 'groceries', amount: -92.6 },
  { id: 't26', date: '2026-11-25', payee: 'Northlink Mobile', category: 'utilities', amount: -85.0 },
  { id: 't27', date: '2026-11-26', payee: 'Thanksgiving groceries', category: 'groceries', amount: -64.3 },
  { id: 't28', date: '2026-11-27', payee: 'Riverside Cinema — movie night', category: 'fun', amount: -42.0 },
  { id: 't29', date: '2026-11-28', payee: 'Farmers market', category: 'groceries', amount: -38.75 },
];

export const BILLS = [
  { id: 'b01', name: 'Rent — Harbor Apartments', amount: 1850.0, due: '2026-11-01', paid: true, recurring: 'Monthly' },
  { id: 'b02', name: 'City Gym — family plan', amount: 39.0, due: '2026-11-05', paid: true, recurring: 'Monthly' },
  { id: 'b03', name: 'City Power — electric', amount: 128.4, due: '2026-11-12', paid: true, recurring: 'Monthly' },
  { id: 'b04', name: 'City Water', amount: 64.2, due: '2026-11-15', paid: true, recurring: 'Monthly' },
  { id: 'b05', name: 'Northlink Internet', amount: 79.99, due: '2026-11-18', paid: true, recurring: 'Monthly' },
  { id: 'b06', name: 'SafeDrive car insurance', amount: 96.0, due: '2026-11-22', paid: true, recurring: 'Monthly' },
  { id: 'b07', name: 'Northlink Mobile', amount: 85.0, due: '2026-11-25', paid: true, recurring: 'Monthly' },
  { id: 'b08', name: 'Harbor Credit Card', amount: 312.4, due: '2026-11-28', paid: false, recurring: 'Monthly' },
  { id: 'b09', name: 'Streaming bundle', amount: 22.99, due: '2026-12-01', paid: false, recurring: 'Monthly' },
  { id: 'b10', name: 'Piano lessons — Leo', amount: 120.0, due: '2026-12-03', paid: false, recurring: 'Monthly' },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Three months of essentials, for peace of mind', saved: 4150, target: 6000 },
  { id: 'g2', name: 'Summer holiday — coast trip', note: 'A week by the sea with the kids', saved: 980, target: 2400 },
  { id: 'g3', name: 'New bikes for Leo & June', note: 'Two bikes, helmets and lights', saved: 210, target: 600 },
];

export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', spent: 3480 },
  { month: 'Jul 2026', spent: 3610 },
  { month: 'Aug 2026', spent: 3920 },
  { month: 'Sep 2026', spent: 3540 },
  { month: 'Oct 2026', spent: 3690 },
  { month: 'Nov 2026', spent: 3654 },
];

export const TIPS = [
  {
    title: 'Groceries are 95% of budget',
    body: 'Thanksgiving week pushed groceries to $741 of the $780 budget. The December shop can lean on the freezer and the pantry list before anything new is bought.',
  },
  {
    title: 'Utilities ran $18 over',
    body: 'The electric bill came in higher than October. Shorter showers and the draft stopper by the back door are the two cheapest fixes.',
  },
  {
    title: 'Savings are on track',
    body: '$1,200 went to savings on the 1st, as planned. At this pace the emergency fund is full by March.',
  },
];
