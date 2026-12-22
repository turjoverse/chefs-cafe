"use client";

import React, { useState } from "react";
import { CheckCircle2, Coins, Star } from "lucide-react";
import type { Order } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { pointsEarnedForOrder } from "@/lib/offers";
import { cn } from "@/lib/utils";

function StarPicker({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          className="flex h-11 w-9 items-center justify-center cursor-pointer"
        >
          <Star
            className={cn(
              "h-6 w-6 transition-colors",
              n <= value ? "fill-amber-400 text-amber-400" : "text-[#6f6254]"
            )}
          />
        </button>
      ))}
    </div>
  );
}

/** Points earned + "rate your dishes" for a delivered order. */
export function OrderReview({ order }: { order: Order }) {
  const { reviews, addReviews } = useCafe();
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comment, setComment] = useState("");

  if (order.status !== "Completed") return null;

  const points = pointsEarnedForOrder(order);
  const dishes = Array.from(
    new Map(order.items.map((i) => [i.menuItem.id, i.menuItem])).values()
  );
  const mine = reviews.filter((r) => r.orderId === order.id);
  const reviewed = mine.length > 0;

  const submit = () => {
    const list = Object.entries(ratings).map(([itemId, rating]) => ({ itemId, rating }));
    if (addReviews(order.id, list, comment)) setComment("");
  };

  return (
    <div className="space-y-4">
      {points > 0 && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-sm text-amber-100">
          <Coins className="h-5 w-5 shrink-0 text-amber-400" />
          <span>
            You earned <strong className="text-amber-300">{points} loyalty points</strong> on
            this order. Use them at checkout with the same phone number.
          </span>
        </div>
      )}

      <div className="warm-card rounded-2xl p-5">
        <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
          {reviewed ? "Thanks for your review" : "How was your food?"}
        </h3>

        {reviewed ? (
          <ul className="mt-3 space-y-2">
            {dishes.map((dish) => {
              const review = mine.find((r) => r.itemId === dish.id);
              return (
                <li key={dish.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate text-[#e6dacb]">{dish.name}</span>
                  <span className="flex shrink-0 items-center gap-0.5" aria-label={`${review?.rating ?? 0} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={cn(
                          "h-4 w-4",
                          n <= (review?.rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-[#6f6254]"
                        )}
                      />
                    ))}
                  </span>
                </li>
              );
            })}
            <li className="flex items-center gap-1.5 pt-1 text-xs text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Your ratings now show on the menu.
            </li>
          </ul>
        ) : (
          <>
            <p className="mt-0.5 text-xs text-[#9e8f7d]">
              Rate the dishes you tried. It helps other customers choose.
            </p>
            <ul className="mt-3 divide-y divide-white/8">
              {dishes.map((dish) => (
                <li key={dish.id} className="flex flex-wrap items-center justify-between gap-x-3 py-1.5">
                  <span className="min-w-0 truncate text-sm font-medium text-[#f4ebe0]">
                    {dish.name}
                  </span>
                  <StarPicker
                    label={`Rate ${dish.name}`}
                    value={ratings[dish.id] ?? 0}
                    onChange={(n) => setRatings((prev) => ({ ...prev, [dish.id]: n }))}
                  />
                </li>
              ))}
            </ul>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={280}
              placeholder="Anything to add? (optional)"
              aria-label="Review comment"
              className="mt-3 w-full resize-none rounded-xl border border-white/12 bg-[#1d1610] px-3.5 py-3 text-base text-[#faf6f0] placeholder:text-[#7a6d5e] focus:border-amber-400/60 focus:outline-none sm:text-sm"
            />
            <button
              type="button"
              onClick={submit}
              disabled={Object.keys(ratings).length === 0}
              className="amber-glow-btn mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#120d08] disabled:opacity-50 cursor-pointer"
            >
              <Star className="h-4 w-4" />
              Submit review
            </button>
          </>
        )}
      </div>
    </div>
  );
}
