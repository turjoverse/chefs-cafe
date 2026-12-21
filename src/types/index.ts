export type MenuCategory =
  | "All"
  | "Biryani & Platters"
  | "Fast Food"
  | "Pizza"
  | "Beverages";

export type DishCategory = Exclude<MenuCategory, "All">;

export interface Addon {
  id: string;
  name: string;
  price: number;
  icon: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  portion: string;
  price: number;
  category: DishCategory;
  image: string;
  inStock: boolean;
  stockQty: number;
  lowStockThreshold?: number;
  isPopular?: boolean;
  isSpicy?: boolean;
  isVeg?: boolean;
  prepTime?: string;
  badge?: string;
}

export type StaffRole = "admin" | "staff";

export interface StaffAccount {
  id: string;
  password: string;
  name: string;
  role: StaffRole;
  title: string;
}

export interface AuthSession {
  id: string;
  name: string;
  role: StaffRole;
  title: string;
  loggedInAt: string;
}

export type EmployeeShift = "Morning" | "Evening" | "Full Day";
export type SalaryStatus = "Paid" | "Pending";

export interface Employee {
  id: string;
  name: string;
  role: string;
  phone: string;
  shift: EmployeeShift;
  monthlySalary: number;
  salaryStatus: SalaryStatus;
  lastPaidDate?: string;
  joinDate: string;
}

export type ExpenseCategory =
  | "Ingredients"
  | "Utilities"
  | "Packaging"
  | "Rent"
  | "Maintenance"
  | "Other";

export type ExpensePeriod = "Daily" | "Monthly";

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note?: string;
  /** Optional: whether this is a recurring daily or monthly cost. */
  period?: ExpensePeriod;
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  quantity: number;
  addons: Addon[];
  note: string;
  unitTotal: number;
  lineTotal: number;
}

export type OrderStatus =
  | "Order Placed"
  | "Preparing in Kitchen"
  | "Ready / Out for Delivery"
  | "Completed";

export type PaymentMethod = "cod" | "card" | "mfs";

export type MFSProvider = "bKash" | "Nagad" | "Rocket";

export interface PaymentDetails {
  method: PaymentMethod;
  label: string;
  mfsProvider?: MFSProvider;
  mfsPhone?: string;
  trxId?: string;
  cardLast4?: string;
  cardHolder?: string;
  status: "Pending" | "Paid (Demo)";
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  area: string;
}

export interface OrderPricing {
  subtotal: number;
  vat: number;
  deliveryCharge: number;
  total: number;
}

export interface Order {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  items: CartItem[];
  customer: CustomerDetails;
  payment: PaymentDetails;
  pricing: OrderPricing;
  estimatedMinutes: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "info" | "warning" | "error";
}
