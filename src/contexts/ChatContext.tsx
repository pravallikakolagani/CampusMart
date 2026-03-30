"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
    getConversations,
    getUnreadCount,
    ConversationWithUnread,
} from '@/lib/chat';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { usePresence } from '@/hooks/usePresence';

interface ChatContextType {
    conversations: ConversationWithUnread[];
    unreadCount: number;
    loading: boolean;
    refreshConversations: () => Promise<void>;
    refreshUnreadCount: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType>({} as ChatContextType);

export function ChatProvider({ children }: { children: React.ReactNode }) {
    const { user } = useAuth();
    usePresence(); // Track user's online status
    
    const [conversations, setConversations] = useState<ConversationWithUnread[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    // Fetch conversations
    const refreshConversations = async () => {
        if (!user) {
            setConversations([]);
            setLoading(false);
            return;
        }

        try {
            const convos = await getConversations(user.uid);
            setConversations(convos);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch unread count
    const refreshUnreadCount = async () => {
        if (!user) {
            setUnreadCount(0);
            return;
        }

        try {
            const count = await getUnreadCount(user.uid);
            setUnreadCount(count);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    // Subscribe to real-time conversation updates
    useEffect(() => {
        if (!user) {
            setConversations([]);
            setUnreadCount(0);
            setLoading(false);
            return;
        }

        setLoading(true);

        // Listen to conversations where user is buyer
        const conversationsRef = collection(db, 'conversations');
        const buyerQuery = query(conversationsRef, where('buyerId', '==', user.uid));
        const sellerQuery = query(conversationsRef, where('sellerId', '==', user.uid));

        const unsubscribeBuyer = onSnapshot(buyerQuery, () => {
            refreshConversations();
            refreshUnreadCount();
        });

        const unsubscribeSeller = onSnapshot(sellerQuery, () => {
            refreshConversations();
            refreshUnreadCount();
        });

        // Initial fetch
        refreshConversations();
        refreshUnreadCount();

        return () => {
            unsubscribeBuyer();
            unsubscribeSeller();
        };
    }, [user]);

    return (
        <ChatContext.Provider
            value={{
                conversations,
                unreadCount,
                loading,
                refreshConversations,
                refreshUnreadCount,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
}

export const useChat = () => useContext(ChatContext);
