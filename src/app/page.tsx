/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, TrendingDown, Sparkles } from "lucide-react";
import { getAuctionItems, getRecentItems } from "@/lib/items";
import { formatAuctionTimer } from "@/lib/auction-logic";

export default async function Home() {
  // eslint-disable-next-line
  const now = Date.now();
  const [auctionItems, recentItems] = await Promise.all([
    getAuctionItems(4),
    getRecentItems(8)
  ]);

  return (
    <div className="pb-20 md:pb-8">
      {/* Hero Section: Live Auctions */}
      <section className="bg-gradient-to-b from-slate-50 to-slate-100 py-6 md:py-10">
        <div className="container px-4 md:px-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
              🔥 Live Auctions
              <span className="animate-pulse h-2 w-2 rounded-full bg-red-500 block"></span>
            </h2>
            <Link href="/items?filter=auction" className="text-sm font-medium text-violet-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="flex overflow-x-auto gap-4 pb-4 snap-x pr-4">
            {auctionItems.length > 0 ? (
              auctionItems.map((item) => (
                <Link href={`/items/${item.id}`} key={item.id} className="min-w-[280px] md:min-w-[320px] snap-center group">
                  <Card className="border-red-100 shadow-md relative overflow-hidden hover:shadow-lg transition-shadow h-full">
                    <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 animate-pulse">
                      ENDING SOON
                    </div>
                    <div className="h-40 bg-slate-200 overflow-hidden relative">
                      <img
                        src={item.imageUrl || "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop"}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg truncate">{item.title}</h3>
                      <div className="flex items-center gap-2 mt-2 text-red-600 font-mono font-bold text-xl">
                        <Clock className="w-5 h-5" />
                        {item.auctionEndTime ? formatAuctionTimer(Math.max(0, Math.floor((item.auctionEndTime.toMillis() - now) / 1000))) : "14:59"}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Current Bid: ₹{item.currentBid || item.price}</p>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                        Place Bid
                      </Button>
                    </CardFooter>
                  </Card>
                </Link>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center w-full py-12 bg-white/50 rounded-xl border border-dashed border-slate-300">
                <Sparkles className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-slate-500 font-medium">No live auctions right now</p>
                <p className="text-slate-400 text-xs mt-1">Check back later or start your own!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Fresh Arrivals Grid */}
      <section className="container px-4 md:px-6 py-6">
        <h2 className="text-xl font-bold tracking-tight mb-4 text-slate-900">
          Fresh Arrivals 🚀
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {recentItems.length > 0 ? (
            recentItems.map((item) => (
              <Link href={`/items/${item.id}`} key={item.id} className="group">
                <Card className="border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden rounded-t-lg relative">
                    {item.discount && (
                      <Badge className="absolute top-2 left-2 bg-green-500 hover:bg-green-600 text-white gap-1 z-10">
                        <TrendingDown className="w-3 h-3" /> -{item.discount}%
                      </Badge>
                    )}

                    <img
                      src={item.imageUrl || "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop"}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium text-sm truncate text-slate-900">{item.title}</h3>
                    <p className="font-bold text-slate-700 mt-1">₹{item.price}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{item.location || 'Campus'} • Just now</p>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
             [1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="aspect-[4/3] bg-slate-200 rounded-lg mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                </div>
             ))
          )}
        </div>

        <div className="mt-8 flex justify-center">
          <Button variant="outline" className="text-violet-600 border-violet-200 hover:bg-violet-50" asChild>
            <Link href="/items">Load More Items</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

