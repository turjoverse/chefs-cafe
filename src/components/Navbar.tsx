"use client";

import React, { useEffect, useState } from "react";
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

function isLinkActive(pathname: string, matchPath: string) {
  return matchPath === "/" ? pathname === "/" : pathname.startsWith(matchPath);
}

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, openCart } = useCafe();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the drawer whenever the route changes.
  useEffect(() => {
    queueMicrotask(() => setDrawerOpen(false));
  }, [pathname]);

  // Lock page scroll and close on Escape while the drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
    <header className="sticky top-0 z-40 w-full border-b border-amber-500/15 bg-[#0f0c09]/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-18 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex min-w-0 shrink-0 items-center gap-3 focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/25 transition-transform duration-200 group-hover:scale-105">
            <ChefHat className="h-5 w-5 stroke-[2.3]" />
          </div>
          <div className="leading-none whitespace-nowrap">
            <span className="block font-serif text-lg font-bold tracking-tight text-[#faf6f0] sm:text-xl">
              Chefs <span className="text-amber-400">Cafe</span>
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.2em] text-amber-200/60 min-[380px]:block">
              Dhaka • Est. 2024
            </span>
          </div>
        </Link>

        {/* Desktop nav (1024px+) */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#1a140f]/80 p-1 lg:flex"
          aria-label="Main"
        >
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                  isLinkActive(pathname, link.matchPath)
                    ? "bg-amber-500/18 text-amber-300 shadow-inner shadow-amber-500/10"
                    : "text-[#c4b5a2] hover:bg-white/5 hover:text-[#faf6f0]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            className="group relative flex min-h-11 items-center gap-2.5 rounded-full border border-amber-500/35 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-4 py-2 text-sm font-semibold text-amber-200 transition-all hover:border-amber-400/60 hover:bg-amber-500/25 hover:text-[#faf6f0] active:scale-95"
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

          {/* Hamburger (mobile + tablet) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#1a140f] text-[#faf6f0] transition-colors hover:border-amber-500/40 lg:hidden"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

    </header>

      {/* Mobile / tablet (rendered outside <header>: its backdrop-filter would trap fixed children) */}
      {/* Mobile / tablet slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            id="mobile-nav-drawer"
            className="animate-slide-in-right absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col border-l border-amber-500/20 bg-[#140f0b] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <span className="font-serif text-lg font-bold text-[#faf6f0]">
                Chefs <span className="text-amber-400">Cafe</span>
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#a89a89] transition-colors hover:bg-white/10 hover:text-[#faf6f0]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4" aria-label="Mobile">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors",
                      isLinkActive(pathname, link.matchPath)
                        ? "border border-amber-500/25 bg-amber-500/18 text-amber-300"
                        : "text-[#c4b5a2] hover:bg-white/5 hover:text-[#faf6f0]"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  openCart();
                }}
                className="amber-glow-btn flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold text-[#120d08] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>View cart ({cartCount})</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
