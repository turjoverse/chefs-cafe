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

- **Admin / Kitchen Dashboard (`/admin`)**
  - KPI overview: Total Orders, Total Revenue (`৳`), Active Orders, and In-Stock Menu Items.
  - Instant order status dropdown & one-click advance button.
  - "Add New Menu Item" form with quick Unsplash image presets.
  - One-click **In Stock / Out of Stock** toggle that immediately updates the customer menu.
  - Reset Demo Data action to restore the default catalog and sample orders.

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
