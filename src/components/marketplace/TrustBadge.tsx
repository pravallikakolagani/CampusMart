import React from "react";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Award, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface TrustBadgeProps {
  trustScore: number;
  ratingCount: number;
  className?: string;
  showText?: boolean;
}

export function TrustBadge({
  trustScore,
  ratingCount,
  className,
  showText = true,
}: TrustBadgeProps) {
  // Logic for different trust levels
  const isTopRated = trustScore >= 4.8 && ratingCount >= 10;
  const isTrusted = trustScore >= 4.0 && ratingCount >= 3;
  const isNew = ratingCount < 3;

  if (isTopRated) {
    return (
      <Badge 
        variant="secondary" 
        className={cn("bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200 gap-1", className)}
      >
        <Award className="w-3 h-3" />
        {showText && "Top Rated Seller"}
      </Badge>
    );
  }

  if (isTrusted) {
    return (
      <Badge 
        variant="secondary" 
        className={cn("bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200 gap-1", className)}
      >
        <ShieldCheck className="w-3 h-3" />
        {showText && "Trusted Community Member"}
      </Badge>
    );
  }

  if (isNew) {
    return (
      <Badge 
        variant="secondary" 
        className={cn("bg-slate-100 text-slate-600 border-slate-200 gap-1", className)}
      >
        <Star className="w-3 h-3" />
        {showText && "New Member"}
      </Badge>
    );
  }

  return null;
}
