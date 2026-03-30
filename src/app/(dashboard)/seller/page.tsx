"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getSellerItems, updateItemStatus, deleteItem, Item } from "@/lib/items";
import { SellerStats } from "@/components/marketplace/SellerStats";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { Button } from "@/components/ui/button";
import { PlusCircle, Search, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function SellerDashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'sold'>('active');

  const fetchItems = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    const result = await getSellerItems(user.uid);
    setItems(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      const success = await deleteItem(id);
      if (success) {
        setItems(items.filter(item => item.id !== id));
        toast.success("Listing deleted successfully");
      } else {
        toast.error("Failed to delete listing");
      }
    }
  };

  const handleStatusChange = async (id: string, status: 'active' | 'sold') => {
    const success = await updateItemStatus(id, status);
    if (success) {
      setItems(items.map(item => item.id === id ? { ...item, status } : item));
      toast.success(`Marked as ${status}`);
    } else {
      toast.error("Failed to update status");
    }
  };

  const filteredItems = items.filter(item => {
    if (activeTab === 'active') return item.status !== 'sold';
    return item.status === 'sold';
  });

  const activeCount = items.filter(i => i.status !== 'sold').length;
  const soldCount = items.filter(i => i.status === 'sold').length;
  const totalEarnings = items
    .filter(i => i.status === 'sold')
    .reduce((sum, i) => sum + (i.currentBid || i.price), 0);

  return (
    <div className="container px-4 py-8 pb-32 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Seller Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your campus marketplace listings</p>
        </div>
        <Link href="/sell" passHref>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md gap-2">
            <PlusCircle className="w-4 h-4" /> Create New Listing
          </Button>
        </Link>
      </div>

      <SellerStats 
        totalEarnings={totalEarnings} 
        activeListings={activeCount} 
        itemsSold={soldCount} 
      />

      <div className="mt-10">
        <div className="flex items-center gap-6 border-b border-slate-100 mb-6">
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-4 text-sm font-semibold transition-all relative ${
              activeTab === 'active' ? 'text-violet-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Active Listings ({activeCount})
            {activeTab === 'active' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-600 rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('sold')}
            className={`pb-4 text-sm font-semibold transition-all relative ${
              activeTab === 'sold' ? 'text-violet-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Sales History ({soldCount})
            {activeTab === 'sold' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-violet-600 rounded-full" />
            )}
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-violet-500 animate-spin mb-4" />
            <p className="text-slate-500 animate-pulse">Fetching your items...</p>
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid gap-4">
            {filteredItems.map(item => (
              <ListingCard 
                key={item.id} 
                item={item} 
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
              <AlertCircle className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              No {activeTab} listings yet
            </h3>
            <p className="text-muted-foreground text-sm max-w-[280px] text-center mt-1">
              {activeTab === 'active' 
                ? "Start selling by creating your first listing! High-quality photos help sell items faster."
                : "Your sold items will appear here once you mark them as completed."}
            </p>
            {activeTab === 'active' && (
              <Link href="/sell">
                <Button variant="outline" className="mt-6">
                  List an Item
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
