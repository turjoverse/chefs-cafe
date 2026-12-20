"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Plus, Receipt, Trash2 } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_PERIODS,
} from "@/data/initialData";
import type { Expense, ExpenseCategory, ExpensePeriod } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { formatBDT } from "@/lib/utils";

const FIELD =
  "w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-3 text-base sm:text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none";

export function AdminExpensePanel() {
  const { expenses, addExpense, deleteExpense } = useCafe();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Ingredients");
  const [period, setPeriod] = useState<ExpensePeriod>("Daily");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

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

    const saved = addExpense({
      title: title.trim(),
      category,
      period,
      amount: Math.round(num),
      date,
      note: note.trim() || undefined,
    });
    if (!saved) return;

    setTitle("");
    setAmount("");
    setNote("");
  };

  return (
    <div className="space-y-6">
      {/* Add Expense Form */}
      <div className="warm-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
                Record an expense
              </h3>
              <p className="text-xs text-[#9e8f7d]">
                Rent, groceries, utility bills, delivery and packaging costs.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#120e0a] px-4 py-2 sm:text-right">
            <span className="block text-[11px] text-[#9e8f7d]">
              Total operational expenses
            </span>
            <span className="text-lg font-bold text-rose-300">
              {formatBDT(totalExpenses)}
            </span>
          </div>
        </div>

        <form onSubmit={handleAdd} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Expense title *"
              aria-label="Expense title"
              className={`${FIELD} lg:col-span-2`}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              aria-label="Expense category"
              className={FIELD}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {EXPENSE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as ExpensePeriod)}
              aria-label="Cost frequency"
              className={FIELD}
            >
              {EXPENSE_PERIODS.map((p) => (
                <option key={p} value={p}>
                  {p} cost
                </option>
              ))}
            </select>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={10}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (৳) *"
              aria-label="Amount in BDT"
              className={FIELD}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1fr_auto_auto]">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional vendor or receipt note"
              aria-label="Note"
              className={FIELD}
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Expense date"
              className={FIELD}
            />
            <button
              type="submit"
              className="amber-glow-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Add expense</span>
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
            >
              {error}
            </p>
          )}
        </form>
      </div>

      {expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#16110d] px-6 py-12 text-center">
          <Receipt className="mx-auto mb-2 h-9 w-9 text-amber-400/50" />
          <p className="font-serif text-lg font-bold text-[#faf6f0]">
            No expenses recorded
          </p>
          <p className="mt-1 text-xs text-[#9e8f7d]">
            Add your first cost above and it will appear in Profit &amp; Loss.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: card view */}
          <div className="space-y-3 md:hidden">
            {expenses.map((exp) => (
              <article key={exp.id} className="warm-card rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-[#faf6f0]">{exp.title}</h4>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        {EXPENSE_CATEGORY_LABELS[exp.category]}
                      </span>
                      {exp.period && (
                        <span className="rounded-full border border-white/12 px-2.5 py-0.5 text-[11px] text-[#c9b9a6]">
                          {exp.period}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-base font-bold text-rose-300">
                    −{formatBDT(exp.amount)}
                  </span>
                </div>
                {exp.note && (
                  <p className="mt-2 text-xs text-[#9e8f7d]">{exp.note}</p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <p className="inline-flex items-center gap-1 text-[11px] text-[#8a7c6b]">
                    <Calendar className="h-3 w-3" />
                    {exp.date}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(exp)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-xs font-semibold text-[#a89a89] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                    aria-label={`Delete ${exp.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Tablet / desktop: scrollable table */}
          <div className="warm-card hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#120e0a] text-[11px] font-semibold text-[#9e8f7d]">
                    <th className="px-5 py-3.5">Expense</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5 text-right">Amount</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {expenses.map((exp) => (
                    <tr
                      key={exp.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#faf6f0]">{exp.title}</p>
                        {exp.note && (
                          <p className="mt-0.5 max-w-xs text-xs text-[#9e8f7d]">
                            {exp.note}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="whitespace-nowrap rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                            {EXPENSE_CATEGORY_LABELS[exp.category]}
                          </span>
                          {exp.period && (
                            <span className="rounded-full border border-white/12 px-2.5 py-0.5 text-[11px] text-[#c9b9a6]">
                              {exp.period}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-[#c9b9a6]">
                        {exp.date}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right font-bold text-rose-300">
                        −{formatBDT(exp.amount)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setPendingDelete(exp)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs font-semibold text-[#a89a89] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                          aria-label={`Delete ${exp.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete expense?"
        message={`"${pendingDelete?.title ?? "This expense"}" will be removed and your profit & loss will update. This can't be undone.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteExpense(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
