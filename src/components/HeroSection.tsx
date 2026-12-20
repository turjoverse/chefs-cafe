"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  Clock,
  Flame,
  Radar,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { FoodImage } from "@/components/FoodImage";
import { useCafe } from "@/context/CafeContext";
import { formatBDT } from "@/lib/utils";

export function HeroSection() {
  const { menuItems, setSelectedItemForModal } = useCafe();
  const featured = menuItems.find((m) => m.id === "item-kacchi-mutton") ?? menuItems[0];
  const secondary = menuItems.find((m) => m.id === "item-bbq-chicken-pizza") ?? menuItems[1];

  return (
    <section className="relative overflow-hidden border-b border-amber-500/10">
      {/* Decorative Ambient Glows */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-amber-500/14 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-80 w-80 rounded-full bg-orange-600/12 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/12 px-3.5 py-1 text-xs font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Dhaka&apos;s Favorite Artisan Cafe
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                100% Beef-Free • Mutton &amp; Chicken
              </span>
            </div>

            <h1 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight text-[#faf6f0] min-[400px]:text-4xl sm:text-5xl lg:text-6xl">
              Crafted with{" "}
              <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                Royal Spice
              </span>
              ,<br />
              Served Warm in{" "}
              <span className="italic font-semibold text-amber-200">
                Every Bite.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#b9ab99] sm:text-lg">
              From fragrant Old Dhaka Mutton Kacchi Biryani to smoky BBQ Chicken
              Pizza and chilled cafe coolers — customize your add-ons, pay via
              bKash, Nagad, Card, or Cash, and track your kitchen order live.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#menu"
                className="amber-glow-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-[#140e09]"
              >
                <span>Order Now</span>
                <ArrowDownRight className="h-4 w-4 stroke-[2.5]" />
              </a>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#1b1510]/80 px-6 py-3.5 text-sm font-semibold text-[#f3eadf] transition-all hover:border-amber-400/50 hover:bg-amber-500/10"
              >
                <Radar className="h-4 w-4 text-amber-400" />
                <span>Track Live Order</span>
              </Link>
            </div>

            {/* Trust Stats */}
            <div className="grid max-w-lg grid-cols-3 gap-3 border-t border-white/10 pt-6 sm:gap-4">
              <div>
                <div className="flex items-center gap-1 text-base font-bold text-[#faf6f0] sm:text-xl">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <span>30 min</span>
                </div>
                <p className="mt-0.5 text-xs text-[#9b8c7a]">Avg. Dhaka Delivery</p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-base font-bold text-[#faf6f0] sm:text-xl">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>4.9 / 5</span>
                </div>
                <p className="mt-0.5 text-xs text-[#9b8c7a]">2,400+ Reviews</p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-base font-bold text-[#faf6f0] sm:text-xl">
                  <Flame className="h-4 w-4 text-orange-400" />
                  <span>৳60</span>
                </div>
                <p className="mt-0.5 text-xs text-[#9b8c7a]">Flat Delivery Fee</p>
              </div>
            </div>
          </div>

          {/* Right Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Dish Highlight */}
              {featured && (
                <button
                  type="button"
                  onClick={() => featured.inStock && setSelectedItemForModal(featured)}
                  className="group relative block w-full overflow-hidden rounded-3xl border border-amber-500/25 bg-[#1b140f] text-left shadow-2xl shadow-black/50 transition-transform duration-300 hover:-translate-y-1"
                >
                  <FoodImage
                    src={featured.image}
                    alt={featured.name}
                    className="h-72 w-full sm:h-96"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f0c09] via-[#0f0c09]/35 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-[#120d08] shadow-lg">
                      Chef&apos;s Signature
                    </span>
                    <span className="rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-amber-200 backdrop-blur-md">
                      Hot &amp; Fresh
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                      {featured.category}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-bold text-[#faf6f0]">
                      {featured.name}
                    </h2>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-[#cbbda9] line-clamp-1 pr-3">
                        {featured.portion}
                      </span>
                      <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-3.5 py-1 text-base font-bold text-amber-300">
                        {formatBDT(featured.price)}
                      </span>
                    </div>
                  </div>
                </button>
              )}

              {/* Floating Secondary Pill Card */}
              {secondary && (
                <button
                  type="button"
                  onClick={() => secondary.inStock && setSelectedItemForModal(secondary)}
                  className="animate-float-slow hidden sm:flex absolute -bottom-5 -left-6 items-center gap-3 rounded-2xl border border-amber-500/30 bg-[#1a140f]/95 p-2.5 pr-4 shadow-2xl backdrop-blur-xl hover:border-amber-400/60 transition-colors"
                >
                  <FoodImage
                    src={secondary.image}
                    alt={secondary.name}
                    className="h-14 w-14 rounded-xl shrink-0"
                  />
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#faf6f0] leading-tight">
                      {secondary.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#a99b88]">
                      {secondary.portion}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-amber-400">
                      {formatBDT(secondary.price)} • Tap to add
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
