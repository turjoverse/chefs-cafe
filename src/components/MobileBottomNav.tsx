"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Radar, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { cn, formatBDT } from "@/lib/utils";

/**
 * Phone + tablet only (hidden from 1025px up): a sticky "View cart" bar that
 * appears once the cart has items, above a 3-tab bottom navigation.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, cartSubtotal, openCart, isCartOpen } = useCafe();

  const tabs = [
    { href: "/#menu", label: "Menu", icon: UtensilsCrossed, active: pathname === "/" },
    { href: "/track", label: "Track", icon: Radar, active: pathname.startsWith("/track") },
  ];

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
      {cartCount > 0 && !isCartOpen && (
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={openCart}
            className="amber-glow-btn animate-fade-up flex min-h-12 w-full items-center justify-between gap-3 rounded-full px-5 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
            aria-label={`View cart, ${cartCount} items, ${formatBDT(cartSubtotal)}`}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              View cart · {cartCount} item{cartCount !== 1 ? "s" : ""}
            </span>
            <span>{formatBDT(cartSubtotal)}</span>
          </button>
        </div>
      )}

      <nav
        className="grid grid-cols-3 border-t border-amber-500/15 bg-[#0f0c09]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
        aria-label="Bottom navigation"
      >
        {tabs.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors",
              active ? "text-amber-300" : "text-[#9e8f7d] hover:text-[#faf6f0]"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={openCart}
          className="relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#9e8f7d] transition-colors hover:text-[#faf6f0] cursor-pointer"
          aria-label={`Open cart with ${cartCount} items`}
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-[#120d08]">
                {cartCount}
              </span>
            )}
          </span>
          Cart
        </button>
      </nav>
    </div>
  );
}
