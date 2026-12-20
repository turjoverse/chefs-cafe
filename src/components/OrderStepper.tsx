"use client";

import React from "react";
import {
  Bike,
  Check,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
} from "lucide-react";
import type { OrderStatus } from "@/types";
import { cn, getStatusIndex, ORDER_STEPS } from "@/lib/utils";

interface OrderStepperProps {
  currentStatus: OrderStatus;
}

const STEP_ICONS = [ClipboardCheck, ChefHat, Bike, CheckCircle2];

export function OrderStepper({ currentStatus }: OrderStepperProps) {
  const activeIdx = getStatusIndex(currentStatus);
  const progressPercent = (activeIdx / (ORDER_STEPS.length - 1)) * 100;

  return (
    <div className="w-full">
      {/* Desktop Horizontal Stepper */}
      <div className="hidden md:block relative pt-2 pb-1">
        {/* Track Background */}
        <div className="absolute left-[12.5%] right-[12.5%] top-9 h-1 rounded-full bg-white/10" />
        {/* Track Fill */}
        <div
          className="absolute left-[12.5%] top-9 h-1 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-700 ease-out"
          style={{ width: `${progressPercent * 0.75}%` }}
        />

        <div className="relative grid grid-cols-4 gap-4">
          {ORDER_STEPS.map((step, index) => {
            const Icon = STEP_ICONS[index];
            const isCompleted = index < activeIdx;
            const isCurrent = index === activeIdx;

            return (
              <div
                key={step.status}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={cn(
                    "relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition-all duration-500",
                    isCompleted
                      ? "border-amber-400 bg-amber-500 text-[#120d08] shadow-lg shadow-amber-500/30"
                      : isCurrent
                      ? currentStatus === "Completed"
                        ? "border-emerald-400 bg-emerald-500 text-[#0c140e] shadow-xl shadow-emerald-500/35"
                        : "border-amber-400 bg-amber-500/20 text-amber-300 shadow-xl shadow-amber-500/30"
                      : "border-white/12 bg-[#1a140f] text-[#6d6152]"
                  )}
                >
                  {isCurrent && currentStatus !== "Completed" && (
                    <span className="absolute -inset-1.5 rounded-2xl border border-amber-400/50 animate-ping opacity-40" />
                  )}
                  {isCompleted ? (
                    <Check className="h-6 w-6 stroke-[3]" />
                  ) : (
                    <Icon className="h-6 w-6" />
                  )}
                </div>

                <p
                  className={cn(
                    "mt-3.5 text-sm font-bold leading-snug",
                    isCompleted || isCurrent
                      ? "text-[#faf6f0]"
                      : "text-[#786b5c]"
                  )}
                >
                  {step.status}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs leading-relaxed max-w-[190px]",
                    isCurrent ? "text-amber-300/90" : "text-[#8a7c6b]"
                  )}
                >
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Stepper */}
      <div className="md:hidden space-y-1">
        {ORDER_STEPS.map((step, index) => {
          const Icon = STEP_ICONS[index];
          const isCompleted = index < activeIdx;
          const isCurrent = index === activeIdx;
          const isLast = index === ORDER_STEPS.length - 1;

          return (
            <div key={step.status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-500",
                    isCompleted
                      ? "border-amber-400 bg-amber-500 text-[#120d08]"
                      : isCurrent
                      ? currentStatus === "Completed"
                        ? "border-emerald-400 bg-emerald-500 text-[#0c140e]"
                        : "border-amber-400 bg-amber-500/20 text-amber-300"
                      : "border-white/12 bg-[#1a140f] text-[#6d6152]"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5 stroke-[3]" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      "w-0.5 flex-1 min-h-8 my-1 rounded-full transition-colors duration-500",
                      index < activeIdx ? "bg-amber-400" : "bg-white/10"
                    )}
                  />
                )}
              </div>

              <div className="pb-5 pt-1">
                <p
                  className={cn(
                    "text-sm font-bold",
                    isCompleted || isCurrent
                      ? "text-[#faf6f0]"
                      : "text-[#786b5c]"
                  )}
                >
                  {step.status}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#9b8c7a]">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
