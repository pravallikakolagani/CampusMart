"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';
import { getOrCreateConversation } from '@/lib/chat';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useState } from 'react';

interface ChatButtonProps {
    itemId: string;
    itemName: string;
    sellerId: string;
    sellerName: string;
    itemImage?: string;
    buyerName?: string; // Optional: if seller is initiating chat with a specific buyer
}

export function ChatButton({
    itemId,
    itemName,
    sellerId,
    sellerName,
    itemImage,
    buyerName,
}: ChatButtonProps) {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleChatClick = async () => {
        if (!user) {
            toast.error('Please log in to start a conversation');
            router.push('/login');
            return;
        }

        // Prevent user from chatting with themselves
        if (user.uid === sellerId) {
            toast.error("You can't chat with yourself!");
            return;
        }

        try {
            setLoading(true);

            // Get user display name (from email or custom profile)
            const currentUserName =
                buyerName || user.displayName || user.email?.split('@')[0] || 'Anonymous';

            const conversationId = await getOrCreateConversation(
                itemId,
                itemName,
                sellerId,
                sellerName,
                user.uid,
                currentUserName,
                itemImage
            );

            router.push(`/chat?id=${conversationId}`);
        } catch (error) {
            console.error('Error creating conversation:', error);
            toast.error('Failed to start conversation. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            onClick={handleChatClick}
            disabled={loading}
            variant="outline"
            size="icon"
            className="h-12 w-12 shrink-0 border-slate-300 hover:bg-violet-50 hover:border-violet-300"
        >
            <MessageCircle className="w-6 h-6 text-slate-700" />
        </Button>
    );
}
