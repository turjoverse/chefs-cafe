"use client";

import React, { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { StaffRole } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { homeForRole } from "@/lib/auth";

export function FullScreenSpinner({ label }: { label?: string }) {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[#0f0c09]"
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-500/30 border-t-amber-400" />
      {label && <p className="text-xs text-[#9e8f7d]">{label}</p>}
    </div>
  );
}

interface RouteGuardProps {
  /** Roles allowed to see this route. */
  allow: StaffRole[];
  children: React.ReactNode;
}

/**
 * Client-side navigation guard (demo auth).
 * - Signed out            -> /login?next=<current path>
 * - Signed in, wrong role -> role home + "Access Denied" toast
 * Protected content is never rendered until the role check passes.
 */
export function RouteGuard({ allow, children }: RouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { authSession, isHydrated, justLoggedOut, showToast } = useCafe();
  const deniedNotified = useRef(false);

  const role = authSession?.role ?? null;
  const allowed = role !== null && allow.includes(role);

  useEffect(() => {
    if (!isHydrated) return;

    if (role === null) {
      router.replace(
        justLoggedOut ? "/login" : `/login?next=${encodeURIComponent(pathname)}`
      );
      return;
    }

    if (!allow.includes(role)) {
      if (!deniedNotified.current) {
        deniedNotified.current = true;
        showToast(
          "Access Denied",
          "error",
          "Your account doesn't have permission to open that page."
        );
      }
      router.replace(homeForRole(role));
    }
  }, [isHydrated, role, allow, justLoggedOut, pathname, router, showToast]);

  if (!isHydrated) return <FullScreenSpinner />;
  if (!allowed) return <FullScreenSpinner label="Redirecting…" />;

  return <>{children}</>;
}
