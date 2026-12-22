"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Radar,
  Receipt,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { OrderStepper } from "@/components/OrderStepper";
import { OrderReview } from "@/components/OrderReview";
import { FoodImage } from "@/components/FoodImage";
import { cn, formatBDT, formatOrderTimestamp } from "@/lib/utils";

const CONFETTI_COLORS = ["#fbbf24", "#f97316", "#34d399", "#60a5fa", "#f472b6", "#faf6f0"];

/** One-time celebration right after placing an order (decorative only). */
function OrderCelebration({ orderId }: { orderId: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const key = `chefs_cafe_celebrated_${orderId}`;
    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(key) === "1";
      window.sessionStorage.setItem(key, "1");
    } catch {
      /* storage unavailable: just celebrate */
    }
    if (alreadyShown) return;
    const show = setTimeout(() => setVisible(true), 0);
    const hide = setTimeout(() => setVisible(false), 4800);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [orderId]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
      aria-hidden="true"
    >
      {Array.from({ length: 44 }).map((_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 11) * 0.1}s`,
              animationDuration: `${2.6 + (i % 5) * 0.3}s`,
              "--dx": `${((i * 53) % 140) - 70}px`,
              "--rot": `${360 + ((i * 71) % 540)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
      <div className="animate-scale-in absolute left-1/2 top-[calc(var(--nav-h)+1rem)] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-emerald-400/40 bg-emerald-950/90 px-5 py-3 text-sm font-bold text-emerald-100 shadow-2xl backdrop-blur-md">
        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
        <span>Order {orderId} placed! The kitchen has it.</span>
      </div>
    </div>
  );
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const { orders, lastOrderId, isHydrated } = useCafe();

  const urlId = (searchParams.get("id") ?? "").trim().toUpperCase();
  const defaultOrderId = urlId || lastOrderId || orders[0]?.id || "";

  const [manualQuery, setManualQuery] = useState<string | null>(null);
  const [inputDraft, setInputDraft] = useState<string | null>(null);

  const activeOrderId = (manualQuery ?? defaultOrderId).trim().toUpperCase();
  const displayedInput = inputDraft ?? activeOrderId;

  const matchedOrder = orders.find(
    (o) => o.id.toUpperCase() === activeOrderId
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = displayedInput.trim().toUpperCase();
    setManualQuery(cleaned);
    setInputDraft(cleaned);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {isHydrated && urlId && urlId === lastOrderId && (
        <OrderCelebration orderId={urlId} />
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            <Radar className="h-3.5 w-3.5" />
            Live Kitchen Sync
          </span>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-[#faf6f0] sm:text-4xl">
            Track Your Order
          </h1>
          <p className="mt-1 text-sm text-[#a89a89]">
            Enter your Order ID (e.g., <code className="text-amber-300">CC-1044</code>)
            to watch real-time preparation &amp; delivery updates.
          </p>
        </div>
      </div>

      {/* Search Card */}
      <div className="warm-card mt-8 rounded-3xl p-5 sm:p-6">
        <form
          onSubmit={handleLookup}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-amber-400" />
            <input
              type="text"
              value={displayedInput}
              onChange={(e) => setInputDraft(e.target.value.toUpperCase())}
              placeholder="Enter Order ID (e.g., CC-1045)"
              aria-label="Order ID"
              className="w-full rounded-full border border-white/15 bg-[#120e0a] py-3 pl-11 pr-4 font-mono text-sm font-semibold uppercase tracking-wider text-[#faf6f0] placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-[#7c6f60] focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
          <button
            type="submit"
            className="amber-glow-btn rounded-full px-7 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
          >
            Track Order
          </button>
        </form>

        {/* Quick Order Pills */}
        {orders.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#8a7c6b]">
              Recent Orders:
            </span>
            {orders.slice(0, 5).map((o) => {
              const isSelected =
                o.id.toUpperCase() === activeOrderId.trim().toUpperCase();
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setInputDraft(o.id);
                    setManualQuery(o.id);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono font-semibold transition-all cursor-pointer",
                    isSelected
                      ? "border-amber-400 bg-amber-500/20 text-amber-300"
                      : "border-white/10 bg-[#140f0b] text-[#b9ab99] hover:border-amber-500/35 hover:text-[#faf6f0]"
                  )}
                >
                  <span>{o.id}</span>
                  {o.id === lastOrderId && (
                    <Sparkles className="h-3 w-3 text-amber-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Status Display */}
      {!isHydrated ? (
        <div className="mt-8 h-64 rounded-3xl border border-white/8 bg-[#16110d] animate-pulse" />
      ) : matchedOrder ? (
        <div className="mt-8 space-y-6 animate-fade-up">
          {/* Status Header + Visual Stepper */}
          <div className="warm-card rounded-3xl p-5 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-2xl font-extrabold text-amber-400">
                    {matchedOrder.id}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                      matchedOrder.status === "Completed"
                        ? "bg-emerald-500/18 text-emerald-300 border border-emerald-500/35"
                        : "bg-amber-500/18 text-amber-300 border border-amber-500/35"
                    )}
                  >
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        matchedOrder.status === "Completed"
                          ? "bg-emerald-400"
                          : "bg-amber-400 animate-pulse"
                      )}
                    />
                    {matchedOrder.status}
                  </span>
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#a89a89]">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  Placed on {formatOrderTimestamp(matchedOrder.createdAt)}
                </p>
                {matchedOrder.schedule && (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/12 px-3 py-1 text-xs font-semibold text-sky-200">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Scheduled: {matchedOrder.schedule.label}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-[#120e0a] px-4 py-3 text-left sm:text-right">
                <p className="text-[11px] uppercase tracking-wider text-[#9e8f7d]">
                  Estimated Arrival
                </p>
                <p className="text-lg font-bold text-[#faf6f0]">
                  {matchedOrder.status === "Completed"
                    ? "Delivered!"
                    : matchedOrder.schedule
                    ? "At your slot"
                    : `~${matchedOrder.estimatedMinutes} mins`}
                </p>
              </div>
            </div>

            <div className="pt-8">
              <OrderStepper currentStatus={matchedOrder.status} />
            </div>
          </div>

          {/* Receipt & Details Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Items */}
            <div className="warm-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#faf6f0] mb-4">
                <Receipt className="h-5 w-5 text-amber-400" />
                Order Summary
              </h2>

              <div className="space-y-3.5">
                {matchedOrder.items.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/8 bg-[#120e0a] p-3"
                  >
                    <FoodImage
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="h-16 w-16 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#faf6f0]">
                          <span className="text-amber-400">
                            {item.quantity}×
                          </span>{" "}
                          {item.menuItem.name}
                        </p>
                        <span className="shrink-0 text-sm font-bold text-amber-300">
                          {formatBDT(item.lineTotal)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9e8f7d]">
                        {item.menuItem.portion}
                      </p>
                      {item.addons.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.addons.map((addon) => (
                            <span
                              key={addon.id}
                              className="rounded bg-amber-500/12 px-1.5 py-0.5 text-[10px] font-medium text-amber-300"
                            >
                              + {addon.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {item.note && (
                        <p className="mt-1 text-[11px] italic text-[#b9ab99]">
                          Note: &ldquo;{item.note}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-[#b9ab99]">
                  <span>Subtotal</span>
                  <span>{formatBDT(matchedOrder.pricing.subtotal)}</span>
                </div>
                {(matchedOrder.pricing.discounts ?? [])
                  .filter((d) => d.kind !== "delivery")
                  .map((d) => (
                    <div key={d.label} className="flex justify-between text-emerald-300">
                      <span>{d.label}</span>
                      <span>−{formatBDT(d.amount)}</span>
                    </div>
                  ))}
                <div className="flex justify-between text-[#b9ab99]">
                  <span>VAT (5%)</span>
                  <span>{formatBDT(matchedOrder.pricing.vat)}</span>
                </div>
                <div className="flex justify-between text-[#b9ab99]">
                  <span>Delivery Charge</span>
                  {matchedOrder.pricing.deliveryCharge === 0 ? (
                    <span className="text-emerald-300">Free</span>
                  ) : (
                    <span>{formatBDT(matchedOrder.pricing.deliveryCharge)}</span>
                  )}
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-bold text-[#faf6f0]">
                  <span>Total Paid / Payable</span>
                  <span className="text-amber-400">
                    {formatBDT(matchedOrder.pricing.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Customer & Payment Info */}
            <div className="space-y-6 lg:col-span-5">
              <OrderReview order={matchedOrder} />
              <div className="warm-card rounded-3xl p-5 sm:p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#faf6f0]">
                  Delivery Details
                </h2>
                <div className="space-y-3 text-sm text-[#cfc0ad]">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-amber-400 shrink-0" />
                    <span className="font-semibold text-[#faf6f0]">
                      {matchedOrder.customer.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                    <span>{matchedOrder.customer.phone}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      {matchedOrder.customer.address},{" "}
                      <strong className="text-[#faf6f0]">
                        {matchedOrder.customer.area}
                      </strong>
                      , Dhaka
                    </span>
                  </div>
                </div>
              </div>

              <div className="warm-card rounded-3xl p-5 sm:p-6 space-y-3">
                <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#faf6f0]">
                  <CreditCard className="h-5 w-5 text-amber-400" />
                  Payment Info
                </h2>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#d8c8b6] font-medium">
                    {matchedOrder.payment.label}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                      matchedOrder.payment.status === "Paid (Demo)"
                        ? "bg-emerald-500/18 text-emerald-300"
                        : "bg-amber-500/18 text-amber-300"
                    )}
                  >
                    {matchedOrder.payment.status}
                  </span>
                </div>
                {matchedOrder.payment.trxId && (
                  <p className="rounded-lg bg-[#120e0a] px-3 py-2 font-mono text-xs text-pink-300">
                    TrxID: {matchedOrder.payment.trxId}
                  </p>
                )}
                {matchedOrder.payment.cardLast4 && (
                  <p className="rounded-lg bg-[#120e0a] px-3 py-2 font-mono text-xs text-sky-300">
                    Card ending •••• {matchedOrder.payment.cardLast4}
                  </p>
                )}
              </div>

              <Link
                href="/#menu"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1a140f] py-3 text-sm font-semibold text-[#faf6f0] hover:border-amber-400/50 hover:text-amber-300 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Order More Food</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="warm-card mt-8 flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
          <Radar className="h-11 w-11 text-amber-400/50 mb-3" />
          <h2 className="font-serif text-xl font-bold text-[#faf6f0]">
            Order &ldquo;{activeOrderId || "—"}&rdquo; not found
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-[#9e8f7d]">
            Please check the Order ID and try again, or pick one of the recent
            demo orders above.
          </p>
          <Link
            href="/#menu"
            className="amber-glow-btn mt-6 rounded-full px-6 py-2.5 text-sm font-bold text-[#120d08]"
          >
            Back to Menu
          </Link>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-14">
          <div className="h-64 rounded-3xl border border-white/8 bg-[#16110d] animate-pulse" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
