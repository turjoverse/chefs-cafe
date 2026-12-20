import type {
  Addon,
  DishCategory,
  Employee,
  EmployeeShift,
  Expense,
  ExpenseCategory,
  ExpensePeriod,
  MenuCategory,
  MenuItem,
  Order,
  StaffAccount,
} from "@/types";
import { calculateOrderPricing } from "@/lib/utils";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Ingredients",
  "Utilities",
  "Packaging",
  "Rent",
  "Maintenance",
  "Other",
];

/** Customer-friendly labels. Stored values stay unchanged for backward compatibility. */
export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  Ingredients: "Ingredients / Grocery",
  Utilities: "Utility Bills",
  Packaging: "Delivery / Packaging",
  Rent: "Rent",
  Maintenance: "Maintenance",
  Other: "Other",
};

export const EXPENSE_PERIODS: ExpensePeriod[] = ["Daily", "Monthly"];

export const EMPLOYEE_SHIFTS: EmployeeShift[] = [
  "Morning",
  "Evening",
  "Full Day",
];

export const STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: "admin@chefscafe.com",
    password: "admin123",
    name: "Arifuzzaman Khan",
    role: "admin",
    title: "Owner & General Manager",
  },
  {
    id: "staff@chefscafe.com",
    password: "staff123",
    name: "Sajib Ahmed",
    role: "staff",
    title: "Kitchen Supervisor",
  },
];

export const CATEGORIES: MenuCategory[] = [
  "All",
  "Biryani & Platters",
  "Fast Food",
  "Pizza",
  "Beverages",
];

export const DISH_CATEGORIES: DishCategory[] = [
  "Biryani & Platters",
  "Fast Food",
  "Pizza",
  "Beverages",
];

export const DHAKA_AREAS = [
  "Dhanmondi",
  "Banani",
  "Gulshan 1",
  "Gulshan 2",
  "Uttara",
  "Mirpur",
  "Mohammadpur",
  "Bashundhara R/A",
  "Baily Road",
  "Farmgate",
];

