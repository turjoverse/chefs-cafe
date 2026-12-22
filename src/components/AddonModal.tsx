"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Flame,
  MessageSquareText,
  Minus,
  Plus,
  ShoppingBag,
  X,
  Star,
} from "lucide-react";
import { OPTIONAL_ADDONS } from "@/data/initialData";
import type { Addon, MenuItem } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { ratingFor, recentComments } from "@/lib/reviews";
import { FoodImage } from "@/components/FoodImage";
import { calculateUnitTotal, cn, formatBDT } from "@/lib/utils";

export function AddonModal() {
  const { selectedItemForModal, setSelectedItemForModal, addToCart } = useCafe();

  useEffect(() => {
    if (!selectedItemForModal) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedItemForModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedItemForModal, setSelectedItemForModal]);

  if (!selectedItemForModal) return null;

  return (
    <AddonModalContent
      key={selectedItemForModal.id}
      item={selectedItemForModal}
      onClose={() => setSelectedItemForModal(null)}
      onConfirm={(quantity, addons, note) => {
        addToCart(selectedItemForModal, quantity, addons, note);
        setSelectedItemForModal(null);
      }}
    />
  );
}

function AddonModalContent({
  item,
  onClose,
  onConfirm,
}: {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (quantity: number, addons: Addon[], note: string) => void;
}) {
  const { reviews } = useCafe();
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<Addon[]>([]);
  const [note, setNote] = useState("");

  const toggleAddon = (addon: Addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const unitTotal = calculateUnitTotal(item.price, selectedAddons);
  const lineTotal = unitTotal * quantity;

  const handleConfirm = () => {
    onConfirm(quantity, selectedAddons, note);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="addon-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="animate-scale-in relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-amber-500/25 bg-[#17120e] shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-[#faf6f0] backdrop-blur-md hover:bg-black/85 transition-colors"
          aria-label="Close customization modal"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1">
          {/* Header Image */}
          <div className="relative h-44 w-full sm:h-52">
            <FoodImage
              src={item.image}
              alt={item.name}
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#17120e] via-[#17120e]/25 to-transparent" />
            <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-md">
                    {item.category}
                  </span>
                  {item.isSpicy && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-600/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                      <Flame className="h-2.5 w-2.5" />
                      Spicy
                    </span>
                  )}
                  {item.prepTime && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/90">
                      <Clock className="h-3 w-3 text-amber-400" />
                      {item.prepTime}
                    </span>
                  )}
                </div>
                <h2
                  id="addon-modal-title"
                  className="font-serif text-xl font-bold sm:text-2xl text-[#faf6f0] leading-tight"
                >
                  {item.name}
                </h2>
              </div>
              <span className="shrink-0 text-xl font-bold text-amber-400">
                {formatBDT(item.price)}
              </span>
            </div>
          </div>

          <div className="px-5 py-4 space-y-5">
            <div>
              <p className="text-xs font-semibold text-amber-300/90">
                Portion: {item.portion}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#b9ab99]">
                {item.description}
              </p>
              {ratingFor(reviews, item.id).count > 0 && (
                <div className="mt-3 rounded-xl border border-white/10 bg-[#16110d] p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#e6dacb]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {ratingFor(reviews, item.id).average.toFixed(1)} from{" "}
                    {ratingFor(reviews, item.id).count} review
                    {ratingFor(reviews, item.id).count !== 1 ? "s" : ""}
                  </p>
                  {recentComments(reviews, item.id).map((r) => (
                    <p key={r.id} className="mt-1.5 text-xs text-[#a89a89]">
                      &ldquo;{r.comment}&rdquo;{" "}
                      <span className="text-[#7a6d5e]">· {r.customerName}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Add-ons */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#faf6f0]">
                  Optional Extra Add-ons
                </h3>
                <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-[#a89a89]">
                  Optional
                </span>
              </div>

              <div className="space-y-2">
                {OPTIONAL_ADDONS.map((addon) => {
                  const isChecked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={cn(
                        "flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all select-none",
                        isChecked
                          ? "border-amber-400/60 bg-amber-500/12"
                          : "border-white/10 bg-[#201913] hover:border-amber-500/30"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleAddon(addon)}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-md border transition-colors",
                            isChecked
                              ? "border-amber-400 bg-amber-500 text-[#120d08]"
                              : "border-white/25 bg-[#15100c]"
                          )}
                        >
                          {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <span className="text-sm font-medium text-[#f4ebe0]">
                          {addon.name}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-amber-400">
                        +{formatBDT(addon.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Cooking Note */}
            <div>
              <label
                htmlFor="cooking-note"
                className="flex items-center gap-2 text-sm font-bold text-[#faf6f0] mb-2"
              >
                <MessageSquareText className="h-4 w-4 text-amber-400" />
                Special Cooking Note
              </label>
              <textarea
                id="cooking-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={180}
                placeholder="e.g., Less spicy, extra sauce packets, cut in half..."
                className="w-full resize-none rounded-xl border border-white/12 bg-[#201913] px-3.5 py-3 text-base text-[#faf6f0] sm:text-sm placeholder:text-[#7c6f60] focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="border-t border-white/10 bg-[#120e0a] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3">
            {/* Quantity Stepper */}
            <div className="flex items-center rounded-full border border-white/12 bg-[#1f1812] p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#f4ebe0] hover:bg-white/10 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold text-[#faf6f0]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#f4ebe0] hover:bg-white/10 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Confirm Button */}
            <button
              type="button"
              onClick={handleConfirm}
              className="amber-glow-btn flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 stroke-[2.3]" />
              <span>Add to Cart • {formatBDT(lineTotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
