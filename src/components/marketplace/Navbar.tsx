import Link from 'next/link';
import { Search, SlidersHorizontal, Bell, User, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Navbar() {
    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="container flex h-16 items-center justify-between px-4 md:px-6">
                {/* Left: Brand */}
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                            CampusMart
                        </span>
                    </Link>
                    <div className="hidden md:flex items-center text-xs font-medium text-muted-foreground bg-slate-100 px-2 py-0.5 rounded-full">
                        📍 IIT Delhi
                    </div>
                </div>

                {/* Center: Search (Hidden on small mobile) */}
                <div className="hidden md:flex flex-1 items-center justify-center max-w-md mx-4 gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search for books, drafters..."
                            className="w-full bg-slate-50 pl-8 focus-visible:ring-violet-500"
                        />
                    </div>
                    <Button variant="outline" size="icon" className="shrink-0">
                        <SlidersHorizontal className="h-4 w-4" />
                    </Button>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 md:gap-4">
                    <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-violet-600">
                        <Bell className="h-5 w-5" />
                        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                    </Button>

                    {/* Desktop Sell Button */}
                    <Link href="/sell">
                        <Button className="hidden md:flex bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-700 hover:to-pink-600 text-white gap-2 shadow-sm">
                            <PlusCircle className="h-4 w-4" />
                            Sell Item
                        </Button>
                    </Link>

                    {/* Profile */}
                    <Link href="/profile">
                        <Button variant="ghost" size="icon" className="rounded-full">
                            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border border-slate-300">
                                <User className="h-5 w-5 text-slate-500" />
                            </div>
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Mobile Search Bar (Visible only on small screens below header) */}
            <div className="md:hidden border-t px-4 py-2 bg-slate-50">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search..."
                        className="w-full bg-white h-9 pl-8 text-sm"
                    />
                </div>
            </div>
        </nav>
    );
}