export const OPTIONAL_ADDONS: Addon[] = [
  { id: "addon-cheese", name: "Extra Cheese", price: 40, icon: "cheese" },
  { id: "addon-mayo", name: "Garlic Mayo Sauce", price: 30, icon: "sauce" },
  { id: "addon-egg", name: "Boiled Egg", price: 30, icon: "egg" },
  { id: "addon-fries", name: "Regular French Fries", price: 120, icon: "fries" },
  { id: "addon-drink", name: "Soft Drinks 250ml", price: 40, icon: "drink" },
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: "item-kacchi-mutton",
    name: "Kacchi Biryani (Mutton)",
    description:
      "Slow-cooked Old Dhaka style aromatic basmati rice layered with tender marinated mutton, saffron, ghee, and golden spiced potato.",
    portion: "1 Full Plate (Basmati, 2pc Mutton, Potato)",
    price: 450,
    category: "Biryani & Platters",
    image:
      "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 18,
    lowStockThreshold: 10,
    isPopular: true,
    isSpicy: true,
    prepTime: "20 min",
    badge: "Signature",
  },
  {
    id: "item-chicken-dum",
    name: "Chicken Dum Biryani",
    description:
      "Fragrant long-grain rice sealed and dum-cooked with spiced chicken roast piece, boiled egg, caramelized onions, and fresh mint.",
    portion: "1 Plate (1pc Chicken, 1 Egg)",
    price: 280,
    category: "Biryani & Platters",
    image:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 26,
    lowStockThreshold: 10,
    isPopular: true,
    isSpicy: false,
    prepTime: "15 min",
    badge: "Bestseller",
  },
  {
    id: "item-set-menu-1",
    name: "Chefs Special Set Menu 1",
    description:
      "A complete hearty combo featuring smoky egg fried rice, two golden crispy fried chicken pieces, sautéed seasonal veggies, and creamy coleslaw.",
    portion: "Fried Rice, 2pc Fried Chicken, Veg, Coleslaw",
    price: 350,
    category: "Biryani & Platters",
    image:
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 22,
    lowStockThreshold: 8,
    isPopular: true,
    isSpicy: false,
    prepTime: "18 min",
    badge: "Chef's Pick",
  },
  {
    id: "item-chili-onion-platter",
    name: "Chicken Chili Onion Platter",
    description:
      "Wok-tossed egg fried rice paired with spicy Indo-Bangla chicken chili onion gravy and crisp glazed chicken wings.",
    portion: "Egg Fried Rice, Chicken Chili Onion, Wings",
    price: 380,
    category: "Biryani & Platters",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 7,
    lowStockThreshold: 8,
    isSpicy: true,
    prepTime: "18 min",
    badge: "Spicy Hit",
  },
  {
    id: "item-classic-chicken-burger",
    name: "Chefs Classic Chicken Burger",
    description:
      "Char-grilled juicy chicken patty layered with cheddar cheese, crisp iceberg lettuce, fresh tomato, and house smoky sauce inside a toasted brioche bun.",
    portion: "1pc (Grilled Chicken Patty, Cheese)",
    price: 260,
    category: "Fast Food",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 30,
    lowStockThreshold: 10,
    isPopular: true,
    isSpicy: false,
    prepTime: "12 min",
  },
  {
    id: "item-crispy-chicken-burger",
    name: "Crispy Chicken Cheese Burger",
    description:
      "Crunch-coated buttermilk fried chicken fillet topped with double melted cheese, pickled gherkins, and creamy garlic mayo.",
    portion: "1pc (Crispy Patty, Melted Cheese)",
    price: 250,
    category: "Fast Food",
    image:
      "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 24,
    lowStockThreshold: 10,
    isSpicy: false,
    prepTime: "12 min",
    badge: "Crispy Fav",
  },
  {
    id: "item-bbq-chicken-pizza",
    name: 'BBQ Chicken Pizza (10")',
    description:
      "Stone-baked hand-tossed crust loaded with smoky BBQ glazed chicken chunks, red onions, capsicum, jalapeños, and bubbling mozzarella.",
    portion: "Medium (6 Slices)",
    price: 650,
    category: "Pizza",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 14,
    lowStockThreshold: 6,
    isPopular: true,
    isSpicy: true,
    prepTime: "22 min",
    badge: "Wood-Fired",
  },
  {
    id: "item-mint-lemonade",
    name: "Fresh Mint Lemonade",
    description:
      "Chilled garden mint leaves muddled with freshly squeezed Bangladeshi kagozi lemon, light rock salt, and sparkling crushed ice.",
    portion: "300ml Glass",
    price: 120,
    category: "Beverages",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 5,
    lowStockThreshold: 10,
    isSpicy: false,
    prepTime: "5 min",
    badge: "Refreshing",
  },
  {
    id: "item-cold-coffee",
    name: "Cold Coffee with Ice Cream",
    description:
      "Velvety dark-roast iced coffee blended thick with chilled milk and chocolate drizzle, crowned with a generous scoop of vanilla ice cream.",
    portion: "300ml Glass",
    price: 180,
    category: "Beverages",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
    inStock: true,
    stockQty: 20,
    lowStockThreshold: 8,
    isPopular: true,
    isSpicy: false,
    prepTime: "6 min",
    badge: "Cafe Classic",
  },
];

export const IMAGE_PRESETS: { label: string; url: string; category: DishCategory }[] = [
  {
    label: "Aromatic Biryani",
    url: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=80",
    category: "Biryani & Platters",
  },
  {
    label: "Rice & Chicken Platter",
    url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80",
    category: "Biryani & Platters",
  },
  {
    label: "Crispy Chicken Burger",
    url: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80",
    category: "Fast Food",
  },
  {
    label: "Artisan Chicken Pizza",
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
    category: "Pizza",
  },
  {
    label: "Iced Drink",
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80",
    category: "Beverages",
  },
  {
    label: "Cold Coffee",
    url: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
    category: "Beverages",
  },
];

const minutesAgo = (min: number) =>
  new Date(Date.now() - min * 60 * 1000).toISOString();

