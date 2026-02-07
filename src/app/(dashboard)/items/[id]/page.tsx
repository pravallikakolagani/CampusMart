"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, MessageCircle, Share2, ShieldCheck, Heart } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";

export default function ItemPage({ params }: { params: { id: string } }) {
    const isAuction = true;

    const handleBid = () => {
        // 1. Trigger Confetti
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
            // since particles fall down, start a bit higher than random
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        // 2. Show Toast
        toast.success("Bid Placed! 🚀", {
            description: "You are currently the highest bidder.",
            duration: 3000,
        });
    };

    return (
        <div className="pb-24 bg-white min-h-screen">
            {/* 1. Image Gallery (Mobile First: Swipeable) */}
            <div className="aspect-square bg-slate-200 relative">
                <div className="flex items-center justify-center h-full text-slate-400">
                    [Product Image Viewer]
                </div>

                {/* Top Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                    <Button size="icon" variant="secondary" className="rounded-full shadow-sm bg-white/80 backdrop-blur">
                        <Share2 className="w-5 h-5 text-slate-700" />
                    </Button>
                    <Button size="icon" variant="secondary" className="rounded-full shadow-sm bg-white/80 backdrop-blur">
                        <Heart className="w-5 h-5 text-slate-700" />
                    </Button>
                </div>
            </div>

            <div className="container px-4 py-6 -mt-6 relative z-10 bg-white rounded-t-3xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                {/* 2. Header & Price */}
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 leading-tight">Engineering Graphics Drafter (Omega)</h1>
                        <p className="text-sm text-slate-500 mt-1">Hozel 5 • Posted 2h ago</p>
                    </div>
                    <div className="text-right">
                        {isAuction ? (
                            <div className="flex flex-col items-end">
                                <Badge variant="destructive" className="animate-pulse mb-1">
                                    🔥 Live Auction
                                </Badge>
                                <p className="text-2xl font-black text-red-600">₹320</p>
                            </div>
                        ) : (
                            <p className="text-2xl font-black text-slate-900">₹500</p>
                        )}
                    </div>
                </div>

                {/* 3. Auction Timer (If Active) */}
                {isAuction && (
                    <Card className="bg-red-50 border-red-100 mb-6 mt-4">
                        <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-red-100 p-2 rounded-full">
                                    <Clock className="w-6 h-6 text-red-600 animate-pulse" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-red-700 uppercase tracking-wide">Auction Ends In</p>
                                    <p className="text-xl font-mono font-black text-red-900">14:59</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-red-700">Current Bid</p>
                                <p className="font-bold text-red-900">+₹20 vs Base</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 4. Seller info */}
                <div className="flex items-center gap-4 py-6 border-b border-slate-100">
                    <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                        <AvatarImage src="/placeholder-user.jpg" />
                        <AvatarFallback>AK</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <h3 className="font-bold text-slate-900 flex items-center gap-1">
                            Ankit Kumar
                            <ShieldCheck className="w-4 h-4 text-green-500 fill-white" />
                        </h3>
                        <p className="text-xs text-slate-500">⭐ 4.8 (12 Sales) • CS Dept</p>
                    </div>
                    <Button variant="outline" size="sm">View Profile</Button>
                </div>

                {/* 5. Description */}
                <div className="py-6 space-y-3">
                    <h3 className="font-bold text-lg">Description</h3>
                    <p className="text-slate-600 leading-relaxed text-sm">
                        Used for 1 semester only. Condition is like new. Comes with the original box and all accessories including the scale and clips.
                        <br /><br />
                        Reason for selling: Finished the course.
                    </p>
                </div>

            </div>

            {/* 6. Sticky Action Bar */}
            <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-4 pb-8 md:pb-4 z-40 flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-12 w-12 shrink-0">
                    <MessageCircle className="w-6 h-6 text-slate-700" />
                </Button>

                {isAuction ? (
                    <div className="flex-1 flex gap-2">
                        <Button className="flex-1 h-12 bg-slate-100 text-slate-900 hover:bg-slate-200 font-bold">
                            Bid ₹330
                        </Button>
                        <Button
                            className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white font-bold shadow-lg shadow-red-200 active:scale-95 transition-transform"
                            onClick={handleBid}
                        >
                            Bid ₹350 🚀
                        </Button>
                    </div>
                ) : (
                    <Button className="flex-1 h-12 bg-violet-600 hover:bg-violet-700 text-white font-bold shadow-lg shadow-violet-200">
                        Buy Now for ₹500
                    </Button>
                )}
            </div>
        </div>
    );
}
