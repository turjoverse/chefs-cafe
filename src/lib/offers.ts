import type {
  CartItem,
  DiscountLine,
  DishCategory,
  MenuItem,
  Order,
  OrderPricing,
} from "@/types";
import { calculateOrderPricing, DELIVERY_CHARGE } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Coupons                                                             */
/* ------------------------------------------------------------------ */

export type CouponKind = "percent" | "flat" | "freeDelivery";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  kind: CouponKind;
  value: number;
  maxDiscount?: number;
  minSubtotal: number;
}

export const COUPONS: Coupon[] = [
  {
    code: "WELCOME10",
    title: "10% off",
    description: "10% off your food (up to ৳100) on orders of ৳300+",
    kind: "percent",
    value: 10,
    maxDiscount: 100,
    minSubtotal: 300,
  },
  {
    code: "CHEF50",
    title: "৳50 off",
    description: "Flat ৳50 off on orders of ৳500+",
    kind: "flat",
    value: 50,
    minSubtotal: 500,
  },
  {
    code: "FREEDEL",
    title: "Free delivery",
    description: "Free delivery on orders of ৳400+",
    kind: "freeDelivery",
    value: 0,
    minSubtotal: 400,
  },
];

export interface CouponCheck {
  ok: boolean;
  error?: string;
  coupon?: Coupon;
}

export function checkCoupon(code: string, subtotal: number): CouponCheck {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, error: "Enter a coupon code." };
  const coupon = COUPONS.find((c) => c.code === normalized);
  if (!coupon) return { ok: false, error: "That coupon code isn't valid." };
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      coupon,
      error: `Add ৳${coupon.minSubtotal - subtotal} more to use ${coupon.code}.`,
    };
  }
  return { ok: true, coupon };
}

/* ------------------------------------------------------------------ */
/* Combos (applied automatically) and drink upsell                     */
/* ------------------------------------------------------------------ */

const COMBO_RULES: { main: DishCategory; label: string; saving: number }[] = [
  { main: "Pizza", label: "Pizza + Drink combo", saving: 40 },
  { main: "Biryani & Platters", label: "Meal + Drink combo", saving: 30 },
  { main: "Fast Food", label: "Snack + Drink combo", saving: 25 },
];

function quantityByCategory(cart: CartItem[]): Map<DishCategory, number> {
  const map = new Map<DishCategory, number>();
  for (const line of cart) {
    const cat = line.menuItem.category;
    map.set(cat, (map.get(cat) ?? 0) + line.quantity);
  }
  return map;
}

export function computeCombos(cart: CartItem[]): DiscountLine[] {
  const qty = quantityByCategory(cart);
  let drinks = qty.get("Beverages") ?? 0;
  const lines: DiscountLine[] = [];
  for (const rule of COMBO_RULES) {
    const pairs = Math.min(qty.get(rule.main) ?? 0, drinks);
    if (pairs > 0) {
      lines.push({
        kind: "combo",
        label: `${rule.label}${pairs > 1 ? ` ×${pairs}` : ""}`,
        amount: pairs * rule.saving,
      });
      drinks -= pairs;
    }
  }
  return lines;
}

/** Best saving a customer would unlock by adding one drink. */
export function comboHint(cart: CartItem[]): number {
  const qty = quantityByCategory(cart);
  const drinks = qty.get("Beverages") ?? 0;
  const mainsNeedingDrink = COMBO_RULES.filter(
    (r) => (qty.get(r.main) ?? 0) > 0
  );
  const unmatched = mainsNeedingDrink.reduce(
    (sum, r) => sum + (qty.get(r.main) ?? 0),
    0
  );
  if (unmatched <= drinks) return 0;
  return Math.max(0, ...mainsNeedingDrink.map((r) => r.saving));
}

export function getUpsellDrinks(
  cart: CartItem[],
  menuItems: MenuItem[],
  limit = 3
): MenuItem[] {
  if (comboHint(cart) === 0) return [];
  const inCart = new Set(cart.map((c) => c.menuItem.id));
  return menuItems
    .filter((m) => m.category === "Beverages" && m.inStock && !inCart.has(m.id))
    .sort(
      (a, b) =>
        (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0) || a.price - b.price
    )
    .slice(0, limit);
}

