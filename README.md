# Pennywise: Expense Tracker

A personal finance tracker built with React 19, Vite and React Router. All data stays in the browser (localStorage). No backend, no accounts, nothing leaves the device.

![Dashboard](docs/dashboard.png)

## Pages

| Route | Page | What it does |
| --- | --- | --- |
| `#/` | Dashboard | Month summary (spent, income, net), spending by category, recent items, budget alerts, empty state with sample data |
| `#/transactions` | Transactions | Search, category and type filters, four sort orders, edit, delete, CSV export |
| `#/add`, `#/edit/:id` | Add / edit | Validated form for expenses and income, date, note |
| `#/budgets` | Budgets | Monthly limit per category with ok / warning (80%) / over states |
| `#/categories` | Categories | Add custom categories with colors, usage counts, safe delete |
| `#/reports` | Reports | Six-month income vs spending chart and a category donut chart (SVG, no chart library) |
| `#/recurring` | Recurring | Weekly or monthly rules, pause and resume, apply due items |
| `#/settings` | Settings | Currency, light and dark theme, JSON backup export and import, sample data, delete all |

![Reports](docs/reports.png)

## Run it

```bash
npm install
npm run dev      # development server
npm test         # Vitest + Testing Library
npm run build    # production build in dist/
```

## Project structure

```
src/
  main.jsx            entry point
  App.jsx             shell (sidebar) and routes (HashRouter)
  store.jsx           React context store, persisted to localStorage
  utils.js            pure helpers: totals, budgets, recurring dates, CSV, validation
  pages/              one file per page
  index.css           design tokens, light and dark themes, responsive layout
  App.test.jsx        unit tests for helpers and page tests
```

## Design notes

- Hash routing, so it works on any static host without rewrite rules.
- State lives in one reducer-style store and is written to `localStorage` on every change.
- Money formatting uses `Intl` with the selected currency.
- Responsive: the sidebar becomes a horizontal menu on small screens.

![Mobile](docs/mobile.png)

## Tech stack

React 19, React Router 7, Vite, Vitest, Testing Library, oxlint.
