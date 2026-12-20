"use client";

import React from "react";
import { Clock, Flame, Plus, Sparkles } from "lucide-react";
import type { MenuItem } from "@/types";
import { FoodImage } from "@/components/FoodImage";
import { cn, formatBDT } from "@/lib/utils";

interface FoodCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function FoodCard({ item, onSelect }: FoodCardProps) {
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
        </div>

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

          <button
            type="button"
            disabled={!item.inStock}
            onClick={() => onSelect(item)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-all",
              item.inStock
                ? "amber-glow-btn text-[#120d08] cursor-pointer"
                : "cursor-not-allowed border border-white/10 bg-white/5 text-[#7c6f60]"
            )}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>{item.inStock ? "Add to Cart" : "Unavailable"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
