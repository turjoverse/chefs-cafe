"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  Addon,
  AuthSession,
  CartItem,
  CustomerDetails,
  Employee,
  Expense,
  MenuItem,
  Order,
  OrderPricing,
  OrderStatus,
  PaymentDetails,
  Review,
  ScheduleInfo,
  ToastMessage,
} from "@/types";
import {
  createInitialOrders,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_MENU_ITEMS,
  MENU_ADDITIONS_V2,
  MENU_SEED_VERSION,
  STAFF_ACCOUNTS,
} from "@/data/initialData";
import { checkCoupon, computeOffers, loyaltyBalance, type OfferResult } from "@/lib/offers";
import {
  calculateUnitTotal,
  generateOrderId,
  getCartSignature,
} from "@/lib/utils";

const STORAGE_KEYS = {
  MENU: "chefs_cafe_menu_v1",
  MENU_SEED: "chefs_cafe_menu_seed_v1",
  FAVORITES: "chefs_cafe_favorites_v1",
  REVIEWS: "chefs_cafe_reviews_v1",
  CART: "chefs_cafe_cart_v1",
  ORDERS: "chefs_cafe_orders_v1",
  LAST_ORDER_ID: "chefs_cafe_last_order_id_v1",
  EMPLOYEES: "chefs_cafe_employees_v1",
  EXPENSES: "chefs_cafe_expenses_v1",
  AUTH_SESSION: "chefs_cafe_auth_session_v1",
} as const;

