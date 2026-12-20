"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Phone,
  Plus,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { EMPLOYEE_SHIFTS } from "@/data/initialData";
import type { EmployeeShift } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { cn, formatBDT } from "@/lib/utils";

export function AdminEmployeePanel() {
  const {
    employees,
    addEmployee,
    toggleEmployeeSalaryStatus,
    updateEmployeeSalary,
    deleteEmployee,
  } = useCafe();

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [shift, setShift] = useState<EmployeeShift>("Full Day");
  const [salary, setSalary] = useState("");
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalPayroll = employees.reduce((s, e) => s + e.monthlySalary, 0);
    const paidTotal = employees
      .filter((e) => e.salaryStatus === "Paid")
      .reduce((s, e) => s + e.monthlySalary, 0);
    const dueTotal = totalPayroll - paidTotal;
    const paidCount = employees.filter((e) => e.salaryStatus === "Paid").length;
    return { totalPayroll, paidTotal, dueTotal, paidCount };
  }, [employees]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numericSalary = Number(salary);
    if (!name.trim() || !role.trim() || !phone.trim()) {
      setError("Please enter employee name, role, and phone number.");
      return;
    }
    if (Number.isNaN(numericSalary) || numericSalary <= 0) {
      setError("Please enter a valid monthly salary in BDT.");
      return;
    }

    addEmployee({
      name: name.trim(),
      role: role.trim(),
      phone: phone.trim(),
      shift,
      monthlySalary: Math.round(numericSalary),
      salaryStatus: "Unpaid",
      joinDate: new Date().toISOString().slice(0, 10),
    });

    setName("");
    setRole("");
    setPhone("");
    setSalary("");
    setShowAddForm(false);
  };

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
            Salary Due
          </span>
          <p className="mt-2 text-2xl font-extrabold text-rose-300">
            {formatBDT(summary.dueTotal)}
          </p>
          <p className="mt-0.5 text-xs text-[#8a7c6b]">
            {employees.length - summary.paidCount} employee(s) unpaid
          </p>
        </div>
      </div>

      {/* Add Employee Card */}
      <div className="warm-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#faf6f0]">
                Add New Employee
              </h3>
              <p className="text-xs text-[#9e8f7d]">
                Record chefs, cashiers, managers, helpers, and delivery riders.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-white/12 px-3 py-1 text-xs font-medium text-amber-300">
            {showAddForm ? "Hide Form" : "Add Staff"}
          </span>
        </button>

        {showAddForm && (
          <form
            onSubmit={handleAdd}
            className="border-t border-white/8 px-5 py-5 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name *"
                className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Role (e.g., Chef, Rider) *"
                className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XX-XXXXXX *"
                className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value as EmployeeShift)}
                aria-label="Employee shift"
                className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
              >
                {EMPLOYEE_SHIFTS.map((s) => (
                  <option key={s} value={s}>
                    {s} Shift
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1000}
                step={500}
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="Salary (৳) *"
                className="rounded-xl border border-white/12 bg-[#120e0a] px-3.5 py-2.5 text-sm text-[#faf6f0] placeholder:text-[#706354] focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="amber-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-[#120d08] cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Save Employee</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Employee Roster Table / Cards */}
      <div className="warm-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-[#120e0a] text-[11px] font-semibold uppercase tracking-wider text-[#9e8f7d]">
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Shift</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Monthly Salary (৳)</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {employees.map((emp) => (
                <tr
                  key={emp.id}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#faf6f0]">{emp.name}</p>
                    <p className="text-xs text-[#9e8f7d]">
                      {emp.role} • Joined {emp.joinDate}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full border border-white/10 bg-[#1a140f] px-2.5 py-1 text-xs font-medium text-[#d8c8b6]">
                      {emp.shift}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#c9b9a6]">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-amber-400" />
                      {emp.phone}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-amber-400 font-bold">৳</span>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        defaultValue={emp.monthlySalary}
                        aria-label={`${emp.name} monthly salary`}
                        onBlur={(e) => {
                          const next = Number(e.target.value);
                          if (!Number.isNaN(next) && next !== emp.monthlySalary) {
                            updateEmployeeSalary(emp.id, next);
                          }
                        }}
                        className="w-28 rounded-lg border border-white/12 bg-[#120e0a] px-2.5 py-1.5 text-xs font-bold text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => toggleEmployeeSalaryStatus(emp.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all cursor-pointer",
                        emp.salaryStatus === "Paid"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          : "border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                      )}
                    >
                      {emp.salaryStatus === "Paid" ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Paid</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          <span>Unpaid (Mark Paid)</span>
                        </>
                      )}
                    </button>
                    {emp.salaryStatus === "Paid" && emp.lastPaidDate && (
                      <p className="mt-1 text-[10px] text-[#8a7c6b]">
                        Paid on {emp.lastPaidDate}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteEmployee(emp.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-[#a89a89] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition-colors cursor-pointer"
                      aria-label={`Remove ${emp.name}`}
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
