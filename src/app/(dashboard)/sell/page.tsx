"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { UploadCloud, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { createItem } from "@/lib/items";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function SellPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    
    const [formData, setFormData] = useState({
        title: "",
        category: "other",
        description: "",
        price: "",
        isAuction: false,
        condition: "Good"
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast.error("You must be logged in to sell items");
            return;
        }

        if (!formData.title || !formData.price) {
            toast.error("Please fill in all required fields");
            return;
        }

        setLoading(true);
        try {
            const itemId = await createItem({
                title: formData.title,
                category: formData.category,
                description: formData.description,
                price: Number(formData.price),
                sellerId: user.uid,
                sellerName: user.email?.split('@')[0] || "Student",
                isAuction: formData.isAuction,
                condition: formData.condition,
                imageUrl: "https://images.unsplash.com/photo-1544640808-32ca72ac7f67?w=800&q=80" // Mock image for now
            });

            if (itemId) {
              toast.success("Listing created successfully!");
              router.push("/seller");
            } else {
              toast.error("Failed to create listing");
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="container max-w-2xl py-8 px-4 pb-32">
            <h1 className="text-3xl font-bold mb-2">Sell an Item 🏷️</h1>
            <p className="text-muted-foreground mb-8">Turn your clutter into cash. Listings with photos sell 3x faster.</p>

            <div className="grid gap-8">
                {/* Step 1: Photos */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        1. Upload Photos <span className="text-muted-foreground font-normal text-sm">(Optional for MVP)</span>
                    </h2>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl h-48 bg-slate-50 flex flex-col items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer group">
                        <div className="p-4 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                            <UploadCloud className="w-6 h-6 text-violet-600" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">Photos will be supported soon!</p>
                        <p className="text-xs text-slate-400 mt-1">Using placeholder for now</p>
                    </div>
                </section>

                {/* Step 2: Details */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold">2. Item Details</h2>
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
                            <Input 
                                id="title" 
                                placeholder="e.g. Engineering Graphics Drafter (Omega)" 
                                value={formData.title}
                                onChange={(e) => setFormData({...formData, title: e.target.value})}
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="category">Category</Label>
                            <Select 
                                value={formData.category} 
                                onValueChange={(val) => setFormData({...formData, category: val})}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="academic">📚 Books & Notes</SelectItem>
                                    <SelectItem value="tech">📱 Tech & Gadgets</SelectItem>
                                    <SelectItem value="hostel">🛏️ Hostel Essentials</SelectItem>
                                    <SelectItem value="clothing">👕 Clothing</SelectItem>
                                    <SelectItem value="other">🎸 Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="condition">Condition</Label>
                            <Select 
                                value={formData.condition} 
                                onValueChange={(val) => setFormData({...formData, condition: val})}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select condition" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="New">New</SelectItem>
                                    <SelectItem value="Like New">Like New</SelectItem>
                                    <SelectItem value="Good">Good</SelectItem>
                                    <SelectItem value="Fair">Fair</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Condition, brand, reason for selling..."
                                className="h-32 resize-none"
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                            />
                        </div>
                    </div>
                </section>

                {/* Step 3: Pricing Strategy */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        3. Pricing 💰
                    </h2>
                    
                    <div className="flex items-center space-x-2 mb-4">
                        <input 
                            type="checkbox" 
                            id="isAuction" 
                            className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500" 
                            checked={formData.isAuction}
                            onChange={(e) => setFormData({...formData, isAuction: e.target.checked})}
                        />
                        <label htmlFor="isAuction" className="text-sm font-medium text-slate-700 cursor-pointer select-none">
                            Enable Auction Mode?
                        </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="price">{formData.isAuction ? "Starting Bid" : "Price"} (₹) <span className="text-red-500">*</span></Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-500 font-bold">₹</span>
                                <Input 
                                    id="price" 
                                    type="number" 
                                    className="pl-8 font-bold text-lg" 
                                    placeholder="500" 
                                    value={formData.price}
                                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <Button 
                    type="submit"
                    size="lg" 
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-700 hover:to-pink-600 text-white shadow-lg text-lg font-bold h-12"
                >
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" /> Posting...
                        </span>
                    ) : (
                        "Post Listing 🚀"
                    )}
                </Button>
            </div>
        </form>
    );
}
