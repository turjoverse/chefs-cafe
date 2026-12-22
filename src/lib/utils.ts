import type { Addon, DiscountLine, Order, OrderPricing, OrderStatus } from "@/types";

export const VAT_RATE = 0.05;
export const DELIVERY_CHARGE = 60;

export function formatBDT(amount: number): string {
  const rounded = Math.round(amount);
  return `৳${rounded.toLocaleString("en-IN")}`;
}

export function calculateUnitTotal(basePrice: number, addons: Addon[]): number {
  const addonSum = addons.reduce((acc, addon) => acc + addon.price, 0);
  return basePrice + addonSum;
}

export interface PricingAdjustments {
  discounts?: DiscountLine[];
  freeDelivery?: boolean;
}

/**
 * Food discounts (combo / coupon / loyalty) come off the subtotal before VAT.
 * A "delivery" line is informational: free delivery zeroes the delivery charge.
 */
export function calculateOrderPricing(
  subtotal: number,
  adjustments: PricingAdjustments = {}
): OrderPricing {
  const lines = adjustments.discounts ?? [];
  const foodDiscount = Math.min(
    subtotal,
    lines.filter((d) => d.kind !== "delivery").reduce((s, d) => s + d.amount, 0)
  );
  const taxable = subtotal - foodDiscount;
  const vat = Math.round(taxable * VAT_RATE);
  const deliveryCharge =
    subtotal > 0 && !adjustments.freeDelivery ? DELIVERY_CHARGE : 0;
  const total = taxable + vat + deliveryCharge;
  return {
    subtotal,
    vat,
    deliveryCharge,
    total,
    ...(lines.length > 0 ? { discount: foodDiscount, discounts: lines } : {}),
  };
}

export function generateOrderId(existingOrders: Order[]): string {
  const numericIds = existingOrders
    .map((o) => {
      const match = o.id.match(/CC-(\d+)/i);
      return match ? parseInt(match[1], 10) : 1040;
    })
    .filter((n) => !Number.isNaN(n));
  const highest = numericIds.length > 0 ? Math.max(...numericIds) : 1044;
  return `CC-${highest + 1}`;
}

export const ORDER_STEPS: {
  status: OrderStatus;
  shortLabel: string;
  description: string;
  etaText: string;
}[] = [
  {
    status: "Order Placed",
    shortLabel: "Order Placed",
    description: "Your order has been received by Chefs Cafe and queued for the kitchen.",
    etaText: "Queued",
  },
  {
    status: "Preparing in Kitchen",
    shortLabel: "Preparing",
    description: "Our chefs are freshly cooking and packing your mutton & chicken dishes.",
    etaText: "15–25 mins",
  },
  {
    status: "Ready / Out for Delivery",
    shortLabel: "Out for Delivery",
    description: "Freshly sealed and on the way to your doorstep across Dhaka.",
    etaText: "10–15 mins",
  },
  {
    status: "Completed",
    shortLabel: "Completed",
    description: "Delivered hot and fresh. Enjoy your meal from Chefs Cafe!",
    etaText: "Delivered",
  },
];

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STEPS.findIndex((s) => s.status === status);
}

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  const idx = getStatusIndex(status);
  if (idx === -1 || idx >= ORDER_STEPS.length - 1) return null;
  return ORDER_STEPS[idx + 1].status;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatOrderTimestamp(isoDate: string): string {
  return new Date(isoDate).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getCartSignature(
  menuItemId: string,
  addons: Addon[],
  note: string
): string {
  const sortedAddons = addons
    .map((a) => a.id)
    .sort()
    .join(",");
  return `${menuItemId}::${sortedAddons}::${note.trim().toLowerCase()}`;
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
