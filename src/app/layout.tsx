import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CafeProvider } from "@/context/CafeContext";
import { LayoutShell } from "@/components/LayoutShell";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Chefs Cafe | Authentic Dhaka Kitchen & Restaurant Management",
  description:
    "Order royal Mutton Kacchi Biryani, Chicken platters, burgers, BBQ Chicken Pizza, and chilled drinks across Dhaka. Live order tracking & kitchen admin dashboard.",
  applicationName: "Chefs Cafe",
  appleWebApp: { capable: true, title: "Chefs Cafe", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f0c09",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0f0c09] text-[#faf6f0]">
        <CafeProvider>
          <LayoutShell>{children}</LayoutShell>
        </CafeProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
