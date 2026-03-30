"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Filter, Search, Sparkles, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { SearchInput } from "@/components/marketplace/SearchInput";
import { FilterSidebar } from "@/components/marketplace/FilterSidebar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { searchItems, Item } from "@/lib/items";
import { formatAuctionTimer } from "@/lib/auction-logic";
import { StarRating } from "@/components/marketplace/StarRating";
import { TrustBadge } from "@/components/marketplace/TrustBadge";

export default function ItemsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const params = React.use(searchParams);
    const router = useRouter();
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const q = typeof params.q === "string" ? params.q : undefined;
    const category = typeof params.category === "string" ? params.category : undefined;
    const type = typeof params.type === "string" ? params.type : undefined;
    const minPrice = typeof params.minPrice === "string" ? parseInt(params.minPrice) : undefined;
    const maxPrice = typeof params.maxPrice === "string" ? parseInt(params.maxPrice) : undefined;
    const condition = typeof params.condition === "string" ? params.condition : undefined;

    useEffect(() => {
        async function fetchItems() {
            setLoading(true);
            const results = await searchItems({
                searchTerm: q,
                category: category,
                isAuction: type === "auction" ? true : type === "buy-now" ? false : undefined,
                minPrice,
                maxPrice,
                condition,
            });
            setItems(results);
            setLoading(false);
        }
        fetchItems();
    }, [q, category, type, minPrice, maxPrice, condition]);

    // eslint-disable-next-line
    const now = Date.now();

    return (
        <div className="container px-4 py-8 pb-24 lg:flex gap-8">
            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <FilterSidebar />
            </div>

            <div className="flex-1">
                {/* Header & Search */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
                    <div className="w-full md:w-auto">
                        <h1 className="text-2xl font-bold">
                            {category && category !== "All" ? category : "Browse Items"}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {items.length} {items.length === 1 ? "item" : "items"} found
                        </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <SearchInput />
                        <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="icon" className="lg:hidden shrink-0">
                                    <Filter className="w-4 h-4" />
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="p-0 border-none bg-transparent sm:max-w-md">
                                <FilterSidebar isMobile onClose={() => setIsFilterOpen(false)} />
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                            <div key={i} className="animate-pulse">
                                <div className="aspect-[4/3] bg-slate-200 rounded-lg mb-2"></div>
                                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : items.length > 0 ? (
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {items.map((item) => (
                            <Link href={`/items/${item.id}`} key={item.id} className="group">
                                <Card className="border-slate-100 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden rounded-t-lg relative">
                                        {item.isAuction && (
                                            <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 animate-pulse">
                                                AUCTION
                                            </div>
                                        )}
                                        <img
                                            src={item.imageUrl || "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop"}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                    <CardContent className="p-3 flex-1 flex flex-col">
                                        <h3 className="font-medium text-sm line-clamp-2 text-slate-900 mb-2">
                                            {item.title}
                                        </h3>

                                        <div className="mt-auto">
                                            {item.isAuction ? (
                                                <div className="text-red-600 font-mono font-bold text-sm flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> 
                                                    {item.auctionEndTime ? formatAuctionTimer(Math.max(0, Math.floor((item.auctionEndTime.toMillis() - now) / 1000))) : "14:59"}
                                                    <span className="text-slate-400 font-normal text-xs ml-auto text-[10px]">Bid: ₹{item.currentBid || item.price}</span>
                                                </div>
                                            ) : (
                                                <div>
                                                    <p className="font-bold text-slate-700">₹{item.price}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-1">
                                                        {item.location || "Campus"} • {item.category}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-auto pt-3 border-t border-slate-50 flex items-center justify-between">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-muted-foreground mb-0.5">{item.sellerName || "Student"}</span>
                                                {item.sellerRating !== undefined && (
                                                    <StarRating rating={item.sellerRating} size="sm" />
                                                )}
                                            </div>
                                            {item.sellerRating !== undefined && (
                                                <TrustBadge 
                                                    trustScore={item.sellerRating} 
                                                    ratingCount={item.sellerRatingCount || 0} 
                                                    showText={false} 
                                                />
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                            <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900">No items found</h3>
                        <p className="text-muted-foreground text-sm max-w-[250px] text-center mt-1">
                            Try adjusting your search or filters to find what you&apos;re looking for.
                        </p>
                        <Button 
                            variant="outline" 
                            className="mt-6 gap-2"
                            onClick={() => router.push("/items")}
                        >
                            <RotateCcw className="w-4 h-4" /> Clear All Filters
                        </Button>
                    </div>
                )}

                <div className="mt-12 flex justify-center">
                    <p className="text-xs text-slate-400 italic flex items-center gap-2">
                        <Sparkles className="w-3 h-3" /> 
                        Showing the best results for you
                    </p>
                </div>
            </div>
        </div>
    );
}
