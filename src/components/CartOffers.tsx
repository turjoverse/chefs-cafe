"use client";

import React, { useState } from "react";
import { Gift, Plus, Sparkles, Ticket, X } from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { COUPONS, comboHint, getUpsellDrinks } from "@/lib/offers";
import { cn, formatBDT } from "@/lib/utils";

/** Combo savings, "make it a meal" drink upsell and coupon entry for the cart step. */
export function CartOffers() {
  const {
    cart,
    menuItems,
    appliedOffers,
    couponCode,
    applyCoupon,
    removeCoupon,
    addToCart,
  } = useCafe();
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const comboSaving = appliedOffers.combos.reduce((s, d) => s + d.amount, 0);
  const hint = comboHint(cart);
  const drinks = getUpsellDrinks(cart, menuItems);

  const submit = (code: string) => {
    const result = applyCoupon(code);
    if (result.ok) {
      setInput("");
      setMessage(null);
    } else {
      setMessage(result.error ?? "Could not apply that coupon.");
    }
  };

  return (
    <div className="space-y-4 pt-1">
      {comboSaving > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-sm">
          <Gift className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div className="min-w-0">
            <p className="font-semibold text-emerald-200">
              Combo savings: −{formatBDT(comboSaving)}
            </p>
            <p className="text-xs text-emerald-100/70">
              {appliedOffers.combos.map((c) => c.label).join(" · ")}
            </p>
          </div>
        </div>
      )}

      {drinks.length > 0 && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5">
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
            <Sparkles className="h-4 w-4" />
            Add a drink, save {formatBDT(hint)}
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2">
            {drinks.map((drink) => (
              <div
                key={drink.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#1a140f] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#faf6f0]">
                    {drink.name}
                  </p>
                  <p className="text-xs text-[#9e8f7d]">{formatBDT(drink.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(drink, 1, [], "", { silent: true })}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/30 cursor-pointer"
                  aria-label={`Add ${drink.name} to cart`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-[#16110d] p-3.5">
        <p className="flex items-center gap-1.5 text-sm font-bold text-[#faf6f0]">
          <Ticket className="h-4 w-4 text-amber-400" />
          Coupon code
        </p>

        {couponCode && appliedOffers.coupon ? (
          <div className="mt-2.5 flex items-center justify-between gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-emerald-200">
                {appliedOffers.coupon.code} applied
              </p>
              <p className="text-xs text-emerald-100/70">
                {appliedOffers.coupon.description}
              </p>
            </div>
            <button
              type="button"
              onClick={removeCoupon}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-emerald-200 hover:bg-white/10 cursor-pointer"
              aria-label="Remove coupon"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value.toUpperCase());
                  setMessage(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    submit(input);
                  }
                }}
                placeholder="e.g., WELCOME10"
                aria-label="Coupon code"
                autoCapitalize="characters"
                className="min-w-0 flex-1 rounded-xl border border-white/12 bg-[#1d1610] px-3 py-2.5 text-sm uppercase text-[#faf6f0] placeholder:normal-case placeholder:text-[#7a6d5e] focus:border-amber-400/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => submit(input)}
                className="shrink-0 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-500/25 cursor-pointer"
              >
                Apply
              </button>
            </div>
            {(message || appliedOffers.couponError) && (
              <p role="alert" className="mt-2 text-xs text-rose-300">
                {message ?? appliedOffers.couponError}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {COUPONS.map((coupon) => (
                <button
                  key={coupon.code}
                  type="button"
                  onClick={() => submit(coupon.code)}
                  className={cn(
                    "rounded-full border border-dashed border-amber-500/40 px-3 py-2 text-left text-[11px] text-amber-200 transition-colors hover:bg-amber-500/10 cursor-pointer"
                  )}
                  title={coupon.description}
                >
                  <span className="font-bold">{coupon.code}</span>
                  <span className="ml-1.5 text-amber-100/60">{coupon.title}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
