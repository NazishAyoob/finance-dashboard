# Finflow — Finance Dashboard

A clean, interactive personal finance dashboard built with React. Tracks income, expenses, and spending patterns with role-based UI and local persistence.

---

## Quick Start

```bash
cd finance-dashboard
npm install
npm start
```

Opens at `http://localhost:3000`

---

## Project Structure

```
src/
├── components/
│   ├── DashboardPage.js       # Main overview layout
│   ├── TransactionsPage.js    # Full transaction list with filters
│   ├── InsightsPage.js        # Analytics and spending breakdown
│   ├── SummaryCards.js        # Balance / income / expense cards
│   ├── TrendChart.js          # 6-month cash flow area+bar chart
│   ├── SpendingBreakdown.js   # Donut chart + category legend
│   ├── RecentTransactions.js  # Latest 8 transactions preview
│   ├── TransactionModal.js    # Add / edit transaction form
│   ├── Sidebar.js             # Navigation + role indicator
│   └── Topbar.js              # Page header + role switcher + theme
├── context/
│   └── AppContext.js          # useReducer-based global state
├── data/
│   └── transactions.js        # Mock data generator (6 months)
├── utils/
│   └── dataUtils.js           # Filtering, sorting, aggregation helpers
├── App.js
├── index.js
└── index.css                  # Design tokens, CSS variables, all styles
```

---

## Features

### Dashboard Overview
- **Summary cards** — Net Balance, This Month's Income, This Month's Expenses with MoM % change
- **Cash Flow Trend** — 6-month area + bar combo chart (recharts)
- **Spending Breakdown** — Donut chart + ranked category list with percentage bars
- **Recent Transactions** — Last 8 with quick-view to full list

### Transactions
- Full sortable table (date, amount, type)
- Search by merchant or category
- Filter by category, type (income/expense), date range
- CSV export
- Admin: inline edit and delete per row

### Insights
- Top spending category this month
- Savings rate with animated SVG ring gauge
- Month-over-month expense and income change
- Monthly income vs expense grouped bar chart
- Full category breakdown table with distribution bars

### Role-Based UI
Switch roles via the dropdown in the topbar or sidebar toggle:

| Feature | Viewer | Admin |
|---|---|---|
| View dashboard | ✓ | ✓ |
| View transactions | ✓ | ✓ |
| Add transaction | — | ✓ |
| Edit transaction | — | ✓ |
| Delete transaction | — | ✓ |

### State Management
Global state via React `useReducer` + Context API:
- `transactions` — full array, mutated by add/edit/delete
- `role` — viewer or admin
- `darkMode` — light/dark theme
- `filters` — search, category, type, dateRange
- `sortBy` — field + direction
- `modalOpen` / `editingTxn` — modal state

### Persistence
All transactions, role preference, and theme are saved to `localStorage` and restored on reload.

### Other
- Dark / light theme with CSS variables — zero flash on reload
- Responsive layout (sidebar collapses on mobile)
- Export transactions as CSV
- Empty state handling throughout
- 6 months of realistic mock data generated on first load (Indian merchants, ₹ amounts)

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | React 18 | Hooks, Context, easy state |
| Charts | Recharts | Composable, responsive |
| Styling | Plain CSS + Variables | No extra deps, full control |
| Fonts | DM Serif Display + DM Sans | Editorial feel, pairs beautifully |
| Date utils | date-fns | Lightweight, tree-shakeable |
| State | useReducer + Context | Sufficient for this scope, no boilerplate |
| Persistence | localStorage | Simple, no backend needed |

---

## Design Decisions

- **DM Serif Display** for headings gives a financial/editorial character rather than the usual tech-dashboard look
- **CSS custom properties** for theming means instant dark/light switch with no FOUC
- **Accent color `#7c6af7`** (soft violet) chosen to feel modern without the cliché purple-gradient AI aesthetic
- **Compact sidebar** — navigation + role indicator in one glance, no nested menus needed for this scope
- Charts use a **composed approach** (area + bar on the same chart) to show both income trend and expense volume simultaneously

---

## Assumptions

- Currency is INR (Indian Rupees) — easily changed in `formatCurrency` util
- Mock data covers 6 months with realistic category distribution
- No authentication — role switch is a UI demo as specified
- No backend — all data is client-side with localStorage persistence
