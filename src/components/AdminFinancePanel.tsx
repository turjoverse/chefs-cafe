"use client";

import React, { useMemo } from "react";
import {
  ArrowRight,
  Banknote,
  Receipt,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { EXPENSE_CATEGORY_LABELS } from "@/data/initialData";
import { useCafe } from "@/context/CafeContext";
import { computeFinancials } from "@/lib/finance";
import { cn, formatBDT } from "@/lib/utils";
import type { ExpenseCategory } from "@/types";

interface AdminFinancePanelProps {
  onNavigateTab: (tab: "employees" | "expenses" | "orders") => void;
}

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

export function AdminFinancePanel({ onNavigateTab }: AdminFinancePanelProps) {
  const { orders, employees, expenses } = useCafe();

  const fin = useMemo(
    () => computeFinancials(orders, employees, expenses),
    [orders, employees, expenses]
  );

  const chartMax = Math.max(1, fin.totalIncome, fin.totalExpenses);
  const categoryRows = (
    Object.entries(fin.expensesByCategory) as [ExpenseCategory, number][]
  )
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1]);

  const profitLabel = fin.isProfit ? "Net Profit" : "Net Loss";
  const margin = pct(Math.abs(fin.netProfit), fin.totalIncome);

  const bars = [
    {
      label: "Total Income",
      value: fin.totalIncome,
      bar: "from-emerald-500 to-teal-400",
      text: "text-emerald-300",
    },
    {
      label: "Staff Salaries",
      value: fin.totalSalaries,
      bar: "from-sky-500 to-cyan-400",
      text: "text-sky-300",
    },
    {
      label: "Operational Expenses",
      value: fin.operationalExpenses,
      bar: "from-rose-500 to-orange-400",
      text: "text-rose-300",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Headline cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#9e8f7d]">
              Total Income
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Banknote className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 break-words text-3xl font-extrabold text-emerald-300">
            {formatBDT(fin.totalIncome)}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            From {fin.completedOrders} completed order
            {fin.completedOrders === 1 ? "" : "s"}
          </p>
        </div>

        <div className="warm-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#9e8f7d]">
              Total Expenses
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Receipt className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 break-words text-3xl font-extrabold text-[#faf6f0]">
            {formatBDT(fin.totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-[#8a7c6b]">
            Salaries {formatBDT(fin.totalSalaries)} + operational{" "}
            {formatBDT(fin.operationalExpenses)}
          </p>
        </div>

        <div
          className={cn(
            "rounded-2xl border p-5",
            fin.isProfit
              ? "border-emerald-500/40 bg-emerald-500/10"
              : "border-rose-500/40 bg-rose-500/10"
          )}
          aria-live="polite"
        >
          <div className="flex items-center justify-between">
            <span
              className={cn(
                "text-xs font-semibold",
                fin.isProfit ? "text-emerald-200" : "text-rose-200"
              )}
            >
              {profitLabel}
            </span>
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                fin.isProfit
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-rose-500/20 text-rose-300"
              )}
            >
              {fin.isProfit ? (
                <TrendingUp className="h-5 w-5" />
              ) : (
                <TrendingDown className="h-5 w-5" />
              )}
            </div>
          </div>
          <p
            className={cn(
              "mt-3 break-words text-3xl font-extrabold",
              fin.isProfit ? "text-emerald-300" : "text-rose-300"
            )}
          >
            {fin.isProfit ? "+" : "−"}
            {formatBDT(Math.abs(fin.netProfit))}
          </p>
          <p
            className={cn(
              "mt-1 text-xs",
              fin.isProfit ? "text-emerald-200/80" : "text-rose-200/80"
            )}
          >
            {fin.totalIncome === 0
              ? "No completed orders yet"
              : fin.isProfit
              ? `${margin}% profit margin`
              : "Expenses exceed income"}
            {" · "}Income − Expenses
          </p>
        </div>
      </div>

      {/* Chart + breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
            Income vs expenses
          </h3>
          <p className="mt-0.5 text-xs text-[#9e8f7d]">
            Bars share one scale, so you can compare them at a glance.
          </p>

          <div
            className="mt-5 space-y-4"
            role="img"
            aria-label={`Income ${formatBDT(fin.totalIncome)}, salaries ${formatBDT(
              fin.totalSalaries
            )}, operational expenses ${formatBDT(
              fin.operationalExpenses
            )}, ${profitLabel.toLowerCase()} ${formatBDT(Math.abs(fin.netProfit))}`}
          >
            {bars.map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#f4ebe0]">
                    {row.label}
                  </span>
                  <span className={cn("font-bold", row.text)}>
                    {formatBDT(row.value)}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className={cn(
                      "h-full rounded-full bg-gradient-to-r transition-all duration-700",
                      row.bar
                    )}
                    style={{
                      width: `${Math.max(
                        row.value > 0 ? 2 : 0,
                        pct(row.value, chartMax)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}

            <div className="space-y-1.5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-[#f4ebe0]">
                  {profitLabel}
                </span>
                <span
                  className={cn(
                    "font-bold",
                    fin.isProfit ? "text-emerald-300" : "text-rose-300"
                  )}
                >
                  {fin.isProfit ? "+" : "−"}
                  {formatBDT(Math.abs(fin.netProfit))}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/8">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    fin.isProfit
                      ? "bg-gradient-to-r from-emerald-500 to-green-400"
                      : "bg-gradient-to-r from-rose-600 to-red-400"
                  )}
                  style={{
                    width: `${Math.max(
                      Math.abs(fin.netProfit) > 0 ? 2 : 0,
                      pct(Math.abs(fin.netProfit), chartMax)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
            Where the money goes
          </h3>
          <p className="mt-0.5 text-xs text-[#9e8f7d]">
            Share of total expenses by category.
          </p>

          <div className="mt-5 space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-[#f4ebe0]">
                  Staff Salaries
                </span>
                <span className="font-bold text-sky-300">
                  {formatBDT(fin.totalSalaries)}{" "}
                  <span className="text-[#8a7c6b]">
                    ({pct(fin.totalSalaries, fin.totalExpenses)}%)
                  </span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-700"
                  style={{ width: `${pct(fin.totalSalaries, fin.totalExpenses)}%` }}
                />
              </div>
            </div>

            {categoryRows.map(([category, amount]) => (
              <div key={category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#f4ebe0]">
                    {EXPENSE_CATEGORY_LABELS[category]}
                  </span>
                  <span className="font-bold text-rose-300">
                    {formatBDT(amount)}{" "}
                    <span className="text-[#8a7c6b]">
                      ({pct(amount, fin.totalExpenses)}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-700"
                    style={{ width: `${pct(amount, fin.totalExpenses)}%` }}
                  />
                </div>
              </div>
            ))}

            {fin.totalExpenses === 0 && (
              <p className="rounded-xl border border-white/10 bg-[#120e0a] p-3.5 text-xs text-[#9e8f7d]">
                No expenses recorded yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Detail strips */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#faf6f0]">
              <Wallet className="h-5 w-5 text-amber-400" />
              Income details
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              <span>View orders</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {[
              ["Food sales", fin.foodSales],
              ["VAT collected (5%)", fin.vatCollected],
              ["Delivery fees", fin.deliveryCollected],
              ["Still in progress", fin.pendingOrderValue],
            ].map(([label, value]) => (
              <div
                key={label as string}
                className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5"
              >
                <dt className="text-[11px] text-[#9e8f7d]">{label}</dt>
                <dd className="mt-1 break-words text-base font-bold text-[#faf6f0]">
                  {formatBDT(value as number)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] text-[#8a7c6b]">
            Income counts an order only once it is marked Completed.{" "}
            {fin.pendingOrderCount} open order
            {fin.pendingOrderCount === 1 ? "" : "s"} will be added when finished.
          </p>
        </div>

        <div className="warm-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#faf6f0]">
              <Users className="h-5 w-5 text-sky-400" />
              Salaries &amp; expenses
            </h3>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
              <dt className="text-[11px] text-[#9e8f7d]">Salaries paid</dt>
              <dd className="mt-1 break-words text-base font-bold text-emerald-300">
                {formatBDT(fin.paidSalaries)}
              </dd>
            </div>
            <div className="rounded-xl border border-white/8 bg-[#120e0a] p-3.5">
              <dt className="text-[11px] text-[#9e8f7d]">
                Salaries pending ({fin.pendingSalaryCount})
              </dt>
              <dd className="mt-1 break-words text-base font-bold text-amber-300">
                {formatBDT(fin.pendingSalaries)}
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigateTab("employees")}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1a140f] px-4 py-3 text-sm font-semibold text-[#faf6f0] transition-colors hover:border-amber-400/50 cursor-pointer"
            >
              <Users className="h-4 w-4 text-sky-400" />
              <span>Manage salaries</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("expenses")}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1a140f] px-4 py-3 text-sm font-semibold text-[#faf6f0] transition-colors hover:border-amber-400/50 cursor-pointer"
            >
              <Receipt className="h-4 w-4 text-rose-400" />
              <span>Manage expenses</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
