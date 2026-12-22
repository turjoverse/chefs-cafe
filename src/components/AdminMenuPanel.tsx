"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  ImagePlus,
  Minus,
  Package,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { DISH_CATEGORIES, IMAGE_PRESETS } from "@/data/initialData";
import type { DishCategory, MenuItem } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodImage } from "@/components/FoodImage";
import { Modal } from "@/components/Modal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { cn, formatBDT } from "@/lib/utils";

const FIELD =
  "w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-3 text-base sm:text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none";
const LABEL = "mb-1.5 block text-xs font-semibold text-[#d8c8b6]";

type MenuFormData = Omit<MenuItem, "id" | "inStock">;

interface MenuItemFormProps {
  initial?: MenuItem;
  submitLabel: string;
  onSubmit: (data: MenuFormData) => void;
}

/** Shared by "Add dish" and "Edit dish" so both stay in sync. */
function MenuItemForm({ initial, submitLabel, onSubmit }: MenuItemFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<DishCategory>(
    initial?.category ?? "Biryani & Platters"
  );
  const [portion, setPortion] = useState(initial?.portion ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [stockQty, setStockQty] = useState(
    initial ? String(initial.stockQty) : "20"
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState(initial?.image ?? IMAGE_PRESETS[0].url);
  const [prepTime, setPrepTime] = useState(initial?.prepTime ?? "15 min");
  const [isSpicy, setIsSpicy] = useState(initial?.isSpicy ?? false);
  const [isVeg, setIsVeg] = useState(initial?.isVeg ?? false);
  const [isPopular, setIsPopular] = useState(initial?.isPopular ?? false);
  const [formError, setFormError] = useState<string | null>(null);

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
      setFormError("Please enter a valid stock quantity.");
      return;
    }

    onSubmit({
      name: name.trim(),
      category,
      portion: portion.trim(),
      price: Math.round(numericPrice),
      stockQty: Math.round(numericStock),
      lowStockThreshold: initial?.lowStockThreshold ?? 8,
      description: description.trim(),
      image: image.trim() || IMAGE_PRESETS[0].url,
      prepTime: prepTime.trim() || "15 min",
      isSpicy,
      isVeg,
      isPopular,
      badge: initial ? initial.badge : "New",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className={LABEL}>Dish name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='e.g., Chicken Tandoori Pizza (10")'
            className={FIELD}
          />
        </div>
        <div>
          <label className={LABEL}>Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as DishCategory)}
            className={FIELD}
          >
            {DISH_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL}>Price (৳) *</label>
          <input
            type="number"
            inputMode="numeric"
            min={10}
            step={5}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g., 320"
            className={FIELD}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className={LABEL}>Portion / quantity *</label>
          <input
            type="text"
            value={portion}
            onChange={(e) => setPortion(e.target.value)}
            placeholder="e.g., 1 Plate (2pc Chicken, Fried Rice)"
            className={FIELD}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={LABEL}>Stock qty *</label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL}>Prep time</label>
            <input
              type="text"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              placeholder="15 min"
              className={FIELD}
            />
          </div>
        </div>
      </div>

      <div>
        <label className={LABEL}>Description *</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe flavors, ingredients, and style..."
          className={`${FIELD} resize-none`}
        />
      </div>

      <div className="space-y-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#d8c8b6]">
          <ImagePlus className="h-3.5 w-3.5 text-amber-400" />
          Food image URL
        </label>
        <input
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://images.unsplash.com/photo-..."
          className={FIELD}
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] text-[#8a7c6b]">Quick presets:</span>
          {IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setImage(preset.url)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] transition-colors cursor-pointer",
                image === preset.url
                  ? "border-amber-400/60 bg-amber-500/20 font-semibold text-amber-200"
                  : "border-white/10 bg-[#1a140f] text-[#a89a89] hover:text-[#faf6f0]"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-[#d8c8b6]">
            <input
              type="checkbox"
              checked={isSpicy}
              onChange={(e) => setIsSpicy(e.target.checked)}
              className="h-5 w-5 rounded accent-orange-500"
            />
            <Flame className="h-3.5 w-3.5 text-orange-400" />
            Spicy
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-[#d8c8b6]">
            <input
              type="checkbox"
              checked={isVeg}
              onChange={(e) => setIsVeg(e.target.checked)}
              className="h-5 w-5 rounded accent-emerald-500"
            />
            Vegetarian
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-[#d8c8b6]">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
              className="h-5 w-5 rounded accent-amber-500"
            />
            Featured / popular
          </label>
        </div>

        <button
          type="submit"
          className="amber-glow-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>{submitLabel}</span>
        </button>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
        >
          {formError}
        </p>
      )}
    </form>
  );
}

export function AdminMenuPanel() {
  const {
    menuItems,
    addMenuItem,
    updateMenuItem,
    toggleMenuItemStock,
    adjustMenuItemStock,
    setMenuItemStockQty,
    deleteMenuItem,
  } = useCafe();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MenuItem | null>(null);

  const totalUnits = menuItems.reduce((s, m) => s + m.stockQty, 0);
  const lowCount = menuItems.filter(
    (m) => m.inStock && m.stockQty <= (m.lowStockThreshold ?? 8)
  ).length;
  const outCount = menuItems.filter((m) => !m.inStock || m.stockQty === 0).length;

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
                Mutton, Chicken, Pizza, or Beverage dishes
                only.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/12 px-3 py-1 text-xs font-medium text-amber-300">
            {showAddForm ? "Hide Form" : "Open Form"}
          </span>
        </button>

        {showAddForm && (
          <div className="border-t border-white/8 px-4 py-5 sm:px-5">
            <MenuItemForm
              submitLabel="Add dish to menu"
              onSubmit={(data) => {
                if (addMenuItem(data)) setShowAddForm(false);
              }}
            />
          </div>
        )}
      </div>

      {/* Menu Inventory Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#120e0a] text-[#e6dacb] hover:border-amber-400/50 transition-colors cursor-pointer"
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
                      className="w-16 rounded-lg border border-white/12 bg-[#120e0a] py-2 text-center text-base font-bold text-[#faf6f0] focus:border-amber-400/60 focus:outline-none sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => adjustMenuItemStock(item.id, 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#120e0a] text-[#e6dacb] hover:border-amber-400/50 transition-colors cursor-pointer"
                      aria-label={`Increase stock for ${item.name}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustMenuItemStock(item.id, 10)}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/12 px-3 py-2.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                    >
                      +10
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMenuItemStock(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-3 py-2 text-[11px] font-bold transition-all cursor-pointer",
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
                      onClick={() => setEditing(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/12 px-3 py-2 text-[11px] font-semibold text-[#d8c8b6] hover:border-amber-400/50 hover:text-amber-300 transition-colors cursor-pointer"
                      aria-label={`Edit ${item.name}`}
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-2 text-[11px] font-medium text-[#a89a89] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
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

      <Modal
        open={editing !== null}
        title="Edit dish"
        description={editing?.name}
        onClose={() => setEditing(null)}
        size="lg"
      >
        {editing && (
          <MenuItemForm
            key={editing.id}
            initial={editing}
            submitLabel="Save changes"
            onSubmit={(data) => {
              updateMenuItem(editing.id, data);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this dish?"
        message={`"${pendingDelete?.name ?? "This dish"}" will disappear from the customer menu. Existing orders keep their copy. This can't be undone.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteMenuItem(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
