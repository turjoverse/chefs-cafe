"use client";

import React, { useState } from "react";
import {
  BarChart3,
  ChefHat,
  Landmark,
  Package,
  Receipt,
  Users,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { RouteGuard } from "@/components/RouteGuard";
import { PortalHeader } from "@/components/PortalHeader";
import { AdminOverviewPanel } from "@/components/AdminOverviewPanel";
import { AdminOrderPanel } from "@/components/AdminOrderPanel";
import { AdminMenuPanel } from "@/components/AdminMenuPanel";
import { AdminFinancePanel } from "@/components/AdminFinancePanel";
import { AdminEmployeePanel } from "@/components/AdminEmployeePanel";
import { AdminExpensePanel } from "@/components/AdminExpensePanel";
import { cn } from "@/lib/utils";

type AdminTab =
  | "overview"
  | "orders"
  | "menu"
  | "finance"
  | "employees"
  | "expenses";

interface TabDef {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: "amber" | "rose";
}

function AdminDashboard() {
  const { orders, menuItems, employees, expenses } = useCafe();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const activeOrderCount = orders.filter((o) => o.status !== "Completed").length;
  const lowStockCount = menuItems.filter(
    (m) => !m.inStock || m.stockQty <= (m.lowStockThreshold ?? 8)
  ).length;
  const pendingCount = employees.filter(
    (e) => e.salaryStatus === "Pending"
  ).length;

  const tabs: TabDef[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    {
      id: "orders",
      label: "Live Orders",
      icon: ChefHat,
      badge: activeOrderCount || undefined,
      badgeTone: "amber",
    },
    {
      id: "menu",
      label: "Menu & Stock",
      icon: Package,
      badge: lowStockCount || undefined,
      badgeTone: "rose",
    },
    { id: "finance", label: "Profit & Loss", icon: Landmark },
    {
      id: "employees",
      label: "Salaries",
      icon: Users,
      badge: pendingCount || undefined,
      badgeTone: "amber",
    },
    {
      id: "expenses",
      label: "Expenses",
      icon: Receipt,
      badge: expenses.length || undefined,
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d0a07]">
      <PortalHeader showReset />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-5">
          <h1 className="font-serif text-2xl font-bold text-[#faf6f0] sm:text-4xl">
            Admin Business &amp; Operations
          </h1>
          <p className="mt-1 text-sm text-[#a89a89]">
            Orders, menu, salaries, expenses and live profit &amp; loss in one
            place.
          </p>
        </div>

        <div
          className="-mx-4 flex snap-x items-center gap-2 overflow-x-auto border-b border-white/10 px-4 pb-3 no-scrollbar sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Admin sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-all cursor-pointer",
                  active
                    ? "amber-glow-btn text-[#120d08]"
                    : "border border-white/10 bg-[#1a140f] text-[#c7b8a5] hover:border-amber-500/35 hover:text-[#faf6f0]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-black/20 text-[#120d08]"
                        : tab.badgeTone === "rose"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-white/10 text-amber-300"
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 animate-fade-up">
          {activeTab === "overview" && (
            <AdminOverviewPanel onNavigateTab={setActiveTab} />
          )}
          {activeTab === "orders" && <AdminOrderPanel variant="admin" />}
          {activeTab === "menu" && <AdminMenuPanel />}
          {activeTab === "finance" && (
            <AdminFinancePanel onNavigateTab={setActiveTab} />
          )}
          {activeTab === "employees" && <AdminEmployeePanel />}
          {activeTab === "expenses" && <AdminExpensePanel />}
        </div>
      </div>

      <footer className="border-t border-white/8 bg-[#0b0806] py-4 text-center text-[11px] text-[#7c6f60]">
        Chefs Cafe management portal · Authorized personnel only
      </footer>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RouteGuard allow={["admin"]}>
      <AdminDashboard />
    </RouteGuard>
  );
}
