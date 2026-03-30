"use client";

import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/marketplace/StarRating";
import { TrustBadge } from "@/components/marketplace/TrustBadge";
import { getUserProfile, getUserRatings, UserProfile, Rating, addRating } from "@/lib/user";
import { useAuth } from "@/contexts/AuthContext";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, MessageSquare, ShieldCheck } from "lucide-react";

export default function PublicProfilePage() {
    const params = useParams();
    const userId = params.id as string;
    const { user: currentUser } = useAuth();
    
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [ratings, setRatings] = useState<Rating[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Rating form state
    const [ratingValue, setRatingValue] = useState(5);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        if (userId) {
            Promise.all([
                getUserProfile(userId),
                getUserRatings(userId)
            ]).then(([prof, rats]) => {
                setProfile(prof);
                setRatings(rats);
                setLoading(false);
            });
        }
    }, [userId]);

    const handleRateUser = async () => {
        if (!currentUser) {
            toast.error("You must be logged in to rate users");
            return;
        }

        if (currentUser.uid === userId) {
            toast.error("You cannot rate yourself");
            return;
        }

        setSubmitting(true);
        const success = await addRating(
            userId, 
            currentUser.uid, 
            currentUser.email?.split('@')[0] || "Anonymous", 
            ratingValue, 
            comment
        );

        if (success) {
            toast.success("Rating added successfully!");
            setIsDialogOpen(false);
            setComment("");
            // Refresh data
            const [newProf, newRats] = await Promise.all([
                getUserProfile(userId),
                getUserRatings(userId)
            ]);
            setProfile(newProf);
            setRatings(newRats);
        } else {
            toast.error("Failed to add rating");
        }
        setSubmitting(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="container py-20 text-center">
                <h1 className="text-2xl font-bold">User not found</h1>
                <p className="text-muted-foreground mt-2">The profile you're looking for doesn't exist.</p>
            </div>
        );
    }

    return (
        <div className="container max-w-4xl py-8 px-4 pb-24">
            <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
                <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24 border-4 border-white shadow-xl ring-2 ring-violet-50">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-violet-100 text-violet-700 text-3xl font-bold">
                            {profile.displayName.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold text-slate-900">{profile.displayName}</h1>
                            <TrustBadge trustScore={profile.trustScore} ratingCount={profile.ratingCount} />
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                            <Badge variant="outline" className="bg-slate-50 border-slate-200">
                                🎓 {profile.college}
                            </Badge>
                            <span className="text-sm text-slate-500 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                                Verified Student
                            </span>
                        </div>
                        <div className="mt-4">
                            <StarRating rating={profile.trustScore} size="md" />
                            <p className="text-xs text-muted-foreground mt-1">Based on {profile.ratingCount} ratings</p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto md:ml-auto">
                    {currentUser?.uid !== userId && (
                        <>
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button className="flex-1 md:flex-none bg-violet-600 hover:bg-violet-700 text-white">
                                        Rate Seller
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Rate {profile.displayName}</DialogTitle>
                                    </DialogHeader>
                                    <div className="py-6 space-y-4 text-center">
                                        <p className="text-sm text-muted-foreground">How was your interaction with this seller?</p>
                                        <div className="flex justify-center">
                                            <StarRating 
                                                rating={ratingValue} 
                                                readonly={false} 
                                                size="lg" 
                                                onChange={setRatingValue} 
                                            />
                                        </div>
                                        <div className="text-left space-y-2">
                                            <p className="text-sm font-medium">Add a comment (optional)</p>
                                            <Textarea 
                                                placeholder="Share your experience..." 
                                                value={comment}
                                                onChange={(e) => setComment(e.target.value)}
                                                className="resize-none h-24"
                                            />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={submitting}>Cancel</Button>
                                        <Button 
                                            onClick={handleRateUser} 
                                            disabled={submitting}
                                            className="bg-violet-600 hover:bg-violet-700 text-white"
                                        >
                                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Rating"}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                            <Button variant="outline" className="flex-1 md:flex-none border-violet-200 text-violet-600 hover:bg-violet-50 gap-2">
                                <MessageSquare className="w-4 h-4" /> Message
                            </Button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid gap-8">
                <Card className="border-slate-100 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg">Recent Reviews</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {ratings.length > 0 ? (
                            ratings.map((rating) => (
                                <div key={rating.id} className="pb-6 border-b border-slate-50 last:border-0 last:pb-0">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                                                {rating.fromUserName.substring(0, 1).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-medium">{rating.fromUserName}</span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {rating.createdAt.toDate().toLocaleDateString()}
                                        </span>
                                    </div>
                                    <StarRating rating={rating.rating} size="sm" className="mb-2" />
                                    <p className="text-sm text-slate-700 leading-relaxed italic">
                                        "{rating.comment || "Great experience!"}"
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="py-12 text-center bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                                <StarRating rating={0} size="md" className="justify-center opacity-20 mb-3" />
                                <p className="text-slate-500 font-medium">No reviews yet</p>
                                <p className="text-slate-400 text-xs mt-1">Be the first to rate this seller!</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
