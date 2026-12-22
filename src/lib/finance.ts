import type { Employee, Expense, ExpenseCategory, Order } from "@/types";

export interface FinancialSummary {
  /** Number of completed orders counted toward income. */
  completedOrders: number;
  /** Total Income / Sales Revenue = sum of totals of Completed orders (BDT). */
  totalIncome: number;
  foodSales: number;
  vatCollected: number;
  deliveryCollected: number;
  /** Value of orders still in the pipeline (not yet counted as income). */
  pendingOrderValue: number;
  pendingOrderCount: number;

  totalSalaries: number;
  paidSalaries: number;
  pendingSalaries: number;
  pendingSalaryCount: number;

  operationalExpenses: number;
  expensesByCategory: Record<ExpenseCategory, number>;

  /** Total Expenses = Salaries + Operational Expenses. */
  totalExpenses: number;
  /** Net Profit (positive) or Loss (negative). */
  netProfit: number;
  isProfit: boolean;
}

const EMPTY_CATEGORIES: Record<ExpenseCategory, number> = {
  Ingredients: 0,
  Utilities: 0,
  Packaging: 0,
  Rent: 0,
  Maintenance: 0,
  Other: 0,
};

export function computeFinancials(
  orders: Order[],
  employees: Employee[],
  expenses: Expense[]
): FinancialSummary {
  const completed = orders.filter((o) => o.status === "Completed");
  const open = orders.filter((o) => o.status !== "Completed");

  const totalIncome = completed.reduce((s, o) => s + o.pricing.total, 0);
  // Net of discounts, so Food sales + VAT + Delivery = Total income.
  const foodSales = completed.reduce(
    (s, o) => s + o.pricing.subtotal - (o.pricing.discount ?? 0),
    0
  );
  const vatCollected = completed.reduce((s, o) => s + o.pricing.vat, 0);
  const deliveryCollected = completed.reduce(
    (s, o) => s + o.pricing.deliveryCharge,
    0
  );
  const pendingOrderValue = open.reduce((s, o) => s + o.pricing.total, 0);

  const totalSalaries = employees.reduce((s, e) => s + e.monthlySalary, 0);
  const paidSalaries = employees
    .filter((e) => e.salaryStatus === "Paid")
    .reduce((s, e) => s + e.monthlySalary, 0);
  const pendingSalaries = totalSalaries - paidSalaries;
  const pendingSalaryCount = employees.filter(
    (e) => e.salaryStatus === "Pending"
  ).length;

  const expensesByCategory: Record<ExpenseCategory, number> = {
    ...EMPTY_CATEGORIES,
  };
  for (const exp of expenses) {
    expensesByCategory[exp.category] =
      (expensesByCategory[exp.category] ?? 0) + exp.amount;
  }
  const operationalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const totalExpenses = totalSalaries + operationalExpenses;
  const netProfit = totalIncome - totalExpenses;

  return {
    completedOrders: completed.length,
    totalIncome,
    foodSales,
    vatCollected,
    deliveryCollected,
    pendingOrderValue,
    pendingOrderCount: open.length,
    totalSalaries,
    paidSalaries,
    pendingSalaries,
    pendingSalaryCount,
    operationalExpenses,
    expensesByCategory,
    totalExpenses,
    netProfit,
    isProfit: netProfit >= 0,
  };
}
