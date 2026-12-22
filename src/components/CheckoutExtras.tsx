"use client";

import React, { useEffect } from "react";
import { CalendarClock, Coins, Zap } from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import {
  loyaltyBalance,
  maxRedeemablePoints,
  POINT_VALUE_TAKA,
} from "@/lib/offers";
import type { ScheduleDay } from "@/lib/schedule";
import { cn, formatBDT } from "@/lib/utils";

export type DeliveryMode = "asap" | "scheduled";

interface CheckoutExtrasProps {
  phone: string;
  mode: DeliveryMode;
  onModeChange: (mode: DeliveryMode) => void;
  days: ScheduleDay[];
  dayDate: string;
  onDayChange: (date: string) => void;
  slot: string;
  onSlotChange: (slot: string) => void;
}

const FIELD =
  "w-full rounded-xl border border-white/12 bg-[#1d1610] px-3 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none";

/** "Delivery time" (ASAP or a scheduled slot) and loyalty-points redemption. */
export function CheckoutExtras({
  phone,
  mode,
  onModeChange,
  days,
  dayDate,
  onDayChange,
  slot,
  onSlotChange,
}: CheckoutExtrasProps) {
  const { orders, cartPricing, redeemPoints, setRedeemPoints } = useCafe();

  const balance = loyaltyBalance(orders, phone);
  const otherFoodDiscount = (cartPricing.discounts ?? [])
    .filter((d) => d.kind === "combo" || d.kind === "coupon")
    .reduce((s, d) => s + d.amount, 0);
  const usable = maxRedeemablePoints(
    balance,
    Math.max(0, cartPricing.subtotal - otherFoodDiscount)
  );

  // Drop a stale redemption if the phone number (and so the balance) changes.
  useEffect(() => {
    if (redeemPoints > balance) setRedeemPoints(0);
  }, [balance, redeemPoints, setRedeemPoints]);

  const selectedDay = days.find((d) => d.date === dayDate);
  const redeeming = redeemPoints > 0;

  return (
    <>
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
          2. Delivery Time
        </h3>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Delivery time">
          {(
            [
              { id: "asap", label: "As soon as possible", sub: "About 35 min", icon: Zap },
              { id: "scheduled", label: "Schedule for later", sub: "Pick a time slot", icon: CalendarClock },
            ] as const
          ).map(({ id, label, sub, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => onModeChange(id)}
              className={cn(
                "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all cursor-pointer",
                mode === id
                  ? "border-amber-400/60 bg-amber-500/12"
                  : "border-white/10 bg-[#16110d] hover:border-amber-500/30"
              )}
            >
              <Icon className={cn("h-4 w-4", mode === id ? "text-amber-400" : "text-[#8a7c6b]")} />
              <span className="text-sm font-semibold text-[#faf6f0]">{label}</span>
              <span className="text-[11px] text-[#9e8f7d]">{sub}</span>
            </button>
          ))}
        </div>

        {mode === "scheduled" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={dayDate}
              onChange={(e) => onDayChange(e.target.value)}
              aria-label="Delivery day"
              className={FIELD}
            >
              {days.map((d) => (
                <option key={d.date} value={d.date} disabled={d.slots.length === 0}>
                  {d.label}
                  {d.slots.length === 0 ? " (no slots left)" : ""}
                </option>
              ))}
            </select>
            <select
              value={slot}
              onChange={(e) => onSlotChange(e.target.value)}
              aria-label="Delivery time slot"
              className={FIELD}
            >
              <option value="">Choose a slot…</option>
              {(selectedDay?.slots ?? []).map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#9e8f7d] sm:col-span-2">
              Slots run 11:00 AM – 11:00 PM, at least 1 hour from now. The kitchen starts
              cooking shortly before your slot.
            </p>
          </div>
        )}
      </div>

      {balance > 0 && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5">
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
            <Coins className="h-4 w-4" />
            You have {balance} loyalty points
          </p>
          {usable > 0 ? (
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#e6dacb]">
              <input
                type="checkbox"
                checked={redeeming}
                onChange={(e) => setRedeemPoints(e.target.checked ? usable : 0)}
                className="h-5 w-5 rounded accent-amber-500"
              />
              Use {usable} points (−{formatBDT(usable * POINT_VALUE_TAKA)})
            </label>
          ) : (
            <p className="mt-1 text-xs text-[#a89a89]">
              Redeem in blocks of 100 points (100 pts = ৳50), up to half of your food total.
            </p>
          )}
        </div>
      )}
    </>
  );
}
