"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  rating,
  max = 5,
  size = 16,
  className,
  interactive = false,
  onChange,
}: {
  rating: number;
  max?: number;
  size?: number;
  className?: string;
  interactive?: boolean;
  onChange?: (value: number) => void;
}) {
  return (
    <div className={cn("flex items-center gap-0.5", className)} role={interactive ? "radiogroup" : undefined}>
      {Array.from({ length: max }, (_, i) => i + 1).map((value) => (
        <button
          type="button"
          key={value}
          disabled={!interactive}
          onClick={() => onChange?.(value)}
          className={cn(!interactive && "cursor-default", interactive && "transition-transform hover:scale-110")}
          aria-label={`${value} star${value === 1 ? "" : "s"}`}
        >
          <Star
            width={size}
            height={size}
            className={cn(value <= rating ? "fill-warning text-warning" : "fill-transparent text-neutral-300")}
          />
        </button>
      ))}
    </div>
  );
}
