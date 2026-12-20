"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Utensils, X } from "lucide-react";
import { CATEGORIES } from "@/data/initialData";
import type { MenuCategory } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodCard } from "@/components/FoodCard";
import { cn } from "@/lib/utils";

type SortOption = "featured" | "price-asc" | "price-desc";

export function MenuSection() {
  const { menuItems, setSelectedItemForModal } = useCafe();
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = menuItems.filter((item) => {
      const matchCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.portion.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    const sorted = [...filtered];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => {
        if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
        return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      });
    }
    return sorted;
  }, [menuItems, selectedCategory, searchQuery, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: menuItems.length };
    for (const item of menuItems) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [menuItems]);

  return (
    <section id="menu" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            <Utensils className="h-3.5 w-3.5" />
            Freshly Prepared Menu
          </span>
          <h2 className="mt-1.5 font-serif text-3xl font-bold text-[#faf6f0] sm:text-4xl">
            Explore Our Beef-Free Kitchen
          </h2>
          <p className="mt-1 text-sm text-[#a89a89]">
            Handcrafted mutton biryani, chicken platters, burgers, stone-baked
            pizza &amp; chilled drinks.
          </p>
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <SlidersHorizontal className="h-4 w-4 text-amber-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort menu items"
            className="min-h-11 rounded-full border border-white/12 bg-[#1a140f] px-4 py-2 text-sm font-medium text-[#f2e8dc] focus:border-amber-400/60 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        <div
          className="-mx-4 flex snap-x items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Menu categories"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer",
                  active
                    ? "border-amber-400/60 bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d08] font-bold shadow-lg shadow-amber-500/20"
                    : "border-white/10 bg-[#1a140f] text-[#c7b8a5] hover:border-amber-500/35 hover:text-[#faf6f0]"
                )}
              >
                <span>{category}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active
                      ? "bg-[#120d08]/20 text-[#120d08]"
                      : "bg-white/8 text-[#9e8f7d]"
                  )}
                >
                  {categoryCounts[category] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search biryani, burger, pizza..."
            aria-label="Search menu items"
            className="min-h-11 w-full rounded-full border border-white/12 bg-[#1a140f] py-2.5 pl-10 pr-11 text-base text-[#faf6f0] sm:text-sm placeholder:text-[#827464] focus:border-amber-400/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#8a7c6b] hover:bg-white/10 hover:text-[#faf6f0]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 flex items-center justify-between text-xs text-[#9e8f7d]">
        <span>
          Showing{" "}
          <strong className="text-amber-300">{filteredItems.length}</strong>{" "}
          dish{filteredItems.length !== 1 ? "es" : ""}
          {selectedCategory !== "All" && (
            <>
              {" "}
              in <strong className="text-[#faf6f0]">{selectedCategory}</strong>
            </>
          )}
          {searchQuery && (
            <>
              {" "}
              matching &ldquo;
              <strong className="text-[#faf6f0]">{searchQuery}</strong>&rdquo;
            </>
          )}
        </span>
        {(selectedCategory !== "All" || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="text-amber-400 hover:underline font-medium"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Food Grid */}
      {filteredItems.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
          {filteredItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              onSelect={setSelectedItemForModal}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/12 bg-[#16110d]/70 px-6 py-16 text-center">
          <Search className="h-10 w-10 text-amber-400/50 mb-3" />
          <h3 className="font-serif text-xl font-bold text-[#faf6f0]">
            No dishes found
          </h3>
          <p className="mt-1 text-sm text-[#9e8f7d] max-w-sm">
            Try searching for mutton kacchi, chicken burger, pizza, or reset your
            category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="mt-5 rounded-full border border-amber-400/40 bg-amber-500/15 px-5 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors"
          >
            Show All Dishes
          </button>
        </div>
      )}
    </section>
  );
}
