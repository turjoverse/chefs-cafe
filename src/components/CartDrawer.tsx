"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CartOffers } from "@/components/CartOffers";
import { CheckoutExtras, type DeliveryMode } from "@/components/CheckoutExtras";
import { buildSchedule, getScheduleDays, type ScheduleDay } from "@/lib/schedule";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { DHAKA_AREAS } from "@/data/initialData";
import type { MFSProvider, PaymentDetails, PaymentMethod } from "@/types";
import { useCafe } from "@/context/CafeContext";
import { FoodImage } from "@/components/FoodImage";
import { cn, DELIVERY_CHARGE, formatBDT } from "@/lib/utils";

const MFS_PROVIDERS: {
  id: MFSProvider;
  label: string;
  accent: string;
  activeBg: string;
  number: string;
}[] = [
  {
    id: "bKash",
    label: "bKash",
    accent: "text-pink-400",
    activeBg: "border-pink-500/70 bg-pink-500/15 text-pink-200",
    number: "01700-243370",
  },
  {
    id: "Nagad",
    label: "Nagad",
    accent: "text-orange-400",
    activeBg: "border-orange-500/70 bg-orange-500/15 text-orange-200",
    number: "01800-243370",
  },
  {
    id: "Rocket",
    label: "Rocket",
    accent: "text-purple-400",
    activeBg: "border-purple-500/70 bg-purple-500/15 text-purple-200",
    number: "01900-243370-8",
  },
];

