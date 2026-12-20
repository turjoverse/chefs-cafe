"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChefHat,
  ExternalLink,
  LogOut,
  Package,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { AdminLogin } from "@/components/AdminLogin";
import { AdminOverviewPanel } from "@/components/AdminOverviewPanel";
import { AdminOrderPanel } from "@/components/AdminOrderPanel";
import { AdminMenuPanel } from "@/components/AdminMenuPanel";
import { AdminEmployeePanel } from "@/components/AdminEmployeePanel";
import { AdminExpensePanel } from "@/components/AdminExpensePanel";
import { cn } from "@/lib/utils";

type AdminTab = "overview" | "orders" | "menu" | "employees" | "expenses";

export default function AdminDashboardPage() {
  const {
    authSession,
    isHydrated,
    orders,
    menuItems,
    employees,
    expenses,
    logoutStaff,
    resetDemoData,
  } = useCafe();

  const [selectedTab, setSelectedTab] = useState<AdminTab | null>(null);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f0c09]">
        <div className="h-10 w-10 rounded-full border-2 border-amber-500/30 border-t-amber-400 animate-spin" />
      </div>
    );
  }

  // Protected gate: show standalone Login Portal when unauthenticated
  if (!authSession) {
    return <AdminLogin />;
  }

  const isAdmin = authSession.role === "admin";
  const activeOrderCount = orders.filter((o) => o.status !== "Completed").length;
  const lowStockCount = menuItems.filter(
    (m) => !m.inStock || m.stockQty <= (m.lowStockThreshold ?? 8)
  ).length;
  const unpaidCount = employees.filter(
    (e) => e.salaryStatus === "Unpaid"
  ).length;

  const availableTabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: "amber" | "rose";
  }[] = isAdmin
    ? [
        { id: "overview", label: "Business Overview", icon: BarChart3 },
        {
          id: "orders",
          label: "Kitchen Orders",
          icon: ChefHat,
          badge: activeOrderCount > 0 ? activeOrderCount : undefined,
          badgeTone: "amber",
        },
        {
          id: "menu",
          label: "Menu & Stock",
          icon: Package,
          badge: lowStockCount > 0 ? lowStockCount : undefined,
          badgeTone: "rose",
        },
        {
          id: "employees",
          label: "Employees & Salaries",
          icon: Users,
          badge: unpaidCount > 0 ? unpaidCount : undefined,
          badgeTone: "amber",
        },
        {
          id: "expenses",
          label: "Expenses",
          icon: Receipt,
          badge: expenses.length > 0 ? expenses.length : undefined,
        },
      ]
    : [
        {
          id: "orders",
          label: "Kitchen Orders",
          icon: ChefHat,
          badge: activeOrderCount > 0 ? activeOrderCount : undefined,
          badgeTone: "amber",
        },
        {
          id: "menu",
          label: "Menu & Stock",
          icon: Package,
          badge: lowStockCount > 0 ? lowStockCount : undefined,
          badgeTone: "rose",
        },
      ];

  const defaultTab: AdminTab = isAdmin ? "overview" : "orders";
  const activeTab: AdminTab =
    selectedTab && availableTabs.some((t) => t.id === selectedTab)
      ? selectedTab
      : defaultTab;

  return (
    <div className="min-h-screen bg-[#0d0a07] flex flex-col">
      {/* Dedicated Staff / Admin Portal Header */}
      <header className="sticky top-0 z-40 border-b border-amber-500/18 bg-[#120e0a]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/20">
              <ChefHat className="h-5 w-5 stroke-[2.3]" />
            </div>
            <div className="min-w-0 leading-none">
              <div className="flex items-center gap-2">
                <span className="truncate font-serif text-lg sm:text-xl font-bold text-[#faf6f0]">
                  Chefs <span className="text-amber-400">Cafe</span>
                </span>
                <span
                  className={cn(
                    "hidden sm:inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    isAdmin
                      ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                      : "border-sky-500/40 bg-sky-500/15 text-sky-300"
                  )}
                >
                  <ShieldCheck className="h-3 w-3" />
                  {isAdmin ? "Admin Portal" : "Kitchen Staff"}
                </span>
              </div>
              <span className="mt-1 block truncate text-[11px] text-[#9e8f7d]">
                Signed in as{" "}
                <strong className="text-[#e6dacb]">{authSession.name}</strong> (
                {authSession.title})
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1a140f] px-3.5 py-2 text-xs font-semibold text-[#d8c8b6] hover:border-amber-400/50 hover:text-amber-300 transition-colors whitespace-nowrap"
            >
              <span>Customer Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            {isAdmin && (
              <button
                type="button"
                onClick={resetDemoData}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#1a140f] px-3.5 py-2 text-xs font-semibold text-[#d8c8b6] hover:border-amber-400/50 hover:text-amber-300 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedTab(null);
                logoutStaff();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/12 px-3.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/22 transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-[#faf6f0] sm:text-4xl">
            {isAdmin
              ? "Admin Business & Operations Panel"
              : "Kitchen & Stock Staff Panel"}
          </h1>
          <p className="mt-1 text-sm text-[#a89a89]">
            {isAdmin
              ? "Full access to sales revenue, cashflow, live orders, stock inventory, employee salaries, and expenses."
              : "Kitchen access enabled: manage incoming orders and update daily dish stock. Financial & salary records are restricted to Admin."}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 no-scrollbar">
          {availableTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer",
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

        {/* Active Module */}
        <div className="mt-6 animate-fade-up">
          {activeTab === "overview" && isAdmin && (
            <AdminOverviewPanel
              onNavigateTab={(tab) => setSelectedTab(tab)}
            />
          )}
          {activeTab === "orders" && <AdminOrderPanel />}
          {activeTab === "menu" && <AdminMenuPanel />}
          {activeTab === "employees" && isAdmin && <AdminEmployeePanel />}
          {activeTab === "expenses" && isAdmin && <AdminExpensePanel />}
        </div>
      </div>

      {/* Subtle Portal Footer */}
      <footer className="border-t border-white/8 bg-[#0b0806] py-4 text-center text-[11px] text-[#7c6f60]">
        Chefs Cafe Internal Management Portal • Authorized Personnel Only
      </footer>
    </div>
  );
}
