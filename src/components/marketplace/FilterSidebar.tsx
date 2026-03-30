"use strict";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Filter, RotateCcw } from "lucide-react";

const CATEGORIES = ["All", "Books", "Electronics", "Stationery", "Clothing", "Sports", "Others"];
const CONDITIONS = ["Any", "New", "Like New", "Good", "Fair"];

export function FilterSidebar({ isMobile = false, onClose }: { isMobile?: boolean; onClose?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "All";
  const currentCondition = searchParams.get("condition") || "Any";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const saleType = searchParams.get("type") || "all";

  const updateFilters = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "All" || value === "Any" || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.push(`/items?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/items");
    if (onClose) onClose();
  };

  const FilterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Filter className="w-4 h-4" /> Filters
        </h3>
        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground h-8 px-2 gap-1 text-xs">
          <RotateCcw className="w-3 h-3" /> Reset
        </Button>
      </div>

      <div className="space-y-3">
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Badge
              key={cat}
              variant={currentCategory === cat ? "default" : "outline"}
              className="cursor-pointer px-3 py-1"
              onClick={() => updateFilters({ category: cat })}
            >
              {cat}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Sale Type</Label>
        <Select value={saleType} onValueChange={(val) => updateFilters({ type: val })}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="auction">Auctions Only</SelectItem>
            <SelectItem value="buy-now">Buy Now Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label>Price Range (₹)</Label>
        <div className="flex gap-2 items-center">
          <Input
            type="number"
            placeholder="Min"
            className="h-9"
            value={minPrice}
            onChange={(e) => updateFilters({ minPrice: e.target.value })}
          />
          <span className="text-slate-400">-</span>
          <Input
            type="number"
            placeholder="Max"
            className="h-9"
            value={maxPrice}
            onChange={(e) => updateFilters({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label>Condition</Label>
        <Select value={currentCondition} onValueChange={(val) => updateFilters({ condition: val })}>
          <SelectTrigger>
            <SelectValue placeholder="Select condition" />
          </SelectTrigger>
          <SelectContent>
            {CONDITIONS.map((cond) => (
              <SelectItem key={cond} value={cond}>
                {cond}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isMobile && (
        <Button className="w-full mt-4 bg-violet-600" onClick={onClose}>
          Show Results
        </Button>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <div className="p-6 bg-white rounded-t-xl max-h-[90vh] overflow-y-auto">
        {FilterContent}
      </div>
    );
  }

  return (
    <div className="w-64 shrink-0 h-fit sticky top-24 p-6 bg-white rounded-xl border border-slate-100 shadow-sm">
      {FilterContent}
    </div>
  );
}
