"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AddonModal } from "@/components/AddonModal";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastContainer } from "@/components/Toast";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Staff/admin portals and the login screen have their own chrome.
  const isPortalRoute = ["/admin", "/staff", "/login"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isPortalRoute) {
    return (
      <>
        <main className="min-h-screen flex-1">{children}</main>
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AddonModal />
      <CartDrawer />
      <MobileBottomNav />
      <ToastContainer />
    </>
  );
}