/* ------------------------------------------------------------------ */
/* Loyalty points                                                      */
/* ------------------------------------------------------------------ */

export const POINTS_PER_TAKA_SPENT = 1 / 10; // 1 point per ৳10 of food
export const POINT_VALUE_TAKA = 0.5; // 100 points = ৳50
export const REDEEM_BLOCK = 100;

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function foodNet(order: Order): number {
  return Math.max(0, order.pricing.subtotal - (order.pricing.discount ?? 0));
}

export function pointsEarnedForOrder(order: Order): number {
  return order.status === "Completed"
    ? Math.floor(foodNet(order) * POINTS_PER_TAKA_SPENT)
    : 0;
}

/** Balance is derived from orders, so it can never drift out of sync. */
export function loyaltyBalance(orders: Order[], phone: string): number {
  const key = normalizePhone(phone);
  if (key.length < 10) return 0;
  let balance = 0;
  for (const order of orders) {
    if (normalizePhone(order.customer.phone) !== key) continue;
    balance += pointsEarnedForOrder(order);
    balance -= order.loyaltyPointsRedeemed ?? 0;
  }
  return Math.max(0, balance);
}

/** Largest redeemable amount: whole blocks, never more than half the bill. */
export function maxRedeemablePoints(balance: number, payableFood: number): number {
  const byBill = Math.floor((payableFood * 0.5) / POINT_VALUE_TAKA);
  const cap = Math.min(balance, byBill);
  return Math.floor(cap / REDEEM_BLOCK) * REDEEM_BLOCK;
}

/* ------------------------------------------------------------------ */
/* Everything together                                                 */
/* ------------------------------------------------------------------ */

export interface OfferResult {
  pricing: OrderPricing;
  combos: DiscountLine[];
  coupon: Coupon | null;
  couponError: string | null;
  redeemedPoints: number;
}

export function computeOffers(input: {
  cart: CartItem[];
  subtotal: number;
  couponCode: string | null;
  redeemPoints: number;
}): OfferResult {
  const { cart, subtotal, couponCode, redeemPoints } = input;
  const discounts: DiscountLine[] = [];
  let freeDelivery = false;

  const combos = subtotal > 0 ? computeCombos(cart) : [];
  discounts.push(...combos);
  const comboTotal = combos.reduce((s, d) => s + d.amount, 0);

  let coupon: Coupon | null = null;
  let couponError: string | null = null;
  if (couponCode && subtotal > 0) {
    const check = checkCoupon(couponCode, subtotal);
    if (check.ok && check.coupon) {
      coupon = check.coupon;
      if (coupon.kind === "freeDelivery") {
        freeDelivery = true;
        discounts.push({
          kind: "delivery",
          label: `Free delivery (${coupon.code})`,
          amount: DELIVERY_CHARGE,
        });
      } else {
        const base = subtotal - comboTotal;
        const raw =
          coupon.kind === "percent"
            ? Math.round((base * coupon.value) / 100)
            : coupon.value;
        const amount = Math.min(raw, coupon.maxDiscount ?? raw, base);
        if (amount > 0) {
          discounts.push({
            kind: "coupon",
            label: `Coupon ${coupon.code}`,
            amount,
          });
        }
      }
    } else {
      couponError = check.error ?? null;
    }
  }

  const foodSoFar = discounts
    .filter((d) => d.kind !== "delivery")
    .reduce((s, d) => s + d.amount, 0);
  const payableFood = Math.max(0, subtotal - foodSoFar);

  let redeemedPoints = 0;
  if (redeemPoints > 0 && payableFood > 0) {
    const allowed = maxRedeemablePoints(redeemPoints, payableFood);
    if (allowed > 0) {
      redeemedPoints = allowed;
      discounts.push({
        kind: "loyalty",
        label: `Loyalty points (${allowed} pts)`,
        amount: Math.round(allowed * POINT_VALUE_TAKA),
      });
    }
  }

  return {
    pricing: calculateOrderPricing(subtotal, { discounts, freeDelivery }),
    combos,
    coupon,
    couponError,
    redeemedPoints,
  };
}
