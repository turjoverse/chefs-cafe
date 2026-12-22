import React from "react";

/** Placeholder shown while the saved menu loads from the browser. */
export function FoodCardSkeleton() {
  return (
    <div
      className="warm-card flex flex-col overflow-hidden rounded-2xl"
      aria-hidden="true"
    >
      <div className="skeleton h-48 w-full sm:h-52" />
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5 xl:p-4">
        <div className="skeleton h-5 w-3/4 rounded-md" />
        <div className="skeleton h-3 w-1/2 rounded-md" />
        <div className="skeleton h-3 w-full rounded-md" />
        <div className="skeleton h-3 w-5/6 rounded-md" />
        <div className="mt-2 flex items-center justify-between border-t border-white/8 pt-4">
          <div className="skeleton h-6 w-16 rounded-md" />
          <div className="skeleton h-11 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function MenuSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5"
      role="status"
      aria-label="Loading menu"
    >
      {Array.from({ length: count }).map((_, i) => (
        <FoodCardSkeleton key={i} />
      ))}
    </div>
  );
}
