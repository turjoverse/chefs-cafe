"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  ImagePlus,
  Minus,
  Package,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { DISH_CATEGORIES, IMAGE_PRESETS } from "@/data/initialData";
import type { DishCategory } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodImage } from "@/components/FoodImage";
import { cn, formatBDT } from "@/lib/utils";

export function AdminMenuPanel() {
  const {
    menuItems,
    addMenuItem,
    toggleMenuItemStock,
    adjustMenuItemStock,
    setMenuItemStockQty,
    deleteMenuItem,
  } = useCafe();

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<DishCategory>("Biryani & Platters");
  const [portion, setPortion] = useState("");
  const [price, setPrice] = useState("");
  const [stockQty, setStockQty] = useState("20");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [prepTime, setPrepTime] = useState("15 min");
  const [isSpicy, setIsSpicy] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const totalUnits = menuItems.reduce((s, m) => s + m.stockQty, 0);
  const lowCount = menuItems.filter(
    (m) => m.inStock && m.stockQty <= (m.lowStockThreshold ?? 8)
  ).length;
  const outCount = menuItems.filter((m) => !m.inStock || m.stockQty === 0).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const numericPrice = Number(price);
    const numericStock = Number(stockQty);
    if (!name.trim() || !portion.trim() || !description.trim()) {
      setFormError("Please fill in dish name, portion size, and description.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setFormError("Please enter a valid price in BDT.");
      return;
    }
    if (Number.isNaN(numericStock) || numericStock < 0) {
      setFormError("Please enter a valid initial stock quantity.");
      return;
    }

    addMenuItem({
      name: name.trim(),
      category,
      portion: portion.trim(),
      price: Math.round(numericPrice),
      stockQty: Math.round(numericStock),
      lowStockThreshold: 8,
      description: description.trim(),
      image: image.trim() || IMAGE_PRESETS[0].url,
      prepTime: prepTime.trim() || "15 min",
      isSpicy,
      isPopular,
      badge: "New",
    });

    setName("");
    setPortion("");
    setPrice("");
    setStockQty("20");
    setDescription("");
    setIsSpicy(false);
    setIsPopular(false);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Stock Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="warm-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Total Stock Units
            </span>
            <p className="mt-1 text-2xl font-extrabold text-[#faf6f0]">
              {totalUnits}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Package className="h-5 w-5" />
          </div>
        </div>

        <div className="warm-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Low Stock Dishes
            </span>
            <p className="mt-1 text-2xl font-extrabold text-amber-400">
              {lowCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="warm-card flex items-center justify-between rounded-2xl p-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
              Out of Stock
            </span>
            <p className="mt-1 text-2xl font-extrabold text-rose-300">
              {outCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <XCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Add New Menu Item Form Card */}
      <div className="warm-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
                Add New Menu Item
              </h3>
              <p className="text-xs text-[#9e8f7d]">
                Strictly beef-free: Mutton, Chicken, Pizza, or Beverage dishes
                only.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/12 px-3 py-1 text-xs font-medium text-amber-300">
            {showAddForm ? "Hide Form" : "Open Form"}
          </span>
        </button>

        {showAddForm && (
          <form
            onSubmit={handleSubmit}
            className="border-t border-white/8 px-5 py-5 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Dish Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='e.g., Chicken Tandoori Pizza (10")'
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DishCategory)}
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
                >
                  {DISH_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Price (৳ BDT) *
                </label>
                <input
                  type="number"
                  min={10}
                  step={5}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g., 320"
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Initial Stock Qty *
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  placeholder="e.g., 20"
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Portion / Quantity *
                </label>
                <input
                  type="text"
                  value={portion}
                  onChange={(e) => setPortion(e.target.value)}
                  placeholder="e.g., 1 Plate (2pc Chicken, Fried Rice)"
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                  Prep Time
                </label>
                <input
                  type="text"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="e.g., 15 min"
                  className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#d8c8b6] mb-1.5">
                Description *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe flavors, ingredients, and style..."
                className="w-full resize-none rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            {/* Image URL + Quick Presets */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#d8c8b6]">
                <ImagePlus className="h-3.5 w-3.5 text-amber-400" />
                Food Image URL (Unsplash)
              </label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#8a7c6b] mr-1">
                  Quick Presets:
                </span>
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImage(preset.url)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] transition-colors cursor-pointer",
                      image === preset.url
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200 font-semibold"
                        : "border-white/10 bg-[#1a140f] text-[#a89a89] hover:text-[#faf6f0]"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#d8c8b6]">
                  <input
                    type="checkbox"
                    checked={isSpicy}
                    onChange={(e) => setIsSpicy(e.target.checked)}
                    className="accent-orange-500 h-4 w-4 rounded"
                  />
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  Mark as Spicy
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#d8c8b6]">
                  <input
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="accent-amber-500 h-4 w-4 rounded"
                  />
                  Featured / Popular
                </label>
              </div>

              <button
                type="submit"
                className="amber-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-[#120d08] cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Add Dish to Menu</span>
              </button>
            </div>

            {formError && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                {formError}
              </p>
            )}
          </form>
        )}
      </div>

      {/* Menu Inventory Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {menuItems.map((item) => {
          const isLow =
            item.inStock &&
            item.stockQty > 0 &&
            item.stockQty <= (item.lowStockThreshold ?? 8);

          return (
            <div
              key={item.id}
              className="warm-card flex flex-col gap-3.5 rounded-2xl p-4 sm:flex-row sm:items-center"
            >
              <FoodImage
                src={item.image}
                alt={item.name}
                className="h-22 w-full sm:w-22 shrink-0 rounded-xl"
                imgClassName={cn(!item.inStock && "grayscale opacity-60")}
              />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-serif text-base font-bold text-[#faf6f0]">
                        {item.name}
                      </p>
                      {isLow && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Low Stock
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#9e8f7d]">
                      {item.category} • {item.portion}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-amber-400">
                    {formatBDT(item.price)}
                  </span>
                </div>

                {/* Stock Quantity Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#9e8f7d] mr-1">
                      Stock:
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustMenuItemStock(item.id, -1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-[#120e0a] text-[#e6dacb] hover:border-amber-400/50 transition-colors cursor-pointer"
                      aria-label={`Decrease stock for ${item.name}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      value={item.stockQty}
                      aria-label={`${item.name} stock quantity`}
                      onChange={(e) =>
                        setMenuItemStockQty(item.id, Number(e.target.value))
                      }
                      className="w-14 rounded-lg border border-white/12 bg-[#120e0a] py-1 text-center text-xs font-bold text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => adjustMenuItemStock(item.id, 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-[#120e0a] text-[#e6dacb] hover:border-amber-400/50 transition-colors cursor-pointer"
                      aria-label={`Increase stock for ${item.name}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustMenuItemStock(item.id, 10)}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/12 px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                    >
                      +10
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMenuItemStock(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer",
                        item.inStock
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          : "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                      )}
                    >
                      {item.inStock ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>In Stock</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          <span>Out of Stock</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteMenuItem(item.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[11px] font-medium text-[#a89a89] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
