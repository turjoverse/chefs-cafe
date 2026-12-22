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

export type DiscountKind = "combo" | "coupon" | "loyalty" | "delivery";

export interface DiscountLine {
  kind: DiscountKind;
  label: string;
  /** Taka saved. For kind "delivery" this is informational (already reflected in deliveryCharge). */
  amount: number;
}

export interface OrderPricing {
  /** Gross food total before any discount. */
  subtotal: number;
  vat: number;
  deliveryCharge: number;
  total: number;
  /** Total food discount (combo + coupon + loyalty). VAT is charged after it. */
  discount?: number;
  discounts?: DiscountLine[];
}

export interface ScheduleInfo {
  /** yyyy-mm-dd (local) */
  date: string;
  /** HH:MM slot start (24h) */
  slot: string;
  /** Human label saved at order time, e.g. "Tue 22 Dec, 1:00 PM – 1:30 PM" */
  label: string;
  /** ISO timestamp of the slot start, used for kitchen sorting */
  startsAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  itemId: string;
  rating: number;
  comment?: string;
  customerName: string;
  createdAt: string;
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
  couponCode?: string;
  loyaltyPointsRedeemed?: number;
  schedule?: ScheduleInfo;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: "success" | "info" | "warning" | "error";
}
