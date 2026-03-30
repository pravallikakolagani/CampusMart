"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, Share2, ShieldCheck, Heart, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { ChatButton } from "@/components/chat/ChatButton";
import { getItem, Item } from "@/lib/items";
import { getUserProfile, UserProfile } from "@/lib/user";
import { StarRating } from "@/components/marketplace/StarRating";
import { TrustBadge } from "@/components/marketplace/TrustBadge";

export default function ItemPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [item, setItem] = useState<Item | null>(null);
    const [seller, setSeller] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            getItem(id).then(async (fetchedItem) => {
                setItem(fetchedItem);
                if (fetchedItem?.sellerId) {
                    const sellerProf = await getUserProfile(fetchedItem.sellerId);
                    setSeller(sellerProf);
                }
                setLoading(false);
            });
        }
    }, [id]);

    const handleBid = () => {
        const duration = 2 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 50 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        toast.success("Bid Placed! 🚀", {
            description: "You are currently the highest bidder.",
            duration: 3000,
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
        );
    }

    if (!item) {
        return (
            <div className="container py-20 text-center">
                <h1 className="text-2xl font-bold font-heading">Item not found</h1>
                <p className="text-muted-foreground mt-2">The item you're looking for doesn't exist.</p>
                <Link href="/items" className="mt-6 inline-block">
                    <Button variant="outline">Back to Marketplace</Button>
                </Link>
            </div>
        );
    }

    const isAuction = item.isAuction;

    return (
        <div className="pb-24 bg-white min-h-screen">
            {/* 1. Image Gallery */}
            <div className="aspect-square bg-slate-100 relative">
                <img 
                    src={item.imageUrl || "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&fit=crop"} 
                    className="w-full h-full object-cover"
                    alt={item.title}
                />

                {/* Top Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                    <Button size="icon" variant="secondary" className="rounded-full shadow-sm bg-white/80 backdrop-blur border-none hover:bg-white">
                        <Share2 className="w-5 h-5 text-slate-700" />
                    </Button>
                    <Button size="icon" variant="secondary" className="rounded-full shadow-sm bg-white/80 backdrop-blur border-none hover:bg-white">
                        <Heart className="w-5 h-5 text-slate-700" />
                    </Button>
                </div>
            </div>

            <div className="container px-4 py-8 -mt-8 relative z-10 bg-white rounded-t-[32px] shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
                {/* 2. Header & Price */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight mb-2">{item.title}</h1>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                            <Badge variant="outline" className="bg-slate-50 border-slate-200">
                                {item.category}
                            </Badge>
                            <span>• {item.location || "Campus"}</span>
                            <span>• {item.createdAt?.toDate().toLocaleDateString()}</span>
                        </div>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                        {isAuction ? (
                            <div className="flex flex-col items-end">
                                <Badge variant="destructive" className="animate-pulse mb-1 rounded-full px-3">
                                    LIVE AUCTION
                                </Badge>
                                <p className="text-3xl font-black text-red-600">₹{item.currentBid || item.price}</p>
                            </div>
                        ) : (
                            <p className="text-3xl font-black text-slate-900">₹{item.price}</p>
                        )}
                    </div>
                </div>

                {/* 3. Auction Timer */}
                {isAuction && (
                    <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-100 mb-8 overflow-hidden">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="bg-red-500/10 p-2.5 rounded-2xl">
                                    <Clock className="w-6 h-6 text-red-600 animate-pulse" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-red-700 uppercase tracking-[0.1em]">Remaining Time</p>
                                    <p className="text-2xl font-mono font-black text-red-900">14:59</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold text-red-700 uppercase tracking-[0.1em]">Min. Next Bid</p>
                                <p className="font-bold text-red-900">₹{(item.currentBid || item.price) + 10}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 4. Seller info */}
                <div className="flex items-center gap-4 py-8 border-y border-slate-50 mb-6">
                    <Avatar className="h-14 w-14 border-2 border-white shadow-md ring-2 ring-violet-50">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-violet-100 text-violet-700 font-bold text-lg">
                            {item.sellerName?.substring(0, 2).toUpperCase() || "SK"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-bold text-slate-900 text-lg leading-none">
                                {item.sellerName || "Campus Seller"}
                            </h3>
                            <TrustBadge trustScore={seller?.trustScore || 5} ratingCount={seller?.ratingCount || 0} showText={false} />
                        </div>
                        <div className="flex items-center gap-2">
                            <StarRating rating={seller?.trustScore || 5} size="sm" />
                            <span className="text-[11px] text-slate-400 font-medium">({seller?.ratingCount || 0} reviews)</span>
                        </div>
                    </div>
                    <Link href={`/profile/${item.sellerId}`}>
                        <Button variant="ghost" size="sm" className="text-violet-600 hover:bg-violet-50 hover:text-violet-700 font-bold">
                            View Profile
                        </Button>
                    </Link>
                </div>

                {/* 5. Description */}
                <div className="py-4">
                    <h3 className="font-bold text-xl mb-3 font-heading">Product Details</h3>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="p-3 bg-slate-50 rounded-xl">
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Condition</p>
                            <p className="text-sm font-semibold text-slate-700">{item.condition || "Gently Used"}</p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl">
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Availability</p>
                            <p className="text-sm font-semibold text-slate-700">Immediate Pick-up</p>
                        </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                        {item.description}
                    </p>
                </div>
            </div>

            {/* 6. Sticky Action Bar */}
            <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-slate-100 p-4 pb-10 md:pb-4 z-40 flex items-center gap-4">
                <ChatButton
                    itemId={id}
                    itemName={item.title}
                    sellerId={item.sellerId}
                    sellerName={item.sellerName || "Seller"}
                    itemImage={item.imageUrl}
                />

                {isAuction ? (
                    <div className="flex-1 flex gap-2">
                        <Button className="flex-1 h-12 bg-slate-100 text-slate-900 hover:bg-slate-200 font-bold rounded-xl transition-all">
                            Bid ₹{(item.currentBid || item.price) + 10}
                        </Button>
                        <Button
                            className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-200 active:scale-95 transition-all rounded-xl"
                            onClick={handleBid}
                        >
                            Place Bid 🚀
                        </Button>
                    </div>
                ) : (
                    <Button className="flex-1 h-12 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold shadow-lg shadow-violet-200 rounded-xl transition-all">
                        Buy Now for ₹{item.price}
                    </Button>
                )}
            </div>
        </div>
    );
}
