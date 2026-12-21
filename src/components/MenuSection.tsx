"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Flame,
  Heart,
  Leaf,
  Search,
  SlidersHorizontal,
  Star,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { DISH_CATEGORIES } from "@/data/initialData";
import type { DishCategory, MenuItem } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodCard } from "@/components/FoodCard";
import { MenuSkeleton } from "@/components/Skeletons";
import { cn } from "@/lib/utils";

type SortOption = "featured" | "price-asc" | "price-desc";
type FilterKey = "spicy" | "veg" | "under300" | "popular" | "favorites";

const FILTER_DEFS: {
  key: FilterKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  test: (item: MenuItem, favorites: string[]) => boolean;
}[] = [
  { key: "spicy", label: "Spicy", icon: Flame, test: (i) => !!i.isSpicy },
  { key: "veg", label: "Vegetarian", icon: Leaf, test: (i) => !!i.isVeg },
  { key: "under300", label: "Under ৳300", icon: Wallet, test: (i) => i.price < 300 },
  { key: "popular", label: "Popular", icon: Star, test: (i) => !!i.isPopular },
  { key: "favorites", label: "Favorites", icon: Heart, test: (i, f) => f.includes(i.id) },
];

const sectionId = (category: string) =>
  `cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export function MenuSection() {
  const { menuItems, setSelectedItemForModal, favoriteIds, isHydrated } =
    useCafe();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [activeFilters, setActiveFilters] = useState<FilterKey[]>([]);
  const [activeCategory, setActiveCategory] = useState<DishCategory | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const toggleFilter = (key: FilterKey) =>
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  const clearAll = () => {
    setSearchQuery("");
    setActiveFilters([]);
  };

  const sections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const tests = FILTER_DEFS.filter((f) => activeFilters.includes(f.key));

    const matches = menuItems.filter((item) => {
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.portion.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchSearch && tests.every((f) => f.test(item, favoriteIds));
    });

    const sortItems = (list: MenuItem[]) => {
      const sorted = [...list];
      if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
      else if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
      else
        sorted.sort((a, b) => {
          if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
          return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
        });
      return sorted;
    };

    return DISH_CATEGORIES.map((category) => ({
      category,
      items: sortItems(matches.filter((i) => i.category === category)),
    })).filter((s) => s.items.length > 0);
  }, [menuItems, searchQuery, sortBy, activeFilters, favoriteIds]);

  const totalShown = sections.reduce((sum, s) => sum + s.items.length, 0);
  const hasActiveFilters = activeFilters.length > 0 || searchQuery.trim() !== "";
  const currentCategory =
    activeCategory && sections.some((s) => s.category === activeCategory)
      ? activeCategory
      : sections[0]?.category ?? null;

  // Scroll-spy: highlight the category pill for the section under the sticky bar.
  useEffect(() => {
    if (sections.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector("header");
      const offset =
        (header?.getBoundingClientRect().height ?? 72) +
        (barRef.current?.getBoundingClientRect().height ?? 56) +
        24;
      let current: DishCategory = sections[0].category;
      for (const section of sections) {
        const el = document.getElementById(sectionId(section.category));
        if (el && el.getBoundingClientRect().top <= offset) {
          current = section.category;
        }
      }
      setActiveCategory((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  // Keep the active pill visible inside the horizontally scrollable bar.
  useEffect(() => {
    const bar = barRef.current?.querySelector<HTMLElement>("[data-pill-row]");
    const pill = bar?.querySelector<HTMLElement>(
      `[data-category="${currentCategory}"]`
    );
    if (!bar || !pill) return;
    bar.scrollTo({
      left: pill.offsetLeft - (bar.clientWidth - pill.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [currentCategory]);

  const jumpTo = (category: DishCategory) => {
    setActiveCategory(category);
    document
      .getElementById(sectionId(category))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="menu"
      className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            <Utensils className="h-3.5 w-3.5" />
            Freshly Prepared Menu
          </span>
          <h2 className="mt-1.5 font-serif text-3xl font-bold text-[#faf6f0] sm:text-4xl">
            Explore Our Menu
          </h2>
          <p className="mt-1 text-sm text-[#a89a89]">
            Handcrafted mutton biryani, chicken platters, burgers, stone-baked
            pizza &amp; chilled drinks.
          </p>
        </div>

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

      {/* Search + quick filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="-mx-4 flex snap-x items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0"
          role="group"
          aria-label="Quick filters"
        >
          {FILTER_DEFS.map((filter) => {
            const Icon = filter.icon;
            const active = activeFilters.includes(filter.key);
            const count =
              filter.key === "favorites" && favoriteIds.length > 0
                ? favoriteIds.length
                : null;
            return (
              <button
                key={filter.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFilter(filter.key)}
                className={cn(
                  "flex min-h-11 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all cursor-pointer",
                  active
                    ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                    : "border-white/10 bg-[#1a140f] text-[#c7b8a5] hover:border-amber-500/35 hover:text-[#faf6f0]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4",
                    filter.key === "favorites" && active && "fill-rose-500 text-rose-500"
                  )}
                />
                <span>{filter.label}</span>
                {count !== null && (
                  <span className="rounded-full bg-white/10 px-1.5 text-[10px] font-bold">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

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

      {/* Sticky category bar (scroll-spy) */}
      {isHydrated && sections.length > 0 && (
        <div
          ref={barRef}
          className="sticky top-[var(--nav-h)] z-30 -mx-4 mt-5 border-y border-white/8 bg-[#0f0c09]/90 px-4 py-2.5 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-3"
        >
          <div
            data-pill-row
            className="flex items-center gap-2 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Menu categories"
          >
            {sections.map(({ category, items }) => {
              const active = currentCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-category={category}
                  onClick={() => jumpTo(category)}
                  className={cn(
                    "flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer",
                    active
                      ? "border-amber-400/60 bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d08] font-bold shadow-lg shadow-amber-500/20"
                      : "border-white/10 bg-[#1a140f] text-[#c7b8a5] hover:border-amber-500/35 hover:text-[#faf6f0]"
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      active ? "bg-[#120d08]/20 text-[#120d08]" : "bg-white/8 text-[#9e8f7d]"
                    )}
                  >
                    {items.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Results count */}
      {isHydrated && (
        <div className="mt-5 flex items-center justify-between text-xs text-[#9e8f7d]">
          <span>
            Showing <strong className="text-amber-300">{totalShown}</strong> dish
            {totalShown !== 1 ? "es" : ""}
            {searchQuery.trim() && (
              <>
                {" "}
                matching &ldquo;
                <strong className="text-[#faf6f0]">{searchQuery.trim()}</strong>&rdquo;
              </>
            )}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-amber-400 hover:underline font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Menu */}
      {!isHydrated ? (
        <MenuSkeleton />
      ) : sections.length > 0 ? (
        <div className="mt-2 space-y-10">
          {sections.map(({ category, items }) => (
            <div
              key={category}
              id={sectionId(category)}
              className="scroll-mt-[calc(var(--nav-h)+5rem)]"
            >
              <h3 className="mb-4 mt-6 flex items-baseline gap-3 font-serif text-2xl font-bold text-[#faf6f0]">
                {category}
                <span className="text-xs font-medium text-[#8a7c6b]">
                  {items.length} dish{items.length !== 1 ? "es" : ""}
                </span>
              </h3>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
                {items.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    onSelect={setSelectedItemForModal}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/12 bg-[#16110d]/70 px-6 py-16 text-center">
          <Search className="mb-3 h-10 w-10 text-amber-400/50" />
          <h3 className="font-serif text-xl font-bold text-[#faf6f0]">
            No dishes found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#9e8f7d]">
            {activeFilters.includes("favorites") && favoriteIds.length === 0
              ? "Tap the heart on any dish to save it here."
              : "Try a different search, or clear your filters."}
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 rounded-full border border-amber-400/40 bg-amber-500/15 px-5 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors"
          >
            Show all dishes
          </button>
        </div>
      )}
    </section>
  );
}
