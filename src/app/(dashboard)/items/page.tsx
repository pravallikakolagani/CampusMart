import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Filter } from "lucide-react";

export default function ItemsPage({
    searchParams,
}: {
    searchParams: { [key: string]: string | string[] | undefined };
}) {
    const filter = searchParams.filter;
    const isAuctionFilter = filter === "auction";

    return (
        <div className="container px-4 py-8 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold capitalize">
                    {isAuctionFilter ? "Live Auctions 🔥" : "Browse Items"}
                </h1>
                <Button variant="outline" size="sm" className="gap-2">
                    <Filter className="w-4 h-4" /> Filters
                </Button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Mock Items Logic */}
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Link href={`/items/${i}`} key={i} className="group">
                        <Card className="border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="aspect-[4/3] bg-slate-100 overflow-hidden rounded-t-lg relative">
                                {/* Unique Badges based on index for variety */}
                                {i % 3 === 0 && (
                                    <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 animate-pulse">
                                        ENDING SOON
                                    </div>
                                )}

                                <div className="w-full h-full bg-gray-200 group-hover:scale-105 transition-transform duration-300 flex items-center justify-center text-slate-400 text-xs text-center p-2">
                                    [Item {i}]
                                </div>
                            </div>
                            <CardContent className="p-3">
                                <h3 className="font-medium text-sm truncate text-slate-900">
                                    {i % 2 === 0 ? "Engineering Graphics Drafter" : "Semester 1 Physics Notes"}
                                </h3>

                                {i % 3 === 0 ? (
                                    <div className="mt-2 text-red-600 font-mono font-bold text-sm flex items-center gap-1">
                                        <Clock className="w-3 h-3" /> 14:59
                                        <span className="text-slate-400 font-normal text-xs ml-auto">Bid: ₹320</span>
                                    </div>
                                ) : (
                                    <div className="mt-1">
                                        <p className="font-bold text-slate-700">₹{150 * i}</p>
                                        <p className="text-[10px] text-muted-foreground mt-1">Hoztel H5 • {i}m ago</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="mt-8 flex justify-center">
                <p className="text-sm text-slate-400">End of results</p>
            </div>
        </div>
    );
}
