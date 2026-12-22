"use client";

import React from "react";
import {
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Star,
} from "lucide-react";
import { ratingFor } from "@/lib/reviews";
import type { MenuItem } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodImage } from "@/components/FoodImage";
import { cn, formatBDT } from "@/lib/utils";

interface FoodCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function FoodCard({ item, onSelect }: FoodCardProps) {
  const {
    cart,
    addToCart,
    updateCartQuantity,
    favoriteIds,
    toggleFavorite,
    reviews,
  } = useCafe();
  const rating = ratingFor(reviews, item.id);

  const lines = cart.filter((c) => c.menuItem.id === item.id);
  const quantity = lines.reduce((sum, c) => sum + c.quantity, 0);
  const plainLine = lines.find((c) => c.addons.length === 0 && !c.note);
  const isFavorite = favoriteIds.includes(item.id);
  const atStockLimit = quantity >= item.stockQty;

  const quickAdd = () => addToCart(item, 1, [], "", { silent: true });
  const quickRemove = () => {
    const target = plainLine ?? lines[lines.length - 1];
    if (target) updateCartQuantity(target.cartItemId, -1);
  };

  return (
    <article
      className={cn(
        "warm-card group flex flex-col overflow-hidden rounded-2xl",
        !item.inStock && "opacity-75"
      )}
    >
      {/* Image */}
      <div className="relative h-48 w-full overflow-hidden sm:h-52">
        <FoodImage
          src={item.image}
          alt={item.name}
          className="h-full w-full"
          imgClassName={cn(
            "transition-transform duration-500",
            item.inStock ? "group-hover:scale-105" : "grayscale contrast-75"
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17120e] via-transparent to-black/30" />

        {/* Favorite */}
        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remove ${item.name} from favorites`
              : `Add ${item.name} to favorites`
          }
          className="absolute right-2.5 top-2.5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 backdrop-blur-md transition-transform active:scale-90"
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-colors",
              isFavorite ? "fill-rose-500 text-rose-500" : "text-white/85"
            )}
          />
        </button>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {item.badge && item.inStock && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-[#120d08] shadow-md">
              <Sparkles className="h-3 w-3" />
              {item.badge}
            </span>
          )}
          {item.isSpicy && item.inStock && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-600/90 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Flame className="h-3 w-3" />
              Spicy
            </span>
          )}
        </div>

        {/* Category / Prep Time */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-[#f2e8dc] backdrop-blur-md">
            {item.category}
          </span>
          {item.prepTime && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-md">
              <Clock className="h-3 w-3 text-amber-400" />
              {item.prepTime}
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {!item.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
            <span className="rounded-full border border-rose-400/50 bg-rose-950/90 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-rose-200 shadow-lg">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5 xl:p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-lg font-bold leading-snug text-[#faf6f0] group-hover:text-amber-300 transition-colors">
            {item.name}
          </h3>
          {item.isVeg && (
            <span
              className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 border-emerald-500"
              role="img"
              aria-label="Vegetarian"
              title="Vegetarian"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          )}
        </div>
        {rating.count > 0 && (
          <p
            className="mt-1 flex items-center gap-1 text-xs text-[#c7b8a5]"
            aria-label={`Rated ${rating.average} out of 5 from ${rating.count} reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <strong className="text-[#faf6f0]">{rating.average.toFixed(1)}</strong>
            <span className="text-[#8a7c6b]">({rating.count})</span>
          </p>
        )}

        <p className="mt-1.5 inline-flex items-center text-xs font-medium text-amber-300/90">
          {item.portion}
        </p>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[#a89a89]">
          {item.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#8a7c6b]">
              Price
            </span>
            <span className="text-xl font-bold tracking-tight text-amber-400">
              {formatBDT(item.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {item.inStock && (
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#1a140f] text-amber-300 transition-colors hover:border-amber-400/50 cursor-pointer"
                aria-label={`Customize ${item.name} with add-ons and notes`}
                title="Add-ons & notes"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            )}

            {!item.inStock ? (
              <span className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-4 text-sm font-bold text-[#7c6f60]">
                Unavailable
              </span>
            ) : quantity === 0 ? (
              <button
                type="button"
                onClick={quickAdd}
                className="amber-glow-btn inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold text-[#120d08] cursor-pointer"
                aria-label={`Add ${item.name} to cart`}
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Add</span>
              </button>
            ) : (
              <div
                className="flex items-center rounded-full border border-amber-500/40 bg-amber-500/12"
                role="group"
                aria-label={`${item.name} quantity`}
              >
                <button
                  type="button"
                  onClick={quickRemove}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-amber-200 hover:bg-white/10 cursor-pointer"
                  aria-label={`Remove one ${item.name}`}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  className="min-w-6 text-center text-sm font-bold text-[#faf6f0]"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={quickAdd}
                  disabled={atStockLimit}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-amber-200 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                  aria-label={`Add one more ${item.name}`}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