interface CafeContextValue {
  menuItems: MenuItem[];
  cart: CartItem[];
  orders: Order[];
  employees: Employee[];
  expenses: Expense[];
  authSession: AuthSession | null;
  /** True right after an explicit logout so route guards skip the ?next= param. */
  justLoggedOut: boolean;
  lastOrderId: string | null;
  isHydrated: boolean;
  isCartOpen: boolean;
  selectedItemForModal: MenuItem | null;
  toasts: ToastMessage[];
  cartCount: number;
  cartSubtotal: number;
  cartPricing: OrderPricing;
  appliedOffers: Pick<OfferResult, "combos" | "coupon" | "couponError" | "redeemedPoints">;
  couponCode: string | null;
  applyCoupon: (code: string) => { ok: boolean; error?: string };
  removeCoupon: () => void;
  redeemPoints: number;
  setRedeemPoints: (points: number) => void;
  reviews: Review[];
  addReviews: (
    orderId: string,
    ratings: { itemId: string; rating: number }[],
    comment: string
  ) => boolean;
  openCart: () => void;
  closeCart: () => void;
  setSelectedItemForModal: (item: MenuItem | null) => void;
  favoriteIds: string[];
  toggleFavorite: (itemId: string) => void;
  addToCart: (
    menuItem: MenuItem,
    quantity: number,
    addons: Addon[],
    note: string,
    options?: { silent?: boolean }
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  placeOrder: (
    customer: CustomerDetails,
    payment: PaymentDetails,
    extras?: { schedule?: ScheduleInfo }
  ) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addMenuItem: (item: Omit<MenuItem, "id" | "inStock">) => MenuItem | null;
  updateMenuItem: (
    itemId: string,
    patch: Partial<Omit<MenuItem, "id">>
  ) => void;
  toggleMenuItemStock: (itemId: string) => void;
  adjustMenuItemStock: (itemId: string, delta: number) => void;
  setMenuItemStockQty: (itemId: string, qty: number) => void;
  deleteMenuItem: (itemId: string) => void;
  addEmployee: (emp: Omit<Employee, "id">) => Employee | null;
  updateEmployee: (
    employeeId: string,
    patch: Partial<Omit<Employee, "id">>
  ) => void;
  toggleEmployeeSalaryStatus: (employeeId: string) => void;
  updateEmployeeSalary: (employeeId: string, monthlySalary: number) => void;
  deleteEmployee: (employeeId: string) => void;
  addExpense: (exp: Omit<Expense, "id">) => Expense | null;
  deleteExpense: (expenseId: string) => void;
  loginStaff: (
    id: string,
    password: string
  ) => { ok: boolean; error?: string; session?: AuthSession };
  logoutStaff: () => void;
  resetDemoData: () => void;
  showToast: (
    title: string,
    type?: ToastMessage["type"],
    description?: string
  ) => void;
  dismissToast: (id: string) => void;
}

const CafeContext = createContext<CafeContextValue | undefined>(undefined);

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeMenuItem(item: MenuItem): MenuItem {
  const defaultItem = INITIAL_MENU_ITEMS.find((d) => d.id === item.id);
  const stockQty =
    typeof item.stockQty === "number" && !Number.isNaN(item.stockQty)
      ? Math.max(0, Math.round(item.stockQty))
      : item.inStock
      ? defaultItem?.stockQty ?? 15
      : 0;
  return {
    ...item,
    isVeg: item.isVeg ?? defaultItem?.isVeg,
    stockQty,
    lowStockThreshold:
      typeof item.lowStockThreshold === "number"
        ? item.lowStockThreshold
        : defaultItem?.lowStockThreshold ?? 8,
  };
}

function normalizeEmployee(emp: Employee): Employee {
  // Older saved data used "Unpaid"; the app now calls it "Pending".
  const raw = emp.salaryStatus as string;
  return { ...emp, salaryStatus: raw === "Paid" ? "Paid" : "Pending" };
}

/**
 * Rebuild the session from the known demo accounts so a stale or hand-edited
 * localStorage entry can never grant a role it shouldn't.
 */
function resolveSession(stored: AuthSession | null): AuthSession | null {
  if (!stored || typeof stored.id !== "string") return null;
  const account = STAFF_ACCOUNTS.find(
    (acc) => acc.id.toLowerCase() === stored.id.toLowerCase()
  );
  if (!account) return null;
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    title: account.title,
    loggedInAt: stored.loggedInAt ?? new Date().toISOString(),
  };
}

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [redeemPoints, setRedeemPointsState] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedItemForModal, setSelectedItemForModal] =
    useState<MenuItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    queueMicrotask(() => {
      const storedMenu = safeReadStorage<MenuItem[] | null>(
        STORAGE_KEYS.MENU,
        null
      );
      const storedCart = safeReadStorage<CartItem[]>(STORAGE_KEYS.CART, []);
      const storedOrders = safeReadStorage<Order[] | null>(
        STORAGE_KEYS.ORDERS,
        null
      );
      const storedEmployees = safeReadStorage<Employee[] | null>(
        STORAGE_KEYS.EMPLOYEES,
        null
      );
      const storedExpenses = safeReadStorage<Expense[] | null>(
        STORAGE_KEYS.EXPENSES,
        null
      );
      const storedAuth = safeReadStorage<AuthSession | null>(
        STORAGE_KEYS.AUTH_SESSION,
        null
      );
      const storedLastId = safeReadStorage<string | null>(
        STORAGE_KEYS.LAST_ORDER_ID,
        null
      );

      if (storedMenu && Array.isArray(storedMenu) && storedMenu.length > 0) {
        let menu = storedMenu.map(normalizeMenuItem);
        // One-time merge of newly shipped dishes into an existing saved menu.
        // Only the new ids are added, so dishes the owner deleted stay deleted.
        const seededVersion = Number(
          window.localStorage.getItem(STORAGE_KEYS.MENU_SEED) ?? 1
        );
        if (seededVersion < MENU_SEED_VERSION) {
          const have = new Set(menu.map((m) => m.id));
          menu = [
            ...menu,
            ...MENU_ADDITIONS_V2.filter((m) => !have.has(m.id)),
          ];
        }
        window.localStorage.setItem(
          STORAGE_KEYS.MENU_SEED,
          String(MENU_SEED_VERSION)
        );
        setMenuItems(menu);
      } else {
        setMenuItems(INITIAL_MENU_ITEMS);
        window.localStorage.setItem(
          STORAGE_KEYS.MENU,
          JSON.stringify(INITIAL_MENU_ITEMS)
        );
        window.localStorage.setItem(
          STORAGE_KEYS.MENU_SEED,
          String(MENU_SEED_VERSION)
        );
      }

      const storedFavorites = safeReadStorage<string[]>(
        STORAGE_KEYS.FAVORITES,
        []
      );
      setFavoriteIds(
        Array.isArray(storedFavorites)
          ? storedFavorites.filter((id) => typeof id === "string")
          : []
      );

      const storedReviews = safeReadStorage<Review[]>(STORAGE_KEYS.REVIEWS, []);
      setReviews(Array.isArray(storedReviews) ? storedReviews : []);

      setCart(Array.isArray(storedCart) ? storedCart : []);

      if (
        storedOrders &&
        Array.isArray(storedOrders) &&
        storedOrders.length > 0
      ) {
        setOrders(storedOrders);
      } else {
        const defaults = createInitialOrders();
        setOrders(defaults);
        window.localStorage.setItem(
          STORAGE_KEYS.ORDERS,
          JSON.stringify(defaults)
        );
      }

      if (
        storedEmployees &&
        Array.isArray(storedEmployees) &&
        storedEmployees.length > 0
      ) {
        setEmployees(storedEmployees.map(normalizeEmployee));
      } else {
        setEmployees(INITIAL_EMPLOYEES);
        window.localStorage.setItem(
          STORAGE_KEYS.EMPLOYEES,
          JSON.stringify(INITIAL_EMPLOYEES)
        );
      }

      if (storedExpenses && Array.isArray(storedExpenses)) {
        setExpenses(storedExpenses);
      } else {
        setExpenses(INITIAL_EXPENSES);
        window.localStorage.setItem(
          STORAGE_KEYS.EXPENSES,
          JSON.stringify(INITIAL_EXPENSES)
        );
      }

      setAuthSession(resolveSession(storedAuth));
      setLastOrderId(storedLastId);
      setIsHydrated(true);
    });
  }, []);

  // Cross-tab synchronization for live Order Tracking <-> Admin Dashboard updates
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      try {
        if (e.key === STORAGE_KEYS.ORDERS && e.newValue) {
          setOrders(JSON.parse(e.newValue) as Order[]);
        } else if (e.key === STORAGE_KEYS.MENU && e.newValue) {
          setMenuItems((JSON.parse(e.newValue) as MenuItem[]).map(normalizeMenuItem));
        } else if (e.key === STORAGE_KEYS.CART && e.newValue) {
          setCart(JSON.parse(e.newValue) as CartItem[]);
        } else if (e.key === STORAGE_KEYS.EMPLOYEES && e.newValue) {
          setEmployees(
            (JSON.parse(e.newValue) as Employee[]).map(normalizeEmployee)
          );
        } else if (e.key === STORAGE_KEYS.EXPENSES && e.newValue) {
          setExpenses(JSON.parse(e.newValue) as Expense[]);
        } else if (e.key === STORAGE_KEYS.AUTH_SESSION) {
          setAuthSession(
            e.newValue
              ? resolveSession(JSON.parse(e.newValue) as AuthSession)
              : null
          );
        } else if (e.key === STORAGE_KEYS.LAST_ORDER_ID && e.newValue) {
          setLastOrderId(JSON.parse(e.newValue) as string | null);
        }
      } catch {
        // Ignore malformed storage events
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuItems));
  }, [menuItems, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
  }, [reviews, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.FAVORITES,
      JSON.stringify(favoriteIds)
    );
  }, [favoriteIds, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.EMPLOYEES,
      JSON.stringify(employees)
    );
  }, [employees, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    if (authSession) {
      window.localStorage.setItem(
        STORAGE_KEYS.AUTH_SESSION,
        JSON.stringify(authSession)
      );
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  }, [authSession, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(
      STORAGE_KEYS.LAST_ORDER_ID,
      JSON.stringify(lastOrderId)
    );
  }, [lastOrderId, isHydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      type: ToastMessage["type"] = "success",
      description?: string
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addToCart = useCallback(
    (
      menuItem: MenuItem,
      quantity: number,
      addons: Addon[],
      note: string,
      options?: { silent?: boolean }
    ) => {
      const trimmedNote = note.trim();
      const unitTotal = calculateUnitTotal(menuItem.price, addons);
      const signature = getCartSignature(menuItem.id, addons, trimmedNote);

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => {
          const itemSig = getCartSignature(
            item.menuItem.id,
            item.addons,
            item.note
          );
          return itemSig === signature;
        });

        if (existingIndex !== -1) {
          const updated = [...prev];
          const existing = updated[existingIndex];
          const newQty = existing.quantity + quantity;
          updated[existingIndex] = {
            ...existing,
            quantity: newQty,
            lineTotal: existing.unitTotal * newQty,
          };
          return updated;
        }

        const newItem: CartItem = {
          cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          menuItem,
          quantity,
          addons,
          note: trimmedNote,
          unitTotal,
          lineTotal: unitTotal * quantity,
        };
        return [...prev, newItem];
      });

      if (!options?.silent) {
        showToast(
          `Added ${menuItem.name}`,
          "success",
          `${quantity} item${quantity > 1 ? "s" : ""}${
            addons.length > 0 ? ` • ${addons.length} add-on(s)` : ""
          }`
        );
      }
    },
    [showToast]
  );

  const toggleFavorite = useCallback((itemId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId !== cartItemId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: nextQty,
            lineTotal: item.unitTotal * nextQty,
          };
        })
        .filter(Boolean) as CartItem[]
    );
  }, []);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      showToast("Item removed from cart", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.lineTotal, 0),
    [cart]
  );

  const offers = useMemo(
    () => computeOffers({ cart, subtotal: cartSubtotal, couponCode, redeemPoints }),
    [cart, cartSubtotal, couponCode, redeemPoints]
  );
  const cartPricing = offers.pricing;
  const appliedOffers = useMemo(
    () => ({
      combos: offers.combos,
      coupon: offers.coupon,
      couponError: offers.couponError,
      redeemedPoints: offers.redeemedPoints,
    }),
    [offers]
  );

  const applyCoupon = useCallback(
    (code: string) => {
      const check = checkCoupon(code, cartSubtotal);
      if (!check.ok || !check.coupon) {
        return { ok: false, error: check.error };
      }
      setCouponCode(check.coupon.code);
      showToast(`Coupon ${check.coupon.code} applied`, "success", check.coupon.description);
      return { ok: true };
    },
    [cartSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const setRedeemPoints = useCallback(
    (points: number) => setRedeemPointsState(Math.max(0, Math.round(points || 0))),
    []
  );

  const addReviews = useCallback(
    (
      orderId: string,
      ratings: { itemId: string; rating: number }[],
      comment: string
    ) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order || order.status !== "Completed") {
        showToast("Reviews open once the order is completed", "warning");
        return false;
      }
      const valid = ratings.filter((r) => r.rating >= 1 && r.rating <= 5);
      if (valid.length === 0) return false;
      const now = new Date().toISOString();
      const trimmed = comment.trim().slice(0, 280);
      setReviews((prev) => {
        const already = new Set(
          prev.filter((r) => r.orderId === orderId).map((r) => r.itemId)
        );
        const fresh: Review[] = valid
          .filter((r) => !already.has(r.itemId))
          .map((r) => ({
            id: `rv-${orderId}-${r.itemId}`,
            orderId,
            itemId: r.itemId,
            rating: Math.round(r.rating),
            comment: trimmed || undefined,
            customerName: order.customer.name.split(" ")[0] || "Customer",
            createdAt: now,
          }));
        return [...prev, ...fresh];
      });
      showToast("Thanks for your review!", "success", "It helps other customers choose.");
      return true;
    },
    [orders, showToast]
  );

  const placeOrder = useCallback(
    (
      customer: CustomerDetails,
      payment: PaymentDetails,
      extras?: { schedule?: ScheduleInfo }
    ): Order => {
      const orderId = generateOrderId(orders);
      const now = new Date().toISOString();

      // Re-check loyalty points against this phone's real balance.
      const balance = loyaltyBalance(orders, customer.phone);
      const finalOffers =
        offers.redeemedPoints > balance
          ? computeOffers({
              cart,
              subtotal: cartSubtotal,
              couponCode,
              redeemPoints: balance,
            })
          : offers;

      const newOrder: Order = {
        id: orderId,
        createdAt: now,
        updatedAt: now,
        status: "Order Placed",
        items: cart,
        customer,
        payment,
        pricing: finalOffers.pricing,
        estimatedMinutes: 35,
        ...(finalOffers.coupon ? { couponCode: finalOffers.coupon.code } : {}),
        ...(finalOffers.redeemedPoints > 0
          ? { loyaltyPointsRedeemed: finalOffers.redeemedPoints }
          : {}),
        ...(extras?.schedule ? { schedule: extras.schedule } : {}),
      };

      // Deduct stock quantity automatically based on ordered items
      const qtyByItemId = new Map<string, number>();
      for (const ci of cart) {
        qtyByItemId.set(
          ci.menuItem.id,
          (qtyByItemId.get(ci.menuItem.id) ?? 0) + ci.quantity
        );
      }

      if (qtyByItemId.size > 0) {
        setMenuItems((prev) =>
          prev.map((item) => {
            const ordered = qtyByItemId.get(item.id);
            if (!ordered) return item;
            const nextQty = Math.max(0, item.stockQty - ordered);
            return {
              ...item,
              stockQty: nextQty,
              inStock: nextQty > 0 ? item.inStock : false,
            };
          })
        );
      }

      setOrders((prev) => [newOrder, ...prev]);
      setLastOrderId(orderId);
      setCouponCode(null);
      setRedeemPointsState(0);
      setCart([]);
      setIsCartOpen(false);
      showToast(
        `Order ${orderId} confirmed!`,
        "success",
        "Redirecting to live order tracking..."
      );
      return newOrder;
    },
    [cart, cartSubtotal, couponCode, offers, orders, showToast]
  );

  const isLoggedIn = authSession !== null;
  const isAdmin = authSession?.role === "admin";

  const denyAction = useCallback(
    (description = "This action is limited to the Admin / Owner account.") => {
      showToast("Access Denied", "error", description);
    },
    [showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      if (!isLoggedIn) {
        denyAction("Sign in to the Staff Portal to update orders.");
        return;
      }
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const etaMap: Record<OrderStatus, number> = {
            "Order Placed": 35,
            "Preparing in Kitchen": 25,
            "Ready / Out for Delivery": 12,
            Completed: 0,
          };
          return {
            ...order,
            status,
            updatedAt: new Date().toISOString(),
            estimatedMinutes: etaMap[status],
          };
        })
      );
      showToast(`${orderId} updated`, "info", `Status changed to "${status}"`);
    },
    [isLoggedIn, denyAction, showToast]
  );

  const addMenuItem = useCallback(
    (itemData: Omit<MenuItem, "id" | "inStock">): MenuItem | null => {
      if (!isAdmin) {
        denyAction();
        return null;
      }
      const safeQty = Math.max(0, Math.round(itemData.stockQty || 0));
      const newItem: MenuItem = {
        ...itemData,
        stockQty: safeQty,
        lowStockThreshold: itemData.lowStockThreshold ?? 8,
        id: `item-custom-${Date.now()}`,
        inStock: safeQty > 0,
      };
      setMenuItems((prev) => [newItem, ...prev]);
      showToast("New dish added to menu", "success", newItem.name);
      return newItem;
    },
    [isAdmin, denyAction, showToast]
  );

  const updateMenuItem = useCallback(
    (itemId: string, patch: Partial<Omit<MenuItem, "id">>) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      let updatedName = "";
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          const next: MenuItem = { ...item, ...patch };
          const qty = Math.max(0, Math.round(next.stockQty || 0));
          next.stockQty = qty;
          // Keep In Stock consistent with quantity when quantity is edited.
          if (patch.stockQty !== undefined && patch.inStock === undefined) {
            next.inStock = qty > 0;
          }
          updatedName = next.name;
          return next;
        })
      );
      showToast("Menu item updated", "success", updatedName || undefined);
    },
    [isAdmin, denyAction, showToast]
  );

  const toggleMenuItemStock = useCallback(
    (itemId: string) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      let targetName = "";
      let nextState = true;
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          targetName = item.name;
          nextState = !item.inStock;
          return {
            ...item,
            inStock: nextState,
            stockQty: nextState && item.stockQty === 0 ? 10 : item.stockQty,
          };
        })
      );
      if (targetName) {
        showToast(
          targetName,
          nextState ? "success" : "warning",
          nextState ? "Marked as In Stock" : "Marked as Out of Stock"
        );
      }
    },
    [isAdmin, denyAction, showToast]
  );

  const adjustMenuItemStock = useCallback(
    (itemId: string, delta: number) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          const nextQty = Math.max(0, item.stockQty + delta);
          return {
            ...item,
            stockQty: nextQty,
            inStock: nextQty > 0 ? true : false,
          };
        })
      );
    },
    [isAdmin, denyAction]
  );

  const setMenuItemStockQty = useCallback(
    (itemId: string, qty: number) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      const safeQty = Math.max(0, Math.round(qty || 0));
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            stockQty: safeQty,
            inStock: safeQty > 0,
          };
        })
      );
    },
    [isAdmin, denyAction]
  );

  const deleteMenuItem = useCallback(
    (itemId: string) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      const target = menuItems.find((i) => i.id === itemId);
      setMenuItems((prev) => prev.filter((item) => item.id !== itemId));
      if (target) {
        showToast("Menu item removed", "info", target.name);
      }
    },
    [isAdmin, denyAction, menuItems, showToast]
  );

  // Employee & Salary actions (admin only)
  const addEmployee = useCallback(
    (empData: Omit<Employee, "id">): Employee | null => {
      if (!isAdmin) {
        denyAction();
        return null;
      }
      const newEmp: Employee = {
        ...empData,
        id: `emp-${Date.now().toString().slice(-5)}`,
      };
      setEmployees((prev) => [newEmp, ...prev]);
      showToast("Employee added", "success", newEmp.name);
      return newEmp;
    },
    [isAdmin, denyAction, showToast]
  );

  const updateEmployee = useCallback(
    (employeeId: string, patch: Partial<Omit<Employee, "id">>) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      let updatedName = "";
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== employeeId) return emp;
          const next: Employee = { ...emp, ...patch };
          next.monthlySalary = Math.max(0, Math.round(next.monthlySalary || 0));
          // Stamp the pay date when an edit flips the status to Paid.
          if (
            patch.salaryStatus === "Paid" &&
            emp.salaryStatus !== "Paid" &&
            !patch.lastPaidDate
          ) {
            next.lastPaidDate = new Date().toISOString().slice(0, 10);
          }
          updatedName = next.name;
          return next;
        })
      );
      showToast("Employee updated", "success", updatedName || undefined);
    },
    [isAdmin, denyAction, showToast]
  );

  const toggleEmployeeSalaryStatus = useCallback(
    (employeeId: string) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      let targetName = "";
      let nextStatus: Employee["salaryStatus"] = "Paid";
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== employeeId) return emp;
          targetName = emp.name;
          nextStatus = emp.salaryStatus === "Paid" ? "Pending" : "Paid";
          return {
            ...emp,
            salaryStatus: nextStatus,
            lastPaidDate:
              nextStatus === "Paid"
                ? new Date().toISOString().slice(0, 10)
                : emp.lastPaidDate,
          };
        })
      );
      if (targetName) {
        showToast(
          `${targetName} salary updated`,
          nextStatus === "Paid" ? "success" : "warning",
          `Marked as ${nextStatus}`
        );
      }
    },
    [isAdmin, denyAction, showToast]
  );

  const updateEmployeeSalary = useCallback(
    (employeeId: string, monthlySalary: number) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      const safeSalary = Math.max(0, Math.round(monthlySalary || 0));
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === employeeId ? { ...emp, monthlySalary: safeSalary } : emp
        )
      );
      showToast("Salary updated", "info");
    },
    [isAdmin, denyAction, showToast]
  );

  const deleteEmployee = useCallback(
    (employeeId: string) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      const target = employees.find((e) => e.id === employeeId);
      setEmployees((prev) => prev.filter((e) => e.id !== employeeId));
      if (target) {
        showToast("Employee removed", "info", target.name);
      }
    },
    [isAdmin, denyAction, employees, showToast]
  );

  // Expense actions (admin only)
  const addExpense = useCallback(
    (expData: Omit<Expense, "id">): Expense | null => {
      if (!isAdmin) {
        denyAction();
        return null;
      }
      const newExp: Expense = {
        ...expData,
        id: `exp-${Date.now().toString().slice(-6)}`,
      };
      setExpenses((prev) => [newExp, ...prev]);
      showToast("Expense recorded", "info", newExp.title);
      return newExp;
    },
    [isAdmin, denyAction, showToast]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      if (!isAdmin) {
        denyAction();
        return;
      }
      setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      showToast("Expense deleted", "info");
    },
    [isAdmin, denyAction, showToast]
  );

  // Staff & Admin Auth (demo LocalStorage gate)
  const loginStaff = useCallback(
    (id: string, password: string) => {
      const normalizedId = id.trim().toLowerCase();
      const matched = STAFF_ACCOUNTS.find(
        (acc) => acc.id.toLowerCase() === normalizedId && acc.password === password
      );

      if (!matched) {
        return {
          ok: false,
          error: "Incorrect email or password. Check the details and try again.",
        };
      }

      const session: AuthSession = {
        id: matched.id,
        name: matched.name,
        role: matched.role,
        title: matched.title,
        loggedInAt: new Date().toISOString(),
      };
      setAuthSession(session);
      setJustLoggedOut(false);
      showToast(
        `Welcome, ${matched.name}`,
        "success",
        matched.role === "admin"
          ? "Signed in as Admin / Owner"
          : "Signed in as Kitchen Staff"
      );
      return { ok: true, session };
    },
    [showToast]
  );

  const logoutStaff = useCallback(() => {
    setAuthSession(null);
    setJustLoggedOut(true);
    showToast("Signed out", "info", "See you next shift!");
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    if (!isAdmin) {
      denyAction();
      return;
    }
    const defaults = createInitialOrders();
    setMenuItems(INITIAL_MENU_ITEMS);
    setOrders(defaults);
    setEmployees(INITIAL_EMPLOYEES);
    setExpenses(INITIAL_EXPENSES);
    setCart([]);
    setLastOrderId(null);
    window.localStorage.setItem(
      STORAGE_KEYS.MENU,
      JSON.stringify(INITIAL_MENU_ITEMS)
    );
    window.localStorage.setItem(STORAGE_KEYS.MENU_SEED, String(MENU_SEED_VERSION));
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(defaults));
    window.localStorage.setItem(
      STORAGE_KEYS.EMPLOYEES,
      JSON.stringify(INITIAL_EMPLOYEES)
    );
    window.localStorage.setItem(
      STORAGE_KEYS.EXPENSES,
      JSON.stringify(INITIAL_EXPENSES)
    );
    window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    window.localStorage.setItem(STORAGE_KEYS.LAST_ORDER_ID, JSON.stringify(null));
    showToast(
      "Demo data restored",
      "info",
      "Menu, stock, orders, employees & expenses reset."
    );
  }, [isAdmin, denyAction, showToast]);

  const value = useMemo(
    () => ({
      menuItems,
      cart,
      orders,
      employees,
      expenses,
      authSession,
      justLoggedOut,
      lastOrderId,
      isHydrated,
      isCartOpen,
      selectedItemForModal,
      toasts,
      cartCount,
      cartSubtotal,
      cartPricing,
      appliedOffers,
      couponCode,
      applyCoupon,
      removeCoupon,
      redeemPoints,
      setRedeemPoints,
      reviews,
      addReviews,
      openCart,
      closeCart,
      setSelectedItemForModal,
      favoriteIds,
      toggleFavorite,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addMenuItem,
      updateMenuItem,
      toggleMenuItemStock,
      adjustMenuItemStock,
      setMenuItemStockQty,
      deleteMenuItem,
      addEmployee,
      updateEmployee,
      toggleEmployeeSalaryStatus,
      updateEmployeeSalary,
      deleteEmployee,
      addExpense,
      deleteExpense,
      loginStaff,
      logoutStaff,
      resetDemoData,
      showToast,
      dismissToast,
    }),
    [
      menuItems,
      cart,
      orders,
      employees,
      expenses,
      authSession,
      justLoggedOut,
      lastOrderId,
      isHydrated,
      isCartOpen,
      selectedItemForModal,
      toasts,
      cartCount,
      cartSubtotal,
      cartPricing,
      appliedOffers,
      couponCode,
      applyCoupon,
      removeCoupon,
      redeemPoints,
      setRedeemPoints,
      reviews,
      addReviews,
      openCart,
      closeCart,
      favoriteIds,
      toggleFavorite,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      addMenuItem,
      updateMenuItem,
      toggleMenuItemStock,
      adjustMenuItemStock,
      setMenuItemStockQty,
      deleteMenuItem,
      addEmployee,
      updateEmployee,
      toggleEmployeeSalaryStatus,
      updateEmployeeSalary,
      deleteEmployee,
      addExpense,
      deleteExpense,
      loginStaff,
      logoutStaff,
      resetDemoData,
      showToast,
      dismissToast,
    ]
  );

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const ctx = useContext(CafeContext);
  if (!ctx) {
    throw new Error("useCafe must be used inside a CafeProvider");
  }
  return ctx;
}
