"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChefHat,
  Menu,
  Radar,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#menu", matchPath: "/", label: "Menu", icon: UtensilsCrossed },
  { href: "/track", matchPath: "/track", label: "Track Order", icon: Radar },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, openCart } = useCafe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-amber-500/15 bg-[#0f0c09]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 focus:outline-none"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/25 transition-transform duration-200 group-hover:scale-105">
            <ChefHat className="h-5 w-5 stroke-[2.3]" />
          </div>
          <div className="leading-none whitespace-nowrap">
            <span className="block font-serif text-xl font-bold tracking-tight text-[#faf6f0]">
              Chefs <span className="text-amber-400">Cafe</span>
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.2em] text-amber-200/60">
              Dhaka • Est. 2024
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-[#1a140f]/80 p-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.matchPath === "/"
                ? pathname === "/"
                : pathname.startsWith(link.matchPath);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-full px-3 lg:px-4 py-2 text-xs lg:text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-amber-500/18 text-amber-300 shadow-inner shadow-amber-500/10"
                    : "text-[#c4b5a2] hover:text-[#faf6f0] hover:bg-white/5"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCart}
            className="group relative flex items-center gap-2.5 rounded-full border border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-4 py-2 text-sm font-semibold text-amber-200 transition-all hover:border-amber-400/60 hover:bg-amber-500/25 hover:text-[#faf6f0] active:scale-95"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4 text-amber-400 transition-transform group-hover:-rotate-6" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition-all",
                cartCount > 0
                  ? "bg-amber-500 text-[#120d08] shadow-md shadow-amber-500/40"
                  : "bg-white/10 text-[#b9ab99]"
              )}
            >
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#1a140f] text-[#faf6f0] hover:border-amber-500/40 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#140f0b]/98 px-4 py-3 backdrop-blur-xl animate-fade-up">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive =
                link.matchPath === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.matchPath);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-amber-500/18 text-amber-300 border border-amber-500/25"
                      : "text-[#c4b5a2] hover:bg-white/5 hover:text-[#faf6f0]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
