"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, ExternalLink, LogOut, RotateCcw, ShieldCheck } from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { cn } from "@/lib/utils";

interface PortalHeaderProps {
  /** Show the admin-only "Reset Demo" control. */
  showReset?: boolean;
}

export function PortalHeader({ showReset = false }: PortalHeaderProps) {
  const router = useRouter();
  const { authSession, logoutStaff, resetDemoData } = useCafe();
  if (!authSession) return null;

  const isAdmin = authSession.role === "admin";

  const handleLogout = () => {
    logoutStaff();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/18 bg-[#120e0a]/92 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-18 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 text-[#120d08] shadow-lg shadow-amber-500/20">
            <ChefHat className="h-5 w-5 stroke-[2.3]" />
          </div>
          <div className="min-w-0 leading-none">
            <div className="flex items-center gap-2">
              <span className="truncate font-serif text-lg font-bold text-[#faf6f0] sm:text-xl">
                Chefs <span className="text-amber-400">Cafe</span>
              </span>
              <span
                className={cn(
                  "hidden shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold sm:inline-flex",
                  isAdmin
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                    : "border-sky-500/40 bg-sky-500/15 text-sky-300"
                )}
              >
                <ShieldCheck className="h-3 w-3" />
                {isAdmin ? "Admin / Owner" : "Kitchen Staff"}
              </span>
            </div>
            <span className="mt-1 block truncate text-[11px] text-[#9e8f7d]">
              <strong className="text-[#e6dacb]">{authSession.name}</strong>
              <span className="hidden sm:inline"> · {authSession.title}</span>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-[#1a140f] px-3.5 py-2 text-xs font-semibold text-[#d8c8b6] transition-colors hover:border-amber-400/50 hover:text-amber-300 md:inline-flex"
          >
            <span>Customer Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          {showReset && isAdmin && (
            <button
              type="button"
              onClick={resetDemoData}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-[#1a140f] px-3.5 py-2 text-xs font-semibold text-[#d8c8b6] transition-colors hover:border-amber-400/50 hover:text-amber-300 cursor-pointer sm:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-rose-500/35 bg-rose-500/12 px-3.5 py-2 text-xs font-bold text-rose-200 transition-colors hover:bg-rose-500/22 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
