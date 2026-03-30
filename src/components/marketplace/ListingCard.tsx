"use strict";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit2, Trash2, CheckCircle, ExternalLink, MoreVertical } from "lucide-react";
import { Item } from "@/lib/items";
import Link from "next/link";

interface ListingCardProps {
  item: Item;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: 'active' | 'sold') => void;
}

export function ListingCard({ item, onDelete, onStatusChange }: ListingCardProps) {
  const isSold = item.status === 'sold';
  
  return (
    <Card className={`overflow-hidden border-slate-100 shadow-sm hover:shadow-md transition-all ${isSold ? 'opacity-75' : ''}`}>
      <div className="flex flex-col sm:flex-row h-full">
        <div className="w-full sm:w-48 h-32 sm:h-auto relative overflow-hidden shrink-0">
          <img
            src={item.imageUrl || "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop"}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          {isSold && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Badge className="bg-green-500 text-white font-bold px-3 py-1">SOLD</Badge>
            </div>
          )}
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-semibold text-slate-900 line-clamp-1">{item.title}</h3>
              <Badge variant={item.isAuction ? "destructive" : "secondary"} className="text-[10px] shrink-0">
                {item.isAuction ? "AUCTION" : "FIXED"}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 line-clamp-1 mb-2">
              {item.category} • Posted on {item.createdAt?.toDate().toLocaleDateString() || "Recently"}
            </p>
            <p className="text-lg font-bold text-violet-600">
              ₹{item.currentBid || item.price}
              {item.isAuction && <span className="text-xs font-normal text-slate-400 ml-1">Current Bid</span>}
            </p>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-50">
            {!isSold && (
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 text-xs gap-1 hover:bg-green-50 hover:text-green-600 hover:border-green-200"
                onClick={() => onStatusChange(item.id, 'sold')}
              >
                <CheckCircle className="w-3.5 h-3.5" /> Mark Sold
              </Button>
            )}
            <Link href={`/items/${item.id}`} passHref>
              <Button variant="ghost" size="sm" className="h-8 text-xs gap-1">
                <ExternalLink className="w-3.5 h-3.5" /> View
              </Button>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                <Edit2 className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-slate-400 hover:text-red-600"
                onClick={() => onDelete(item.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
