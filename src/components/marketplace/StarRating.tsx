"use client";

import React from "react";
import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export function StarRating({
  rating,
  max = 5,
  size = "md",
  readonly = true,
  onChange,
  className,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);

  const starSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-6 h-6",
  }[size];

  const stars = Array.from({ length: max }, (_, i) => i + 1);

  const renderStar = (index: number) => {
    const isFull = (hoverRating !== null ? hoverRating : rating) >= index;
    const isHalf = !isFull && (hoverRating !== null ? hoverRating : rating) >= index - 0.5;

    return (
      <div
        key={index}
        className={cn(
          "relative inline-block",
          !readonly && "cursor-pointer transition-transform hover:scale-110"
        )}
        onClick={() => !readonly && onChange?.(index)}
        onMouseEnter={() => !readonly && setHoverRating(index)}
        onMouseLeave={() => !readonly && setHoverRating(null)}
      >
        <Star
          className={cn(
            starSize,
            "text-slate-200 fill-slate-200",
            isFull && "text-yellow-400 fill-yellow-400",
            !isFull && isHalf && "text-yellow-400"
          )}
        />
        {isHalf && (
          <div className="absolute inset-0 overflow-hidden w-1/2">
            <Star className={cn(starSize, "text-yellow-400 fill-yellow-400")} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {stars.map(renderStar)}
      {readonly && (
        <span className={cn(
          "ml-2 font-bold text-slate-700",
          size === "sm" && "text-xs",
          size === "md" && "text-sm",
          size === "lg" && "text-base"
        )}>
          {(rating || 0).toFixed(1)}
        </span>
      )}
    </div>
  );
}
