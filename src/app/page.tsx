import { Bike, Radar, ShieldCheck } from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import { MenuSection } from "@/components/MenuSection";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Halal Mutton & Chicken Kitchen",
    description:
      "Strictly premium mutton, tender chicken, stone-baked pizzas, and fresh cafe coolers crafted daily.",
  },
  {
    icon: Bike,
    title: "Fast Dhaka Delivery (৳60)",
    description:
      "Hot thermal packaging across Dhanmondi, Banani, Gulshan, Uttara, Mirpur & Bashundhara.",
  },
  {
    icon: Radar,
    title: "Real-Time Kitchen Tracking",
    description:
      "Watch your order move live from Order Placed to Kitchen Prep, Delivery, and Completed.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />

      {/* Highlights Strip */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-amber-500/12 bg-[#16110d]/85 p-4 backdrop-blur-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#faf6f0]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#9e8f7d]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <MenuSection />
    </div>
  );
}
