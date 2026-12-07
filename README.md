# Orbixedge CRM

A customer & order manager for small retail businesses — customer book, orders
with partial payments and dues, and automatic follow-ups. Built by Orbixedge
(Week 1 of the December product launch).

**Demo product — sample data.** All customers, orders and amounts are
fictional demo data. Data lives in the browser's localStorage; there is no
backend.

## Screenshots

![Dashboard — desktop](screenshot-dashboard.png)

![Dashboard — mobile](screenshot-mobile.png)

## Try it

Run it locally with the commands below. Everything works in the browser —
add customers, create orders, record partial payments and watch the
follow-ups list update. To start again from the original seed, use
**Settings → Reset demo data**.

## Demo data

The app ships with seed data: 12 fictional customers and 20 orders for a
Pakistani retail shop, with PKR amounts. Seed dates are generated relative
to "today", so dues and follow-ups always have something realistic to show.
Everything you add or change is stored in your browser's localStorage;
**Settings → Reset demo data** restores the original seed at any time. No
customer, order or amount in this build is real.

## Run it

```bash
npm install
npm run dev      # dev server (http://localhost:5173)
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Features

- **Dashboard** — total customers, orders, revenue collected, amount still
  owed, follow-ups due today, recent orders.
- **Customers** — search, add / edit / delete, and a detail view with order
  history, total spent and amount owed per customer.
- **Orders** — create orders (customer, items, amount, paid amount, status),
  status flow Pending → Delivered → Paid, plus a Record Payment action for
  partial payments.
- **Follow-ups** — customers with dues or no order in 30+ days, with a
  "Mark reminded" toggle.
- **Settings** — data summary and a Reset demo data button.

## Stack

Vite + React + TypeScript, localStorage persistence, seed data module with
realistic Pakistani retail data (PKR amounts; seed dates are generated
relative to today so dues/follow-ups always show). Design follows the
Orbixedge theme: navy gradient `#071126 → #0D2247`, cyan `#40BAEE`,
Space Grotesk + Inter type, subtle blueprint grid.
