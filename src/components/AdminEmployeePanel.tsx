"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { EMPLOYEE_SHIFTS } from "@/data/initialData";
import type { Employee, EmployeeShift, SalaryStatus } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { Modal } from "@/components/Modal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { cn, formatBDT } from "@/lib/utils";

const FIELD =
  "w-full rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-3 text-base sm:text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none";

function StatusButton({
  emp,
  onToggle,
}: {
  emp: Employee;
  onToggle: () => void;
}) {
  const paid = emp.salaryStatus === "Paid";
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer",
        paid
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
          : "border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
      )}
      aria-label={`${emp.name}: ${paid ? "Paid" : "Pending"}. Tap to change.`}
    >
      {paid ? (
        <>
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Paid</span>
        </>
      ) : (
        <>
          <Clock className="h-3.5 w-3.5" />
          <span>Pending · Mark paid</span>
        </>
      )}
    </button>
  );
}

interface EmployeeFormProps {
  initial?: Employee;
  submitLabel: string;
  onSubmit: (data: Omit<Employee, "id">) => void;
}

function EmployeeForm({ initial, submitLabel, onSubmit }: EmployeeFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [shift, setShift] = useState<EmployeeShift>(initial?.shift ?? "Full Day");
  const [salary, setSalary] = useState(
    initial ? String(initial.monthlySalary) : ""
  );
  const [status, setStatus] = useState<SalaryStatus>(
    initial?.salaryStatus ?? "Pending"
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numericSalary = Number(salary);
    if (!name.trim() || !role.trim()) {
      setError("Please enter the employee's name and role.");
      return;
    }
    if (Number.isNaN(numericSalary) || numericSalary <= 0) {
      setError("Please enter a valid monthly salary in BDT.");
      return;
    }
    onSubmit({
      name: name.trim(),
      role: role.trim(),
      phone: phone.trim(),
      shift,
      monthlySalary: Math.round(numericSalary),
      salaryStatus: status,
      lastPaidDate: initial?.lastPaidDate,
      joinDate: initial?.joinDate ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Full name *
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Kamal Hossain"
            className={FIELD}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Role *
          </span>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g., Head Chef, Rider"
            className={FIELD}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Monthly salary (৳) *
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1000}
            step={500}
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            placeholder="e.g., 25000"
            className={FIELD}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Payment status
          </span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as SalaryStatus)}
            className={FIELD}
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Phone
          </span>
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="017XX-XXXXXX"
            className={FIELD}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#d8c8b6]">
            Shift
          </span>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value as EmployeeShift)}
            className={FIELD}
          >
            {EMPLOYEE_SHIFTS.map((s) => (
              <option key={s} value={s}>
                {s} shift
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="amber-glow-btn inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#120d08] cursor-pointer sm:w-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  );
}

export function AdminEmployeePanel() {
  const {
    employees,
    addEmployee,
    updateEmployee,
    toggleEmployeeSalaryStatus,
    deleteEmployee,
  } = useCafe();

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null);

  const summary = useMemo(() => {
    const totalPayroll = employees.reduce((s, e) => s + e.monthlySalary, 0);
    const paidTotal = employees
      .filter((e) => e.salaryStatus === "Paid")
      .reduce((s, e) => s + e.monthlySalary, 0);
    const dueTotal = totalPayroll - paidTotal;
    const paidCount = employees.filter((e) => e.salaryStatus === "Paid").length;
    return { totalPayroll, paidTotal, dueTotal, paidCount };
  }, [employees]);

  return (
    <div className="space-y-6">
      {/* Payroll KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="warm-card rounded-2xl p-4 sm:p-5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
            <Users className="h-3.5 w-3.5 text-sky-400" />
            Total Staff
          </span>
          <p className="mt-2 text-2xl font-extrabold text-[#faf6f0]">
            {employees.length}
          </p>
          <p className="mt-0.5 text-xs text-[#8a7c6b]">
            {summary.paidCount} paid this month
          </p>
        </div>

        <div className="warm-card rounded-2xl p-4 sm:p-5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
            <Wallet className="h-3.5 w-3.5 text-amber-400" />
            Monthly Payroll
          </span>
          <p className="mt-2 text-2xl font-extrabold text-amber-400">
            {formatBDT(summary.totalPayroll)}
          </p>
          <p className="mt-0.5 text-xs text-[#8a7c6b]">All active employees</p>
        </div>

        <div className="warm-card rounded-2xl p-4 sm:p-5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            Paid This Month
          </span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-400">
            {formatBDT(summary.paidTotal)}
          </p>
          <p className="mt-0.5 text-xs text-[#8a7c6b]">Disbursed salaries</p>
        </div>

        <div className="warm-card rounded-2xl p-4 sm:p-5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9e8f7d]">
            <Clock className="h-3.5 w-3.5 text-rose-400" />
            Salary Pending
          </span>
          <p className="mt-2 text-2xl font-extrabold text-rose-300">
            {formatBDT(summary.dueTotal)}
          </p>
          <p className="mt-0.5 text-xs text-[#8a7c6b]">
            {employees.length - summary.paidCount} employee(s) pending
          </p>
        </div>
      </div>

      {/* Header + add button */}
      <div className="warm-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
              Staff salaries
            </h3>
            <p className="text-xs text-[#9e8f7d]">
              Add, edit or remove employees and track who has been paid.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="amber-glow-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add employee</span>
        </button>
      </div>

      {employees.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#16110d] px-6 py-12 text-center">
          <Users className="mx-auto mb-2 h-9 w-9 text-amber-400/50" />
          <p className="font-serif text-lg font-bold text-[#faf6f0]">
            No employees yet
          </p>
          <p className="mt-1 text-xs text-[#9e8f7d]">
            Add your first team member to start tracking payroll.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile: card view */}
          <div className="space-y-3 md:hidden">
            {employees.map((emp) => (
              <article key={emp.id} className="warm-card rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#faf6f0]">{emp.name}</p>
                    <p className="text-xs text-[#9e8f7d]">
                      {emp.role} · {emp.shift}
                    </p>
                  </div>
                  <span className="shrink-0 text-base font-bold text-amber-400">
                    {formatBDT(emp.monthlySalary)}
                  </span>
                </div>
                {emp.phone && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#c9b9a6]">
                    <Phone className="h-3.5 w-3.5 text-amber-400" />
                    {emp.phone}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusButton
                    emp={emp}
                    onToggle={() => toggleEmployeeSalaryStatus(emp.id)}
                  />
                  <button
                    type="button"
                    onClick={() => setEditing(emp)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-xs font-semibold text-[#d8c8b6] transition-colors hover:border-amber-400/50 hover:text-amber-300 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(emp)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-2 text-xs font-semibold text-[#a89a89] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                    aria-label={`Remove ${emp.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                {emp.salaryStatus === "Paid" && emp.lastPaidDate && (
                  <p className="mt-2 text-[10px] text-[#8a7c6b]">
                    Paid on {emp.lastPaidDate}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* Tablet / desktop: scrollable table */}
          <div className="warm-card hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#120e0a] text-[11px] font-semibold text-[#9e8f7d]">
                    <th className="px-5 py-3.5">Employee</th>
                    <th className="px-4 py-3.5">Shift</th>
                    <th className="px-4 py-3.5">Contact</th>
                    <th className="px-4 py-3.5">Monthly salary</th>
                    <th className="px-4 py-3.5">Payment status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {employees.map((emp) => (
                    <tr
                      key={emp.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#faf6f0]">{emp.name}</p>
                        <p className="text-xs text-[#9e8f7d]">
                          {emp.role} · Joined {emp.joinDate}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="whitespace-nowrap rounded-full border border-white/10 bg-[#1a140f] px-2.5 py-1 text-xs font-medium text-[#d8c8b6]">
                          {emp.shift}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#c9b9a6]">
                        {emp.phone ? (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <Phone className="h-3.5 w-3.5 text-amber-400" />
                            {emp.phone}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-4 font-bold text-amber-400">
                        {formatBDT(emp.monthlySalary)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusButton
                          emp={emp}
                          onToggle={() => toggleEmployeeSalaryStatus(emp.id)}
                        />
                        {emp.salaryStatus === "Paid" && emp.lastPaidDate && (
                          <p className="mt-1 text-[10px] text-[#8a7c6b]">
                            Paid on {emp.lastPaidDate}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditing(emp)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs font-semibold text-[#d8c8b6] transition-colors hover:border-amber-400/50 hover:text-amber-300 cursor-pointer"
                            aria-label={`Edit ${emp.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(emp)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs font-semibold text-[#a89a89] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                            aria-label={`Remove ${emp.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        open={showAdd}
        title="Add employee"
        description="Chefs, cashiers, managers, helpers and riders."
        onClose={() => setShowAdd(false)}
        size="lg"
      >
        <EmployeeForm
          submitLabel="Save employee"
          onSubmit={(data) => {
            if (addEmployee(data)) setShowAdd(false);
          }}
        />
      </Modal>

      <Modal
        open={editing !== null}
        title="Edit employee"
        description={editing?.name}
        onClose={() => setEditing(null)}
        size="lg"
      >
        {editing && (
          <EmployeeForm
            key={editing.id}
            initial={editing}
            submitLabel="Save changes"
            onSubmit={(data) => {
              updateEmployee(editing.id, data);
              setEditing(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove employee?"
        message={`${pendingDelete?.name ?? "This employee"} will be removed from payroll. This can't be undone.`}
        confirmLabel="Remove"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteEmployee(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
