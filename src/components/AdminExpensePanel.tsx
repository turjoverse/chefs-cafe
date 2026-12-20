"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Plus, Receipt, Trash2 } from "lucide-react";
import { EXPENSE_CATEGORIES } from "@/data/initialData";
import type { ExpenseCategory } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { formatBDT } from "@/lib/utils";

export function AdminExpensePanel() {
  const { expenses, addExpense, deleteExpense } = useCafe();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Ingredients");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const totalExpenses = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(amount);
    if (!title.trim()) {
      setError("Please enter an expense title.");
      return;
    }
    if (Number.isNaN(num) || num <= 0) {
      setError("Please enter a valid expense amount in BDT.");
      return;
    }

    addExpense({
      title: title.trim(),
      category,
      amount: Math.round(num),
      date,
      note: note.trim() || undefined,
    });

    setTitle("");
    setAmount("");
    setNote("");
  };

  return (
    <div className="space-y-6">
      {/* Add Expense Form */}
      <div className="warm-card rounded-2xl p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
                Record Cafe Expense
              </h3>
              <p className="text-xs text-[#9e8f7d]">
                Track daily ingredients (mutton/chicken), utilities, packaging,
                and rent.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#120e0a] px-4 py-2 text-right">
            <span className="block text-[10px] uppercase tracking-wider text-[#9e8f7d]">
              Total Recorded Expenses
            </span>
            <span className="text-lg font-bold text-rose-300">
              {formatBDT(totalExpenses)}
            </span>
          </div>
        </div>

        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Expense title (e.g., Fresh Spices) *"
              className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              aria-label="Expense category"
              className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              step={10}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (৳ BDT) *"
              className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Expense date"
              className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional vendor or receipt note..."
              className="flex-1 rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
            />
            <button
              type="submit"
              className="amber-glow-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-[#120d08] cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Add Expense</span>
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
        </form>
      </div>

      {/* Expense List */}
      <div className="space-y-3">
        {expenses.map((exp) => (
          <div
            key={exp.id}
            className="warm-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-semibold text-[#faf6f0]">{exp.title}</h4>
                <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  {exp.category}
                </span>
              </div>
              {exp.note && (
                <p className="mt-1 text-xs text-[#9e8f7d]">{exp.note}</p>
              )}
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#8a7c6b]">
                <Calendar className="h-3 w-3" />
                {exp.date}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-lg font-bold text-rose-300">
                −{formatBDT(exp.amount)}
              </span>
              <button
                type="button"
                onClick={() => deleteExpense(exp.id)}
                className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-[#a89a89] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
                aria-label={`Delete ${exp.title}`}
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