export function createInitialOrders(): Order[] {
  const kacchi = INITIAL_MENU_ITEMS[0];
  const chickenDum = INITIAL_MENU_ITEMS[1];
  const setMenu = INITIAL_MENU_ITEMS[2];
  const burger = INITIAL_MENU_ITEMS[5];
  const pizza = INITIAL_MENU_ITEMS[6];
  const lemonade = INITIAL_MENU_ITEMS[7];
  const coffee = INITIAL_MENU_ITEMS[8];

  const o1Subtotal = 450 * 2 + 30 * 2 + 120; // 2 Kacchi + 2 Boiled Egg + 1 Mint Lemonade = 1080
  const o2Subtotal = 650 + 40 + 180 * 2; // BBQ Pizza + Extra Cheese + 2 Cold Coffee = 1050
  const o3Subtotal = 350 + 250 + 30 + 120; // Set Menu 1 + Crispy Burger + Mayo + Fries = 750
  const o4Subtotal = 280 * 2 + 40 * 2; // 2 Chicken Dum Biryani + 2 Soft Drinks = 640

  return [
    {
      id: "CC-1044",
      createdAt: minutesAgo(8),
      updatedAt: minutesAgo(5),
      status: "Preparing in Kitchen",
      items: [
        {
          cartItemId: "demo-1",
          menuItem: kacchi,
          quantity: 2,
          addons: [OPTIONAL_ADDONS[2]],
          note: "Extra aloo if available, medium spice.",
          unitTotal: 480,
          lineTotal: 960,
        },
        {
          cartItemId: "demo-2",
          menuItem: lemonade,
          quantity: 1,
          addons: [],
          note: "Less sugar please.",
          unitTotal: 120,
          lineTotal: 120,
        },
      ],
      customer: {
        name: "Rafiqul Islam",
        phone: "01712-345678",
        address: "House 18, Road 27, Dhanmondi",
        area: "Dhanmondi",
      },
      payment: {
        method: "mfs",
        label: "bKash (Online / MFS)",
        mfsProvider: "bKash",
        mfsPhone: "01712-345678",
        trxId: "BL9K4M2X7Q",
        status: "Paid (Demo)",
      },
      pricing: calculateOrderPricing(o1Subtotal),
      estimatedMinutes: 30,
    },
    {
      id: "CC-1043",
      createdAt: minutesAgo(24),
      updatedAt: minutesAgo(10),
      status: "Ready / Out for Delivery",
      items: [
        {
          cartItemId: "demo-3",
          menuItem: pizza,
          quantity: 1,
          addons: [OPTIONAL_ADDONS[0]],
          note: "Well-done crust, extra oregano packets.",
          unitTotal: 690,
          lineTotal: 690,
        },
        {
          cartItemId: "demo-4",
          menuItem: coffee,
          quantity: 2,
          addons: [],
          note: "",
          unitTotal: 180,
          lineTotal: 360,
        },
      ],
      customer: {
        name: "Nusrat Jahan",
        phone: "01819-887766",
        address: "Flat 5B, Road 11, Banani",
        area: "Banani",
      },
      payment: {
        method: "card",
        label: "Card Payment",
        cardLast4: "4242",
        cardHolder: "Nusrat Jahan",
        status: "Paid (Demo)",
      },
      pricing: calculateOrderPricing(o2Subtotal),
      estimatedMinutes: 12,
    },
    {
      id: "CC-1042",
      createdAt: minutesAgo(3),
      updatedAt: minutesAgo(3),
      status: "Order Placed",
      items: [
        {
          cartItemId: "demo-5",
          menuItem: setMenu,
          quantity: 1,
          addons: [],
          note: "Send extra chili sauce.",
          unitTotal: 350,
          lineTotal: 350,
        },
        {
          cartItemId: "demo-6",
          menuItem: burger,
          quantity: 1,
          addons: [OPTIONAL_ADDONS[1], OPTIONAL_ADDONS[3]],
          note: "Cut burger in half.",
          unitTotal: 400,
          lineTotal: 400,
        },
      ],
      customer: {
        name: "Tanvir Ahmed",
        phone: "01911-554433",
        address: "Sector 7, Road 14, House 9",
        area: "Uttara",
      },
      payment: {
        method: "cod",
        label: "Cash on Delivery / Counter",
        status: "Pending",
      },
      pricing: calculateOrderPricing(o3Subtotal),
      estimatedMinutes: 35,
    },
    {
      id: "CC-1041",
      createdAt: minutesAgo(85),
      updatedAt: minutesAgo(42),
      status: "Completed",
      items: [
        {
          cartItemId: "demo-7",
          menuItem: chickenDum,
          quantity: 2,
          addons: [OPTIONAL_ADDONS[4]],
          note: "",
          unitTotal: 320,
          lineTotal: 640,
        },
      ],
      customer: {
        name: "Farhana Rahman",
        phone: "01678-221199",
        address: "Plot 22, Block C, Bashundhara R/A",
        area: "Bashundhara R/A",
      },
      payment: {
        method: "mfs",
        label: "Nagad (Online / MFS)",
        mfsProvider: "Nagad",
        mfsPhone: "01678-221199",
        trxId: "NGD77P9Q1R",
        status: "Paid (Demo)",
      },
      pricing: calculateOrderPricing(o4Subtotal),
      estimatedMinutes: 0,
    },
  ];
}

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "emp-101",
    name: "Kamal Hossain",
    role: "Head Chef",
    phone: "01711-220101",
    shift: "Full Day",
    monthlySalary: 45000,
    salaryStatus: "Paid",
    lastPaidDate: "2026-12-05",
    joinDate: "2024-02-01",
  },
  {
    id: "emp-102",
    name: "Sajib Ahmed",
    role: "Sous Chef (Biryani)",
    phone: "01812-330102",
    shift: "Full Day",
    monthlySalary: 32000,
    salaryStatus: "Paid",
    lastPaidDate: "2026-12-05",
    joinDate: "2024-04-15",
  },
  {
    id: "emp-103",
    name: "Rashedul Islam",
    role: "Pizza & Grill Chef",
    phone: "01913-440103",
    shift: "Evening",
    monthlySalary: 28000,
    salaryStatus: "Pending",
    joinDate: "2024-07-01",
  },
  {
    id: "emp-104",
    name: "Mithila Akter",
    role: "Cafe Manager",
    phone: "01614-550104",
    shift: "Full Day",
    monthlySalary: 35000,
    salaryStatus: "Pending",
    joinDate: "2024-03-10",
  },
  {
    id: "emp-105",
    name: "Naimur Rahman",
    role: "Cashier & Front Desk",
    phone: "01715-660105",
    shift: "Morning",
    monthlySalary: 18000,
    salaryStatus: "Paid",
    lastPaidDate: "2026-12-06",
    joinDate: "2024-09-01",
  },
  {
    id: "emp-106",
    name: "Sohel Rana",
    role: "Kitchen Helper",
    phone: "01816-770106",
    shift: "Full Day",
    monthlySalary: 14000,
    salaryStatus: "Pending",
    joinDate: "2025-01-12",
  },
  {
    id: "emp-107",
    name: "Shakil Mia",
    role: "Delivery Rider",
    phone: "01917-880107",
    shift: "Evening",
    monthlySalary: 16000,
    salaryStatus: "Pending",
    joinDate: "2025-03-01",
  },
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: "exp-1",
    title: "Mutton & Chicken Weekly Supply",
    category: "Ingredients",
    amount: 28500,
    date: "2026-12-18",
    note: "Karwan Bazar fresh butcher delivery (mutton & broiler chicken)",
  },
  {
    id: "exp-2",
    title: "Basmati Rice, Ghee & Spices",
    category: "Ingredients",
    amount: 14200,
    date: "2026-12-15",
    note: "50kg aromatic basmati rice, saffron, and garam masala",
  },
  {
    id: "exp-3",
    title: "Commercial Gas & Electricity Bill",
    category: "Utilities",
    amount: 11800,
    date: "2026-12-10",
    note: "December kitchen utility cycle",
  },
  {
    id: "exp-4",
    title: "Eco Food Boxes & Pizza Cartons",
    category: "Packaging",
    amount: 6400,
    date: "2026-12-12",
    note: "1,000 biryani boxes, 300 pizza boxes, cutlery packs",
  },
  {
    id: "exp-5",
    title: "Dhanmondi Cafe Space Rent",
    category: "Rent",
    amount: 45000,
    date: "2026-12-01",
    note: "Monthly rent — House 42, Road 10/A",
  },
];

