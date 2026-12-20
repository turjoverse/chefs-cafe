"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CreditCard,
  Package,
  Receipt,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { computeFinancials } from "@/lib/finance";
import { cn, formatBDT } from "@/lib/utils";
import type { DishCategory } from "@/types";

interface AdminOverviewPanelProps {
  onNavigateTab: (tab: "orders" | "menu" | "employees" | "expenses") => void;
}

export function AdminOverviewPanel({ onNavigateTab }: AdminOverviewPanelProps) {
  const { orders, menuItems, employees, expenses } = useCafe();

  const metrics = useMemo(() => {
    // One shared definition of income/expenses keeps this tab and the
    // Profit & Loss tab in agreement (income = Completed orders only).
    const fin = computeFinancials(orders, employees, expenses);
    const completedOrders = orders.filter((o) => o.status === "Completed");
    const grossRevenue = fin.totalIncome;
    const subtotalSales = fin.foodSales;
    const vatCollected = fin.vatCollected;
    const deliveryCollected = fin.deliveryCollected;

    const totalPayroll = fin.totalSalaries;
    const paidPayroll = fin.paidSalaries;
    const unpaidPayroll = fin.pendingSalaries;
    const unpaidCount = fin.pendingSalaryCount;

    const totalExpenses = fin.operationalExpenses;
    const totalOutflow = fin.totalExpenses;
    const netPosition = fin.netProfit;

    const categorySales: Record<DishCategory, number> = {
      "Biryani & Platters": 0,
      "Fast Food": 0,
      Pizza: 0,
      Beverages: 0,
    };

    for (const order of completedOrders) {
      for (const item of order.items) {
        const cat = item.menuItem.category;
        categorySales[cat] = (categorySales[cat] ?? 0) + item.lineTotal;
      }
    }

    const paymentSales = {
      mfs: completedOrders
        .filter((o) => o.payment.method === "mfs")
        .reduce((s, o) => s + o.pricing.total, 0),
      card: completedOrders
        .filter((o) => o.payment.method === "card")
        .reduce((s, o) => s + o.pricing.total, 0),
      cod: completedOrders
        .filter((o) => o.payment.method === "cod")
        .reduce((s, o) => s + o.pricing.total, 0),
    };

    const lowStockItems = menuItems.filter(
      (m) => !m.inStock || m.stockQty <= (m.lowStockThreshold ?? 8)
    );
    const totalStockUnits = menuItems.reduce((s, m) => s + m.stockQty, 0);

    return {
      grossRevenue,
      subtotalSales,
      vatCollected,
      deliveryCollected,
      totalPayroll,
      paidPayroll,
      unpaidPayroll,
      unpaidCount,
      totalExpenses,
      totalOutflow,
      netPosition,
      categorySales,
      paymentSales,
      lowStockItems,
      totalStockUnits,
    };
  }, [orders, menuItems, employees, expenses]);

  const maxCategorySale = Math.max(
    1,
    ...Object.values(metrics.categorySales)
  );

  return (
    <div className="space-y-6">
      {/* Primary Business Ledger Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Total Income
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-amber-400">
            {formatBDT(metrics.grossRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            {orders.filter((o) => o.status === "Completed").length} completed orders •
            Food {formatBDT(metrics.subtotalSales)}
          </p>
        </div>

        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Operating Expenses
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Receipt className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#faf6f0]">
            {formatBDT(metrics.totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            {expenses.length} recorded entries (supplies, rent, bills)
          </p>
        </div>

        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Monthly Staff Payroll
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#faf6f0]">
            {formatBDT(metrics.totalPayroll)}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            Paid {formatBDT(metrics.paidPayroll)} • Due{" "}
            <span className="text-amber-300 font-semibold">
              {formatBDT(metrics.unpaidPayroll)}
            </span>
          </p>
        </div>

        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Stock Units Available
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Package className="h-4.5 w-4.5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#faf6f0]">
            {metrics.totalStockUnits}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            Across {menuItems.length} dishes •{" "}
            <span
              className={cn(
                "font-semibold",
                metrics.lowStockItems.length > 0
                  ? "text-amber-300"
                  : "text-emerald-300"
              )}
            >
              {metrics.lowStockItems.length} low/out
            </span>
          </p>
        </div>
      </div>

      {/* Profit / Loss Summary Strip */}
      <div className="warm-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#faf6f0]">
              <Wallet className="h-5 w-5 text-amber-400" />
              Profit &amp; Loss snapshot
            </h2>
            <p className="mt-1 text-xs text-[#9e8f7d]">
              Completed-order income minus all staff salaries and operating
              expenses.
            </p>
          </div>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5",
              metrics.netPosition >= 0
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-300"
                : "border-rose-500/35 bg-rose-500/12 text-rose-300"
            )}
          >
            {metrics.netPosition >= 0 ? (
              <TrendingUp className="h-5 w-5" />
            ) : (
              <TrendingDown className="h-5 w-5" />
            )}
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider opacity-80">
                {metrics.netPosition >= 0 ? "Net profit" : "Net loss"}
              </span>
              <span className="text-lg font-extrabold">
                {metrics.netPosition >= 0 ? "+" : "−"}
                {formatBDT(Math.abs(metrics.netPosition))}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
            <span className="block text-[11px] text-[#9e8f7d]">Food Sales</span>
            <span className="mt-1 block text-base font-bold text-[#faf6f0]">
              {formatBDT(metrics.subtotalSales)}
            </span>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
            <span className="block text-[11px] text-[#9e8f7d]">
              VAT Collected (5%)
            </span>
            <span className="mt-1 block text-base font-bold text-[#faf6f0]">
              {formatBDT(metrics.vatCollected)}
            </span>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
            <span className="block text-[11px] text-[#9e8f7d]">
              Delivery Fees
            </span>
            <span className="mt-1 block text-base font-bold text-[#faf6f0]">
              {formatBDT(metrics.deliveryCollected)}
            </span>
          </div>
          <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
            <span className="block text-[11px] text-[#9e8f7d]">
              Salaries + Expenses
            </span>
            <span className="mt-1 block text-base font-bold text-rose-300">
              {formatBDT(metrics.totalOutflow)}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue by Category */}
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
            Sales by Category
          </h3>
          <p className="mt-0.5 text-xs text-[#9e8f7d]">
            Itemized food revenue across the beef-free menu
          </p>

          <div className="mt-5 space-y-4">
            {(
              Object.entries(metrics.categorySales) as [DishCategory, number][]
            )
              .sort((a, b) => b[1] - a[1])
              .map(([category, amount]) => {
                const widthPct = Math.round((amount / maxCategorySale) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#f4ebe0]">
                        {category}
                      </span>
                      <span className="font-bold text-amber-400">
                        {formatBDT(amount)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-700"
                        style={{ width: `${Math.max(amount > 0 ? 6 : 0, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Payment Method Breakdown */}
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
            Payment Channel Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-[#9e8f7d]">
            Gross revenue split across MFS, Card, and Cash on Delivery
          </p>

          <div className="mt-5 space-y-3.5">
            {[
              {
                label: "Online / MFS (bKash, Nagad, Rocket)",
                value: metrics.paymentSales.mfs,
                icon: Smartphone,
                color: "text-pink-400",
                bar: "from-pink-500 to-rose-400",
              },
              {
                label: "Card Payment (Visa / Mastercard)",
                value: metrics.paymentSales.card,
                icon: CreditCard,
                color: "text-sky-400",
                bar: "from-sky-500 to-cyan-400",
              },
              {
                label: "Cash on Delivery / Counter",
                value: metrics.paymentSales.cod,
                icon: Banknote,
                color: "text-emerald-400",
                bar: "from-emerald-500 to-teal-400",
              },
            ].map((row) => {
              const Icon = row.icon;
              const pct =
                metrics.grossRevenue > 0
                  ? Math.round((row.value / metrics.grossRevenue) * 100)
                  : 0;
              return (
                <div
                  key={row.label}
                  className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-semibold text-[#f4ebe0]">
                      <Icon className={cn("h-4 w-4 shrink-0", row.color)} />
                      {row.label}
                    </span>
                    <span className="shrink-0 font-bold text-[#faf6f0]">
                      {formatBDT(row.value)}{" "}
                      <span className="text-[#8a7c6b]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/8">
                    <div
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r transition-all duration-700",
                        row.bar
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actionable Alerts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low Stock Alert */}
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#faf6f0]">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              Low Stock Alerts
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("menu")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              <span>Manage Stock</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {metrics.lowStockItems.length === 0 ? (
            <p className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
              All dishes are well stocked!
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {metrics.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-[#120e0a] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-semibold text-[#faf6f0]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#9e8f7d]">
                      {item.category}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
                      !item.inStock || item.stockQty === 0
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                    )}
                  >
                    {!item.inStock || item.stockQty === 0
                      ? "Out of Stock"
                      : `${item.stockQty} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Salaries Alert */}
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#faf6f0]">
              <Users className="h-5 w-5 text-sky-400" />
              Pending Employee Salaries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("employees")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              <span>Open Payroll</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {metrics.unpaidCount === 0 ? (
            <p className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
              All {employees.length} staff salaries have been paid this month!
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {employees
                .filter((e) => e.salaryStatus === "Pending")
                .slice(0, 4)
                .map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#120e0a] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-semibold text-[#faf6f0]">
                        {emp.name}
                      </p>
                      <p className="text-[11px] text-[#9e8f7d]">
                        {emp.role} • {emp.shift}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-amber-400">
                      {formatBDT(emp.monthlySalary)}
                    </span>
                  </div>
                ))}
              {metrics.unpaidCount > 4 && (
                <p className="text-center text-[11px] text-[#9e8f7d]">
                  + {metrics.unpaidCount - 4} more unpaid employee(s)
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
