"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, LogOut, Settings, ShoppingBag, Truck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getUserProfile, UserProfile } from "@/lib/user";
import { StarRating } from "@/components/marketplace/StarRating";
import { TrustBadge } from "@/components/marketplace/TrustBadge";

export default function ProfilePage() {
    const { user, signOut } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        if (user) {
            getUserProfile(user.uid).then(setProfile);
        }
    }, [user]);

    const getInitials = () => {
        if (!user?.email) return "??";
        return user.email.substring(0, 2).toUpperCase();
    };

    return (
        <div className="container max-w-2xl py-8 px-4 pb-24">
            <div className="flex items-center gap-4 mb-8">
                <Avatar className="h-20 w-20 border-2 border-white shadow-lg">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-violet-100 text-violet-700 text-2xl font-bold">
                        {getInitials()}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-2xl font-bold">{user?.email?.split('@')[0] || "Student"}</h1>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-200">
                            🎓 {user?.email?.split('@')[1] || "College"}
                        </Badge>
                        {profile && (
                            <>
                                <StarRating rating={profile.trustScore} size="sm" />
                                <TrustBadge trustScore={profile.trustScore} ratingCount={profile.ratingCount} />
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid gap-4">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">My Activity</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <Button variant="ghost" className="justify-start h-auto py-3 px-2">
                            <ShoppingBag className="w-5 h-5 mr-3 text-slate-500" />
                            <div className="text-left">
                                <div className="font-medium">My Orders</div>
                                <div className="text-xs text-muted-foreground">2 active, 12 completed</div>
                            </div>
                        </Button>
                        <Link href="/seller" className="w-full">
                            <Button variant="ghost" className="justify-start h-auto py-3 px-2 w-full">
                                <Truck className="w-5 h-5 mr-3 text-slate-500" />
                                <div className="text-left">
                                    <div className="font-medium">My Listings</div>
                                    <div className="text-xs text-muted-foreground">Manage your active and sold items</div>
                                </div>
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-2">
                        <Button variant="ghost" className="justify-start">
                            <CreditCard className="w-4 h-4 mr-2" /> Payments
                        </Button>
                        <Button variant="ghost" className="justify-start">
                            <Settings className="w-4 h-4 mr-2" /> Preferences
                        </Button>
                        <Button
                            variant="ghost"
                            className="justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => signOut()}
                        >
                            <LogOut className="w-4 h-4 mr-2" /> Sign Out
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
