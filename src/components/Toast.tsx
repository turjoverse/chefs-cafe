"use client";

import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { useCafe } from "@/context/CafeContext";
import { cn } from "@/lib/utils";

export function ToastContainer() {
  const { toasts, dismissToast } = useCafe();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed left-1/2 top-[calc(var(--nav-h)+0.5rem)] z-[100] flex w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2.5 pointer-events-none lg:bottom-5 lg:left-5 lg:top-auto lg:translate-x-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "success"
            ? CheckCircle2
            : toast.type === "warning"
            ? AlertTriangle
            : toast.type === "error"
            ? AlertCircle
            : Info;

        const accentClass =
          toast.type === "success"
            ? "border-emerald-500/40 text-emerald-300"
            : toast.type === "warning"
            ? "border-amber-500/45 text-amber-300"
            : toast.type === "error"
            ? "border-rose-500/45 text-rose-300"
            : "border-sky-500/40 text-sky-300";

        return (
          <div
            key={toast.id}
            className={cn(
              "animate-toast pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#1d1712]/95 px-4 py-3 shadow-2xl backdrop-blur-md",
              accentClass
            )}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#faf6f0] leading-tight">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#b9ab99] leading-snug">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#8a7c6b] hover:text-[#faf6f0] transition-colors p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
