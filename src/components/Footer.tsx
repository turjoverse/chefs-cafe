"use client";

import React from "react";
import Link from "next/link";
import { ChefHat, Clock, Lock, MapPin, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-amber-500/12 bg-[#0b0806] pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-[#120d08]">
                <ChefHat className="h-5 w-5 stroke-[2.3]" />
              </div>
              <span className="font-serif text-xl font-bold text-[#faf6f0]">
                Chefs <span className="text-amber-400">Cafe</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#9e8f7d]">
              Handcrafted Bangladeshi biryani, crispy chicken platters, stone-baked
              pizzas, and refreshing cafe beverages served hot across Dhaka.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Fresh Mutton, Chicken & Pizza Kitchen
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#b9ab99]">
              <li>
                <Link
                  href="/#menu"
                  className="hover:text-amber-300 transition-colors"
                >
                  Browse Full Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="hover:text-amber-300 transition-colors"
                >
                  Live Order Tracking
                </Link>
              </li>
            </ul>
          </div>

          {/* Location & Hours */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
              Visit Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#b9ab99]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                <span>House 42, Road 10/A, Dhanmondi, Dhaka 1209, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Daily: 11:30 AM – 11:30 PM</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>+880 1700-CHEFS (24337)</span>
              </li>
            </ul>
          </div>

          {/* Payment Badges */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
              Accepted Payments
            </h3>
            <p className="mt-4 text-sm text-[#9e8f7d]">
              Seamless demo checkout supporting Cash on Delivery, Cards, and
              Bangladeshi MFS wallets.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["bKash", "Nagad", "Rocket", "VISA / Master", "COD"].map(
                (label) => (
                  <span
                    key={label}
                    className="rounded-lg border border-white/10 bg-[#1a140f] px-2.5 py-1 text-xs font-semibold text-[#e6dacb]"
                  >
                    {label}
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/8 pt-6 text-xs text-[#7e705f] sm:flex-row">
          <p>© {new Date().getFullYear()} Chefs Cafe Bangladesh. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Demo Restaurant Management System</span>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-1.5 px-1 text-[#6e6050] hover:text-amber-300 transition-colors"
              aria-label="Staff and Admin Portal Login"
            >
              <Lock className="h-3 w-3" />
              <span>Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
