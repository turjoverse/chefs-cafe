"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChefHat,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { resolveNextPath } from "@/lib/auth";
import { STAFF_ACCOUNTS } from "@/data/initialData";
import { cn } from "@/lib/utils";

const DEMO_ROLES = [
  {
    role: "staff" as const,
    label: "Kitchen Staff",
    hint: "Live orders & status updates",
    tone: "hover:border-sky-400/60",
    labelTone: "text-sky-300",
    email: "staff@chefscafe.com",
    password: "staff123",
  },
  {
    role: "admin" as const,
    label: "Admin / Owner",
    hint: "Full access incl. finance",
    tone: "hover:border-amber-400/60",
    labelTone: "text-amber-300",
    email: "admin@chefscafe.com",
    password: "admin123",
  },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginStaff, authSession, isHydrated } = useCafe();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or just signed in): go to the right dashboard.
  useEffect(() => {
    if (!isHydrated || !authSession) return;
    router.replace(resolveNextPath(searchParams.get("next"), authSession.role));
  }, [isHydrated, authSession, router, searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = loginStaff(email, password);
    if (!result.ok) setError(result.error ?? "Sign in failed.");
  };

  const fill = (nextEmail: string, nextPassword: string) => {
    setEmail(nextEmail);
    setPassword(nextPassword);
    setError(null);
  };

  const inputClass =
    "w-full rounded-xl border border-white/12 bg-[#100c09] py-3 pl-10 text-base sm:text-sm text-[#faf6f0] placeholder:text-[#6f6254] focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-amber-500/12 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-orange-600/10 blur-[120px]" />

      <div className="relative mb-5 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#18120d]/90 px-4 py-2 text-xs font-medium text-[#b9ab99] transition-colors hover:border-amber-500/35 hover:text-amber-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Customer Storefront</span>
        </Link>
      </div>

      <div className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/25 bg-[#16110d]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/25">
            <ChefHat className="h-7 w-7 stroke-[2.3]" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-300">
            <Lock className="h-3 w-3" />
            Restricted portal
          </span>
          <h1 className="mt-3 font-serif text-2xl font-bold text-[#faf6f0] sm:text-3xl">
            Chefs <span className="text-amber-400">Cafe</span> Staff Login
          </h1>
          <p className="mt-1.5 text-sm text-[#9e8f7d]">
            Sign in with your work email to open your dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label
              htmlFor="staff-email"
              className="mb-1.5 block text-xs font-semibold text-[#c9b9a6]"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
              <input
                id="staff-email"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@chefscafe.com"
                className={cn(inputClass, "pr-4")}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="staff-password"
              className="mb-1.5 block text-xs font-semibold text-[#c9b9a6]"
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
                className={cn(inputClass, "pr-12")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#8a7c6b] transition-colors hover:text-[#faf6f0]"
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
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="amber-glow-btn mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-[#120d08] cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 stroke-[2.3]" />
            <span>Sign in</span>
          </button>
        </form>

        <div className="mt-6 space-y-3 rounded-2xl border border-amber-500/20 bg-[#100c09]/90 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Demo credentials — tap to fill</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_ROLES.map((demo) => {
              const account = STAFF_ACCOUNTS.find((a) => a.id === demo.email);
              return (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => fill(demo.email, demo.password)}
                  className={cn(
                    "rounded-xl border border-white/10 bg-[#1a140f] p-3 text-left transition-colors cursor-pointer",
                    demo.tone
                  )}
                >
                  <span className={cn("block text-sm font-bold", demo.labelTone)}>
                    {demo.label}
                  </span>
                  <span className="block text-[11px] text-[#9e8f7d]">
                    {account?.title ?? demo.hint}
                  </span>
                  <span className="mt-1.5 block break-all font-mono text-[11px] text-[#cfc0ad]">
                    {demo.email}
                  </span>
                  <span className="block font-mono text-[11px] text-[#a89a89]">
                    {demo.password}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] leading-relaxed text-[#7c6f60]">
            Demo sign-in runs in your browser with LocalStorage. Replace it with
            a real backend session before using this for a live cafe.
          </p>
        </div>
      </div>
    </div>
  );
}
