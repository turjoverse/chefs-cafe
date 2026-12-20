"use client";

import React, { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

export function FoodImage({
  src,
  alt,
  className,
  imgClassName,
}: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={cn(
          "relative flex flex-col items-center justify-center bg-gradient-to-br from-[#2a1f16] via-[#1c140e] to-[#120d09] text-amber-400/70",
          className
        )}
      >
        <UtensilsCrossed className="h-9 w-9 mb-1.5 opacity-80" />
        <span className="text-[11px] font-medium tracking-wide uppercase text-amber-200/60 px-2 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-[#1b140f]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setHasError(true)}
        className={cn("h-full w-full object-cover", imgClassName)}
      />
    </div>
  );
}
