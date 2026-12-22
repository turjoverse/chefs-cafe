"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Receipt,
  User,
} from "lucide-react";
import type { OrderStatus } from "@/types";
import { useCafe } from "@/context/CafeContext";
import {
  cn,
  formatBDT,
  formatRelativeTime,
  getNextStatus,
  ORDER_STEPS,
} from "@/lib/utils";

type FilterStatus = "All" | "Active" | OrderStatus;

interface AdminOrderPanelProps {
  /**
   * "staff" is the kitchen view: no prices, no payment references, FIFO queue.
   * "admin" keeps full order financials.
   */
  variant?: "admin" | "staff";
}

const STATUS_BADGE_STYLE: Record<OrderStatus, string> = {
  "Order Placed": "border-sky-500/35 bg-sky-500/12 text-sky-300",
  "Preparing in Kitchen": "border-amber-500/40 bg-amber-500/15 text-amber-300",
  "Ready / Out for Delivery":
    "border-orange-500/40 bg-orange-500/15 text-orange-300",
  Completed: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
};

export function AdminOrderPanel({ variant = "admin" }: AdminOrderPanelProps) {
  const { orders, updateOrderStatus } = useCafe();
  const isStaffView = variant === "staff";
  const showMoney = !isStaffView;
  const [filter, setFilter] = useState<FilterStatus>(
    isStaffView ? "Active" : "All"
  );

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (filter === "Active") {
      list = orders.filter((o) => o.status !== "Completed");
    } else if (filter !== "All") {
      list = orders.filter((o) => o.status === filter);
    }
    if (isStaffView) {
      // Kitchen queue: oldest first, except the Completed history.
      const dir = filter === "Completed" ? -1 : 1;
      return [...list].sort(
        (a, b) =>
          dir *
          (Date.parse(a.schedule?.startsAt ?? a.createdAt) -
            Date.parse(b.schedule?.startsAt ?? b.createdAt))
      );
    }
    return list;
  }, [orders, filter, isStaffView]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      All: orders.length,
      Active: orders.filter((o) => o.status !== "Completed").length,
    };
    for (const step of ORDER_STEPS) {
      map[step.status] = orders.filter((o) => o.status === step.status).length;
    }
    return map;
  }, [orders]);

  return (
    <div className="space-y-5">
      {/* Status Filter Pills */}
      <div
        className="-mx-4 flex snap-x items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0"
        role="tablist"
        aria-label="Filter orders by status"
      >
        {(["Active", "All", ...ORDER_STEPS.map((s) => s.status)] as FilterStatus[]).map(
          (status) => {
            const active = filter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(status)}
                className={cn(
                  "flex shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "border-amber-400/60 bg-amber-500 text-[#120d08]"
                    : "border-white/10 bg-[#1a140f] text-[#c7b8a5] hover:border-amber-500/35"
                )}
              >
                <span>{status}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active ? "bg-black/20 text-[#120d08]" : "bg-white/10 text-[#b9ab99]"
                  )}
                >
                  {counts[status] ?? 0}
                </span>
              </button>
            );
          }
        )}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/12 bg-[#16110d] px-6 py-14 text-center">
          <Receipt className="h-9 w-9 text-amber-400/50 mb-2.5" />
          <p className="font-serif text-lg font-bold text-[#faf6f0]">
            No orders in this status
          </p>
          <p className="mt-1 text-xs text-[#9e8f7d]">
            {isStaffView
              ? "New customer orders will appear here automatically."
              : "Switch filters or place a new order from the customer menu."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const nextStatus = getNextStatus(order.status);
            return (
              <article
                key={order.id}
                className="warm-card rounded-2xl p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Left Info */}
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-amber-400">
                        {order.id}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          STATUS_BADGE_STYLE[order.status]
                        )}
                      >
                        {order.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#9e8f7d]">
                        <Clock className="h-3.5 w-3.5" />
                        {formatRelativeTime(order.createdAt)}
                      </span>
                      {order.schedule && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
                          <CalendarClock className="h-3 w-3" />
                          Scheduled · {order.schedule.label}
                        </span>
                      )}
                      {showMoney && (
                        <Link
                          href={`/track?id=${encodeURIComponent(order.id)}`}
                          className="inline-flex items-center gap-1 rounded-full bg-white/6 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20 transition-colors"
                        >
                          <span>Track View</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </div>

                    {/* Customer Details */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#c7b8a5]">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-amber-400" />
                        <strong className="text-[#faf6f0]">
                          {order.customer.name}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-amber-400" />
                        {order.customer.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-amber-400" />
                        {order.customer.address}, {order.customer.area}
                      </span>
                    </div>

                    {/* Items Breakdown */}
                    <div className="rounded-xl border border-white/8 bg-[#120e0a]/90 p-3 space-y-2">
                      {order.items.map((item) => (
                        <div
                          key={item.cartItemId}
                          className="flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-amber-300">
                              {item.quantity}×
                            </span>{" "}
                            <span className="font-semibold text-[#f4ebe0]">
                              {item.menuItem.name}
                            </span>
                            {item.addons.length > 0 && (
                              <span className="ml-1.5 text-[#a89a89]">
                                (+{item.addons.map((a) => a.name).join(", ")})
                              </span>
                            )}
                            {item.note && (
                              <p className="mt-1 rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-200">
                                Cooking note: &ldquo;{item.note}&rdquo;
                              </p>
                            )}
                          </div>
                          {showMoney && (
                            <span className="shrink-0 font-semibold text-[#e6dacb]">
                              {formatBDT(item.lineTotal)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Action Column */}
                  <div className="flex flex-col gap-3 border-t border-white/8 pt-3 lg:w-64 lg:shrink-0 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
                    {showMoney && (
                      <div className="flex items-center justify-between lg:block">
                        <span className="text-[11px] text-[#8a7c6b]">
                          Order total (incl. VAT &amp; delivery)
                        </span>
                        <p className="text-2xl font-bold text-amber-400">
                          {formatBDT(order.pricing.total)}
                        </p>
                        {order.pricing.discount ? (
                          <p className="text-[11px] text-emerald-300">
                            Includes −{formatBDT(order.pricing.discount)} discount
                            {order.couponCode ? ` (${order.couponCode})` : ""}
                          </p>
                        ) : null}
                      </div>
                    )}

                    <div className="rounded-lg bg-white/5 px-3 py-2 text-[11px] text-[#c7b8a5]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-[#faf6f0]">
                          {order.payment.label}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold",
                            order.payment.status === "Paid (Demo)"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-300"
                          )}
                        >
                          {order.payment.status}
                        </span>
                      </div>
                      {showMoney && order.payment.trxId && (
                        <p className="mt-0.5 font-mono text-[10px] text-pink-300">
                          TrxID: {order.payment.trxId}
                        </p>
                      )}
                      {showMoney && order.payment.cardLast4 && (
                        <p className="mt-0.5 font-mono text-[10px] text-sky-300">
                          Card •••• {order.payment.cardLast4}
                        </p>
                      )}
                    </div>

                    {/* Status Control */}
                    <div className="space-y-2">
                      <label
                        htmlFor={`status-${order.id}`}
                        className="block text-[11px] font-semibold text-[#9e8f7d]"
                      >
                        Update kitchen status
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="w-full rounded-xl border border-amber-500/30 bg-[#1a140f] px-3 py-3 text-sm font-semibold text-[#faf6f0] focus:border-amber-400 focus:outline-none"
                      >
                        {ORDER_STEPS.map((step) => (
                          <option key={step.status} value={step.status}>
                            {step.status}
                          </option>
                        ))}
                      </select>

                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, nextStatus)}
                          className="amber-glow-btn flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
                        >
                          <span className="truncate">Mark: {nextStatus}</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
