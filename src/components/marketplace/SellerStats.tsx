"use strict";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, Package, CheckCircle2, TrendingUp } from "lucide-react";

interface SellerStatsProps {
  totalEarnings: number;
  activeListings: number;
  itemsSold: number;
}

export function SellerStats({ totalEarnings, activeListings, itemsSold }: SellerStatsProps) {
  const stats = [
    {
      label: "Total Earnings",
      value: `₹${totalEarnings.toLocaleString()}`,
      icon: IndianRupee,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Active Listings",
      value: activeListings.toString(),
      icon: Package,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Items Sold",
      value: itemsSold.toString(),
      icon: CheckCircle2,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Profile Views",
      value: "128", // Mocked for now
      icon: TrendingUp,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-none shadow-sm overflow-hidden">
          <CardContent className="p-4 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.bg}`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {stat.label}
              </p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{stat.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
