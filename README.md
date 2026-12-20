# Chefs Cafe — Beef-Free Restaurant Management System

A modern, mobile-first Restaurant Management System tailored for Bangladesh, built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Lucide React**.

Designed to deploy out-of-the-box on **Vercel** with zero API keys required — all menu data, cart items, and live orders persist in `localStorage` with real-time cross-tab synchronization via React Context.

> **100% Beef-Free Kitchen:** Strictly Mutton, Chicken, Pizza, and Beverages.

## Features

- **Customer Frontend (`/`)**
  - Warm dark & amber theme with smooth micro-animations and responsive Unsplash photography (with graceful fallback).
  - Live category filter pills (`All`, `Biryani & Platters`, `Fast Food`, `Pizza`, `Beverages`), search bar, and price sorting.
  - **Add-on Customization Modal**: Select optional extras (`Extra Cheese +৳40`, `Garlic Mayo Sauce +৳30`, `Boiled Egg +৳30`, `Regular French Fries +৳120`, `Soft Drinks 250ml +৳40`), adjust quantity, and add a cooking note.
  - **Cart Drawer & Checkout**: Itemized add-ons, subtotal, **5% VAT**, **৳60** flat delivery fee, and BDT (`৳`) total.
  - **Payment Options**: Cash on Delivery / Counter, Card Payment (demo inputs), and Online / MFS (`bKash` / `Nagad` / `Rocket` demo interface with `TrxID`).
  - Automatic Order ID generation (e.g., `CC-1045`) redirecting to live tracking.

- **Live Order Tracking (`/track`)**
  - Lookup any order by Order ID or click recent order pills.
  - Visual 4-step progress tracker: `Order Placed` → `Preparing in Kitchen` → `Ready / Out for Delivery` → `Completed`.
  - Automatically syncs across browser tabs when updated from the Admin Dashboard.

- **Responsive everywhere** — Mobile (320–640px), Tablet (641–1024px), Desktop (1025px+)
  - Menu grid: 1 → 2 → 3 → 4 columns, horizontally scrollable category pills, slide-over navigation drawer on mobile/tablet.
  - Modals are bottom sheets on phones; tables become cards on mobile and scrollable tables on tablet/desktop.
  - Every button, select and input has a ≥44px touch target and 16px text on phones (no iOS zoom).

- **Staff Portal (`/login`, `/staff`, `/admin`)**
  - Customers never see staff links in the navbar. A subtle **Staff Portal** link lives in the footer.
  - Demo auth uses React Context + LocalStorage. `/staff` and `/admin` are guarded; signed-out users go to `/login`.
  - **Kitchen Staff** (`/staff`): live orders queue (oldest first), cooking notes, and status updates
    (`Order Placed` → `Preparing in Kitchen` → `Ready / Out for Delivery` → `Completed`). No prices, revenue, salaries, expenses or menu editing.
    Opening `/admin` redirects back to `/staff` with an **Access Denied** toast.
  - **Admin / Owner** (`/admin`): everything staff can do, plus menu management (add / edit / delete, In Stock / Out of Stock),
    staff salaries (add / edit / delete, Paid / Pending) and operational expenses (rent, ingredients/grocery, utility bills, delivery/packaging).
  - **Profit & Loss** tab: Total Income (completed orders), Total Expenses (salaries + operational), Net Profit / Loss
    (green / red) with a live breakdown chart, all in BDT (`৳`).

### Demo credentials

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Kitchen Staff | `staff@chefscafe.com` | `staff123` | `/staff` |
| Admin / Owner | `admin@chefscafe.com` | `admin123` | `/admin` |

> These credentials live in the client bundle and are for demos only. Replace them with a real backend session
> (and server-side role checks) before using this for a real cafe.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production (Vercel)

```bash
npm run build
npm start
```

Push the repository to GitHub and import it into Vercel — no environment variables are required.
