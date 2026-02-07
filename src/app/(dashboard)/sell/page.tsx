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
import { UploadCloud, CheckCircle2, AlertTriangle } from "lucide-react";
import { Switch } from "@/components/ui/switch"; // Need to install switch

export default function SellPage() {
    return (
        <div className="container max-w-2xl py-8 px-4">
            <h1 className="text-3xl font-bold mb-2">Sell an Item 🏷️</h1>
            <p className="text-muted-foreground mb-8">Turn your clutter into cash. Listings with photos sell 3x faster.</p>

            <div className="grid gap-8">
                {/* Step 1: Photos */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        1. Upload Photos <span className="text-red-500">*</span>
                    </h2>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl h-48 bg-slate-50 flex flex-col items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer group">
                        <div className="p-4 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                            <UploadCloud className="w-6 h-6 text-violet-600" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">Click to upload or drag & drop</p>
                        <p className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
                    </div>
                </section>

                {/* Step 2: Details */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold">2. Item Details</h2>
                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" placeholder="e.g. Engineering Graphics Drafter (Omega)" />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="category">Category</Label>
                            <Select>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="academic">📚 Books & Notes</SelectItem>
                                    <SelectItem value="tech">📱 Tech & Gadgets</SelectItem>
                                    <SelectItem value="hostel">🛏️ Hostel Essentials</SelectItem>
                                    <SelectItem value="other">🎸 Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                placeholder="Condition, brand, reason for selling..."
                                className="h-32 resize-none"
                            />
                        </div>
                    </div>
                </section>

                {/* Step 3: Pricing Strategy */}
                <section className="space-y-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        3. Smart Pricing 🧠
                    </h2>
                    <Card className="border-violet-100 bg-violet-50/50">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-medium flex items-center gap-2 text-violet-900">
                                <CheckCircle2 className="w-5 h-5 text-violet-600" />
                                Enable "Dead Stock" Protection?
                            </CardTitle>
                            <CardDescription className="text-violet-700/80">
                                If no one views this item for 7 days, we'll automatically drop the price by 10% to boost visibility.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center space-x-2">
                                {/* Toggle Switch Placeholder - implementing as checkbox for MVP */}
                                <input type="checkbox" id="autoprice" className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500" defaultChecked />
                                <label htmlFor="autoprice" className="text-sm font-medium text-violet-900 cursor-pointer select-none">
                                    Yes, help me sell faster!
                                </label>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="price">Base Price (₹)</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-500 font-bold">₹</span>
                                <Input id="price" type="number" className="pl-8 font-bold text-lg" placeholder="500" />
                            </div>
                        </div>
                        <div className="grid gap-2 opacity-50 pointer-events-none">
                            <Label htmlFor="floor">Floor Price (Min)</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-500 font-bold">₹</span>
                                <Input id="floor" type="number" className="pl-8" placeholder="400" />
                            </div>
                        </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-orange-500" />
                        Floor Price is the lowest we'll go. (Disabled for MVP)
                    </p>
                </section>

                <Button size="lg" className="w-full bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-700 hover:to-pink-600 text-white shadow-lg text-lg font-bold h-12">
                    Post Listing 🚀
                </Button>
            </div>
        </div>
    );
}
