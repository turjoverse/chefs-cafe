import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { FullScreenSpinner } from "@/components/RouteGuard";

export const metadata: Metadata = {
  title: "Staff Login | Chefs Cafe",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<FullScreenSpinner />}>
      <LoginForm />
    </Suspense>
  );
}
