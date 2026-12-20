"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChefHat,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";

export function AdminLogin() {
  const { loginStaff } = useCafe();
  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = loginStaff(staffId, password);
    if (!result.ok) {
      setError(result.error ?? "Authentication failed.");
    }
  };

  const fillCredentials = (id: string, pass: string) => {
    setStaffId(id);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-amber-500/12 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-orange-600/10 blur-[120px]" />

      {/* Back to Storefront */}
      <div className="relative mb-6 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#18120d]/90 px-4 py-1.5 text-xs font-medium text-[#b9ab99] hover:border-amber-500/35 hover:text-amber-300 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Customer Storefront</span>
        </Link>
      </div>

      {/* Login Card */}
      <div className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/25 bg-[#16110d]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/25">
            <ChefHat className="h-7 w-7 stroke-[2.3]" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-300">
            <Lock className="h-3 w-3" />
            Restricted Portal
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#faf6f0]">
            Chefs <span className="text-amber-400">Cafe</span> Staff Login
          </h1>
          <p className="mt-1.5 text-sm text-[#9e8f7d]">
            Authorized admin &amp; kitchen staff access only. Sign in with your
            Staff ID and Password.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="staff-id"
              className="block text-xs font-semibold uppercase tracking-wider text-[#c9b9a6] mb-1.5"
            >
              Admin / Staff ID
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
              <input
                id="staff-id"
                type="text"
                autoComplete="username"
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="Enter ID (e.g., admin or staff)"
                className="w-full rounded-xl border border-white/12 bg-[#100c09] py-3 pl-10 pr-4 text-sm text-[#faf6f0] placeholder:text-[#6f6254] focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="staff-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#c9b9a6] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
              <input
                id="staff-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-white/12 bg-[#100c09] py-3 pl-10 pr-11 text-sm text-[#faf6f0] placeholder:text-[#6f6254] focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8a7c6b] hover:text-[#faf6f0] transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="amber-glow-btn mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-[#120d08] cursor-pointer"
          >
            <ShieldCheck className="h-4.5 w-4.5 stroke-[2.3]" />
            <span>Sign In to Dashboard</span>
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-6 rounded-2xl border border-amber-500/20 bg-[#100c09]/90 p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Demo Portal Credentials</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillCredentials("admin", "chefs@2026")}
              className="rounded-xl border border-amber-500/25 bg-[#1a140f] p-2.5 text-left hover:border-amber-400/60 transition-colors cursor-pointer"
            >
              <span className="block text-xs font-bold text-amber-300">
                Admin (Full Access)
              </span>
              <span className="mt-0.5 block font-mono text-[11px] text-[#cfc0ad]">
                ID: admin
              </span>
              <span className="block font-mono text-[11px] text-[#a89a89]">
                Pass: chefs@2026
              </span>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials("staff", "kitchen@2026")}
              className="rounded-xl border border-white/10 bg-[#1a140f] p-2.5 text-left hover:border-sky-400/50 transition-colors cursor-pointer"
            >
              <span className="block text-xs font-bold text-sky-300">
                Staff (Kitchen &amp; Stock)
              </span>
              <span className="mt-0.5 block font-mono text-[11px] text-[#cfc0ad]">
                ID: staff
              </span>
              <span className="block font-mono text-[11px] text-[#a89a89]">
                Pass: kitchen@2026
              </span>
            </button>
          </div>

          <p className="text-[10px] leading-relaxed text-[#7c6f60]">
            Client-side demo auth powered by LocalStorage for Vercel portfolio
            preview. Connect a backend database &amp; session API for production.
          </p>
        </div>
      </div>
    </div>
  );
}
