import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, TrendingDown } from "lucide-react";

export default function Home() {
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
            {/* Mock Auction Card */}
            <Link href="/items/1" className="min-w-[280px] md:min-w-[320px] snap-center group">
              <Card className="border-red-100 shadow-md relative overflow-hidden hover:shadow-lg transition-shadow h-full">
                <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 animate-pulse">
                  ENDING SOON
                </div>
                <div className="h-40 bg-slate-200 overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400&h=300&fit=crop"
                    alt="Engineering Drafter"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg truncate">Engineering Drafter (Omega)</h3>
                  <div className="flex items-center gap-2 mt-2 text-red-600 font-mono font-bold text-xl">
                    <Clock className="w-5 h-5" />
                    14:59
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Current Bid: ₹320</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                    Place Bid
                  </Button>
                </CardFooter>
              </Card>
            </Link>

            <Link href="/items/2" className="min-w-[280px] md:min-w-[320px] snap-center group">
              <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow h-full">
                <div className="h-40 bg-slate-200 overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=300&fit=crop"
                    alt="Casio Calculator"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg truncate">Casio FX-991ES Plus</h3>
                  <div className="flex items-center gap-2 mt-2 text-orange-600 font-mono font-bold text-lg">
                    <Clock className="w-4 h-4" />
                    04:20
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Current Bid: ₹850</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                    Place Bid
                  </Button>
                </CardFooter>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Fresh Arrivals Grid */}
      <section className="container px-4 md:px-6 py-6">
        <h2 className="text-xl font-bold tracking-tight mb-4 text-slate-900">
          Fresh Arrivals 🚀
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Mock Regular Items */}
          {[1, 2, 3, 4].map((i) => (
            <Link href={`/items/${i}`} key={i} className="group">
              <Card className="border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden rounded-t-lg relative">
                  {i === 2 && (
                    <Badge className="absolute top-2 left-2 bg-green-500 hover:bg-green-600 text-white gap-1 z-10">
                      <TrendingDown className="w-3 h-3" /> -10%
                    </Badge>
                  )}

                  <img
                    src={`https://images.unsplash.com/photo-${i === 1 ? '1497633762265-9d179a990aa6' : i === 2 ? '1589829085413-56de8ae18c73' : i === 3 ? '1589829163126-e8c8e16972e1' : '1585521191326-c9b95d2c7d3c'}?w=400&h=300&fit=crop`}
                    alt={`Product ${i}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium text-sm truncate text-slate-900">Semester 1 Physics Notes</h3>
                  <p className="font-bold text-slate-700 mt-1">₹150</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Hoztel H5 • 2m ago</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Button variant="outline" className="text-violet-600 border-violet-200 hover:bg-violet-50">
            Load More Items
          </Button>
        </div>
      </section>
    </div>
  );
}