export function CartDrawer() {
  const { isCartOpen, closeCart } = useCafe();

  useEffect(() => {
    if (!isCartOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return <CartDrawerContent />;
}

function CartDrawerContent() {
  const router = useRouter();
  const {
    cart,
    cartCount,
    cartPricing,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    showToast,
  } = useCafe();

  const [step, setStep] = useState<"cart" | "checkout">("cart");

  // Delivery timing (ASAP or a scheduled slot)
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("asap");
  const [scheduleDays, setScheduleDays] = useState<ScheduleDay[]>([]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState("");

  // Customer Details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState(DHAKA_AREAS[0]);
  const [address, setAddress] = useState("");

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [mfsProvider, setMfsProvider] = useState<MFSProvider>("bKash");
  const [mfsPhone, setMfsPhone] = useState("");
  const [trxId, setTrxId] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [error, setError] = useState<string | null>(null);

  const activeMfs =
    MFS_PROVIDERS.find((p) => p.id === mfsProvider) ?? MFS_PROVIDERS[0];

  const handleDemoFill = () => {
    setName("Ariful Hasan");
    setPhone("01715-667788");
    setArea("Dhanmondi");
    setAddress("House 24, Road 9/A, Flat 4B");
    if (paymentMethod === "mfs") {
      setMfsPhone("01715-667788");
      setTrxId("CC9D8F2K1X");
    } else if (paymentMethod === "card") {
      setCardHolder("Ariful Hasan");
      setCardNumber("4532 8910 2234 4242");
      setCardExpiry("09/29");
      setCardCvv("123");
    }
    setError(null);
  };

  const goToCheckout = () => {
    const days = getScheduleDays(new Date());
    setScheduleDays(days);
    setScheduleDate((prev) =>
      days.some((d) => d.date === prev && d.slots.length > 0)
        ? prev
        : days.find((d) => d.slots.length > 0)?.date ?? ""
    );
    setScheduleSlot("");
    setStep("checkout");
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("Please fill in your name, phone number, and delivery address.");
      return;
    }

    let schedule;
    if (deliveryMode === "scheduled") {
      const day = scheduleDays.find((d) => d.date === scheduleDate);
      const slot = day?.slots.find((sl) => sl.value === scheduleSlot);
      if (!day || !slot) {
        setError("Please choose a delivery day and time slot, or pick ASAP.");
        return;
      }
      schedule = buildSchedule(day, slot);
    }

    let payment: PaymentDetails;

    if (paymentMethod === "cod") {
      payment = {
        method: "cod",
        label: "Cash on Delivery / Counter",
        status: "Pending",
      };
    } else if (paymentMethod === "card") {
      const digitsOnly = cardNumber.replace(/\D/g, "");
      if (!cardHolder.trim() || digitsOnly.length < 12 || !cardExpiry.trim() || !cardCvv.trim()) {
        setError("Please enter dummy card details (or click Auto-Fill Demo).");
        return;
      }
      payment = {
        method: "card",
        label: "Card Payment",
        cardHolder: cardHolder.trim(),
        cardLast4: digitsOnly.slice(-4),
        status: "Paid (Demo)",
      };
    } else {
      if (!trxId.trim()) {
        setError(`Please enter a demo ${mfsProvider} Transaction ID (TrxID).`);
        return;
      }
      payment = {
        method: "mfs",
        label: `${mfsProvider} (Online / MFS)`,
        mfsProvider,
        mfsPhone: mfsPhone.trim() || phone.trim(),
        trxId: trxId.trim().toUpperCase(),
        status: "Paid (Demo)",
      };
    }

    const order = placeOrder(
      {
        name: name.trim(),
        phone: phone.trim(),
        area,
        address: address.trim(),
      },
      payment,
      { schedule }
    );

    // Clear sensitive demo fields
    setCardNumber("");
    setCardCvv("");
    setTrxId("");

    router.push(`/track?id=${encodeURIComponent(order.id)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart and checkout"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={closeCart}
      />

      {/* Drawer */}
      <aside className="animate-slide-in-right relative flex h-dvh w-full max-w-md flex-col border-l border-amber-500/20 bg-[#140f0b] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === "checkout" ? (
              <button
                type="button"
                onClick={() => {
                  setStep("cart");
                  setError(null);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-[#f3eadf] hover:bg-white/10 transition-colors"
                aria-label="Back to cart"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
                <ShoppingBag className="h-4 w-4" />
              </div>
            )}
            <div>
              <h2 className="font-serif text-lg font-bold text-[#faf6f0] leading-none">
                {step === "cart" ? "Your Order" : "Checkout"}
              </h2>
              <p className="mt-1 text-xs text-[#9e8f7d]">
                {step === "cart"
                  ? `${cartCount} item${cartCount !== 1 ? "s" : ""} selected`
                  : "Complete delivery & payment details"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#a89a89] hover:bg-white/10 hover:text-[#faf6f0] transition-colors"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-500/20 bg-amber-500/10 text-amber-400/70 mb-4">
              <ShoppingBag className="h-9 w-9" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#faf6f0]">
              Your cart is empty
            </h3>
            <p className="mt-1.5 text-sm text-[#9e8f7d] max-w-xs">
              Explore our Mutton Kacchi, chicken platters, burgers, BBQ pizza,
              and refreshing drinks to start your order.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="amber-glow-btn mt-6 rounded-full px-6 py-2.5 text-sm font-bold text-[#120d08]"
            >
              Browse Menu
            </button>
          </div>
        ) : step === "cart" ? (
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="rounded-2xl border border-white/10 bg-[#1d1610] p-3.5"
                >
                  <div className="flex gap-3">
                    <FoodImage
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="h-18 w-18 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#faf6f0] leading-snug">
                          {item.menuItem.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center text-[#8a7c6b] hover:text-rose-400 transition-colors"
                          aria-label={`Remove ${item.menuItem.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#9e8f7d]">
                        Base: {formatBDT(item.menuItem.price)}
                      </p>

                      {/* Add-ons */}
                      {item.addons.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.addons.map((addon) => (
                            <span
                              key={addon.id}
                              className="rounded-md bg-amber-500/12 border border-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300"
                            >
                              + {addon.name} ({formatBDT(addon.price)})
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Cooking Note */}
                      {item.note && (
                        <p className="mt-1.5 rounded-md bg-white/5 px-2 py-1 text-[11px] italic text-[#c9b9a6]">
                          &ldquo;{item.note}&rdquo;
                        </p>
                      )}

                      {/* Controls & Line Total */}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-white/10 bg-[#140f0b] p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartItemId, -1)}
                            className="flex h-10 w-10 items-center justify-center rounded-full text-[#e8dccd] hover:bg-white/10"
                            aria-label="Decrease item quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold text-[#faf6f0]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartItemId, 1)}
                            className="flex h-10 w-10 items-center justify-center rounded-full text-[#e8dccd] hover:bg-white/10"
                            aria-label="Increase item quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-amber-400">
                          {formatBDT(item.lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <CartOffers />
            </div>

            {/* Pricing Breakdown + Next Step */}
            <div className="border-t border-white/10 bg-[#100c09] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#b9ab99]">
                  <span>Subtotal</span>
                  <span>{formatBDT(cartPricing.subtotal)}</span>
                </div>
                {(cartPricing.discounts ?? [])
                  .filter((d) => d.kind !== "delivery")
                  .map((d) => (
                    <div
                      key={d.label}
                      className="flex justify-between text-emerald-300"
                    >
                      <span>{d.label}</span>
                      <span>−{formatBDT(d.amount)}</span>
                    </div>
                  ))}
                <div className="flex justify-between text-[#b9ab99]">
                  <span>VAT (5%)</span>
                  <span>{formatBDT(cartPricing.vat)}</span>
                </div>
                <div className="flex justify-between text-[#b9ab99]">
                  <span>Delivery Charge</span>
                  {cartPricing.deliveryCharge === 0 ? (
                    <span className="text-emerald-300">
                      <s className="mr-1.5 text-[#7a6d5e]">
                        {formatBDT(DELIVERY_CHARGE)}
                      </s>
                      Free
                    </span>
                  ) : (
                    <span>{formatBDT(cartPricing.deliveryCharge)}</span>
                  )}
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-bold text-[#faf6f0]">
                  <span>Total (BDT)</span>
                  <span className="text-amber-400">
                    {formatBDT(cartPricing.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={goToCheckout}
                className="amber-glow-btn flex min-h-12 w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-[#120d08] cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>
          </>
        ) : (
          /* Checkout Step */
          <form
            onSubmit={handleSubmitOrder}
            className="flex flex-1 flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Auto-Fill Helper */}
              <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/8 px-3.5 py-2.5">
                <span className="text-xs text-amber-200/90">
                  Testing the live demo?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleDemoFill();
                    showToast("Demo details filled", "info");
                  }}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/30 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  Auto-Fill Demo
                </button>
              </div>

              {/* Delivery Details */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  1. Delivery Details
                </h3>

                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7c6b]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name (e.g., Tanvir Ahmed)"
                    className="w-full rounded-xl border border-white/12 bg-[#1d1610] py-2.5 pl-9 pr-3 text-sm text-[#faf6f0] placeholder:text-[#7a6d5e] focus:border-amber-400/60 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a7c6b]" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XX-XXXXXX"
                      className="w-full rounded-xl border border-white/12 bg-[#1d1610] py-2.5 pl-9 pr-3 text-sm text-[#faf6f0] placeholder:text-[#7a6d5e] focus:border-amber-400/60 focus:outline-none"
                    />
                  </div>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    aria-label="Dhaka delivery area"
                    className="w-full rounded-xl border border-white/12 bg-[#1d1610] px-3 py-2.5 text-sm text-[#faf6f0] focus:border-amber-400/60 focus:outline-none"
                  >
                    {DHAKA_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#8a7c6b]" />
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Flat / Landmark in Dhaka..."
                    className="w-full resize-none rounded-xl border border-white/12 bg-[#1d1610] py-2.5 pl-9 pr-3 text-sm text-[#faf6f0] placeholder:text-[#7a6d5e] focus:border-amber-400/60 focus:outline-none"
                  />
                </div>
              </div>

              <CheckoutExtras
                phone={phone}
                mode={deliveryMode}
                onModeChange={setDeliveryMode}
                days={scheduleDays}
                dayDate={scheduleDate}
                onDayChange={(date) => {
                  setScheduleDate(date);
                  setScheduleSlot("");
                }}
                slot={scheduleSlot}
                onSlotChange={setScheduleSlot}
              />

              {/* Payment Method */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  3. Payment Option
                </h3>

                <div className="space-y-2.5">
                  {/* Option 1: COD */}
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-all",
                      paymentMethod === "cod"
                        ? "border-amber-400/65 bg-amber-500/12"
                        : "border-white/10 bg-[#1d1610] hover:border-white/20"
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="accent-amber-500 h-4 w-4"
                    />
                    <Banknote className="h-5 w-5 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#faf6f0]">
                        Cash on Delivery / Counter
                      </p>
                      <p className="text-[11px] text-[#a89a89]">
                        Pay in BDT cash upon delivery or pickup
                      </p>
                    </div>
                  </label>

                  {/* Option 2: Card */}
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-all",
                      paymentMethod === "card"
                        ? "border-amber-400/65 bg-amber-500/12"
                        : "border-white/10 bg-[#1d1610] hover:border-white/20"
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === "card"}
                      onChange={() => setPaymentMethod("card")}
                      className="accent-amber-500 h-4 w-4"
                    />
                    <CreditCard className="h-5 w-5 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#faf6f0]">
                        Card Payment
                      </p>
                      <p className="text-[11px] text-[#a89a89]">
                        Visa / Mastercard / AMEX (Demo Only)
                      </p>
                    </div>
                  </label>

                  {paymentMethod === "card" && (
                    <div className="rounded-xl border border-sky-500/25 bg-[#120e0a] p-3.5 space-y-2.5 animate-fade-up">
                      <p className="text-[11px] font-medium text-sky-300">
                        Demo Sandbox — Do not enter real card details.
                      </p>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Cardholder Name"
                        className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs text-[#faf6f0] placeholder:text-[#7c6f60] focus:border-sky-400/60 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4532 8910 2234 4242"
                        maxLength={19}
                        className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs text-[#faf6f0] placeholder:text-[#7c6f60] focus:border-sky-400/60 focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs text-[#faf6f0] placeholder:text-[#7c6f60] focus:border-sky-400/60 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="CVV"
                          maxLength={4}
                          className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs text-[#faf6f0] placeholder:text-[#7c6f60] focus:border-sky-400/60 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Option 3: Online / MFS */}
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-all",
                      paymentMethod === "mfs"
                        ? "border-amber-400/65 bg-amber-500/12"
                        : "border-white/10 bg-[#1d1610] hover:border-white/20"
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="mfs"
                      checked={paymentMethod === "mfs"}
                      onChange={() => setPaymentMethod("mfs")}
                      className="accent-amber-500 h-4 w-4"
                    />
                    <Smartphone className="h-5 w-5 text-pink-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#faf6f0]">
                        Online / MFS (bKash, Nagad, Rocket)
                      </p>
                      <p className="text-[11px] text-[#a89a89]">
                        Send money demo interface with TrxID verification
                      </p>
                    </div>
                  </label>

                  {paymentMethod === "mfs" && (
                    <div className="rounded-xl border border-pink-500/25 bg-[#120e0a] p-3.5 space-y-3 animate-fade-up">
                      <div className="grid grid-cols-3 gap-2">
                        {MFS_PROVIDERS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setMfsProvider(p.id)}
                            className={cn(
                              "rounded-lg border py-2 text-xs font-bold transition-all",
                              mfsProvider === p.id
                                ? p.activeBg
                                : "border-white/10 bg-[#1d1610] text-[#b9ab99] hover:border-white/25"
                            )}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                      <div className="rounded-lg bg-[#1d1610] p-2.5 text-[11px] text-[#cfc0ad] space-y-1">
                        <p>
                          Demo Merchant ({activeMfs.label}):{" "}
                          <strong className={activeMfs.accent}>
                            {activeMfs.number}
                          </strong>
                        </p>
                        <p>
                          Payable Amount:{" "}
                          <strong className="text-amber-300">
                            {formatBDT(cartPricing.total)}
                          </strong>
                        </p>
                      </div>
                      <input
                        type="tel"
                        value={mfsPhone}
                        onChange={(e) => setMfsPhone(e.target.value)}
                        placeholder={`Your ${mfsProvider} Wallet Number`}
                        className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs text-[#faf6f0] placeholder:text-[#7c6f60] focus:border-amber-400/60 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        placeholder={`Enter Demo ${mfsProvider} TrxID (e.g., BL9K4M2X)`}
                        className="w-full rounded-lg border border-white/12 bg-[#1d1610] px-3 py-2 text-xs uppercase text-[#faf6f0] placeholder:text-[#7c6f60] placeholder:normal-case focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 bg-[#100c09] px-5 py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#b9ab99]">
                <span>
                  Subtotal {formatBDT(cartPricing.subtotal)}
                  {cartPricing.discount ? ` − Savings ${formatBDT(cartPricing.discount)}` : ""}
                  {" "}+ VAT {formatBDT(cartPricing.vat)} + Delivery{" "}
                  {cartPricing.deliveryCharge === 0
                    ? "Free"
                    : formatBDT(cartPricing.deliveryCharge)}
                </span>
              </div>
              <button
                type="submit"
                className="amber-glow-btn flex min-h-12 w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-[#120d08] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
                <span>Place Order • {formatBDT(cartPricing.total)}</span>
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
