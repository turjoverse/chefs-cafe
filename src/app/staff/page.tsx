"use client";

import React from "react";
import { ChefHat } from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { RouteGuard } from "@/components/RouteGuard";
import { PortalHeader } from "@/components/PortalHeader";
import { AdminOrderPanel } from "@/components/AdminOrderPanel";

function StaffDashboard() {
  const { orders } = useCafe();
  const active = orders.filter((o) => o.status !== "Completed").length;

  return (
    <div className="flex min-h-dvh flex-col bg-[#0d0a07]">
      <PortalHeader />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#faf6f0] sm:text-4xl">
              Live Orders Queue
            </h1>
            <p className="mt-1 text-sm text-[#a89a89]">
              Oldest orders first. Move each order forward as it is cooked,
              packed and delivered.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-amber-500/25 bg-[#16110d] px-4 py-2.5">
            <ChefHat className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-bold text-[#faf6f0]">{active}</span>
            <span className="text-xs text-[#9e8f7d]">
              active order{active === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <AdminOrderPanel variant="staff" />
      </div>

      <footer className="border-t border-white/8 bg-[#0b0806] py-4 text-center text-[11px] text-[#7c6f60]">
        Chefs Cafe kitchen portal · Authorized personnel only
      </footer>
    </div>
  );
}

export default function StaffPage() {
  return (
    <RouteGuard allow={["staff", "admin"]}>
      <StaffDashboard />
    </RouteGuard>
  );
}
