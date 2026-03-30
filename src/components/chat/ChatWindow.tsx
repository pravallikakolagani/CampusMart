"use client";

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { subscribeToMessages, subscribeToConversation, sendMessage, markAsRead, updateTypingStatus, uploadMessageImage, uploadMessageAudio, toggleMessageReaction, Message, Conversation } from '@/lib/chat';
import { useChat } from '@/contexts/ChatContext';
import { useUserStatus } from '@/hooks/useUserStatus';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { AskAIButton } from './AskAIButton';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Package, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { serverTimestamp } from 'firebase/firestore';

interface ChatWindowProps {
    conversationId: string;
    otherParticipantName: string;
    itemName: string;
    itemId: string;
    onBack?: () => void;
}

export function ChatWindow({
    conversationId,
    otherParticipantName,
    itemName,
    itemId,
    onBack,
}: ChatWindowProps) {
    const { user } = useAuth();
    const router = useRouter();
    const { conversations } = useChat();
    
    // Find the current conversation to get the other participant's ID
    const currentConversation = conversations.find(c => c.id === conversationId);
    const otherParticipantId = currentConversation?.otherParticipantId || 
        (currentConversation?.buyerId === user?.uid ? currentConversation?.sellerId : currentConversation?.buyerId);
    
    const { isOnline, lastSeenText } = useUserStatus(otherParticipantId);
    
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const initials = otherParticipantName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Subscribe to messages
    useEffect(() => {
        if (!conversationId) return;

        setLoading(true);
        const unsubscribeMsg = subscribeToMessages(conversationId, (newMessages) => {
            setMessages(newMessages);
            setLoading(false);
            setTimeout(scrollToBottom, 100);
        });

        // Subscribe to conversation for typing indicators
        const unsubscribeConv = subscribeToConversation(conversationId, (conv: Conversation | null) => {
            if (conv && user) {
                const isBuyer = conv.buyerId === user.uid;
                setOtherUserTyping(isBuyer ? !!conv.sellerIsTyping : !!conv.buyerIsTyping);
            }
        });

        return () => {
            unsubscribeMsg();
            unsubscribeConv();
        };
    }, [conversationId, user]);

    // Mark as read when conversation opens
    useEffect(() => {
        if (conversationId && user) {
            markAsRead(conversationId, user.uid).catch(console.error);
        }
    }, [conversationId, user]);

    // Scroll to bottom on new messages
    useEffect(() => {
        scrollToBottom();
    }, [messages.length]);

    const handleSend = async (text: string, file?: File, audioBlob?: Blob) => {
        if (!user) return;
        
        let imageUrl = undefined;
        let audioUrl = undefined;
        
        if (file) {
            imageUrl = await uploadMessageImage(conversationId, file);
        }
        
        if (audioBlob) {
            audioUrl = await uploadMessageAudio(audioBlob);
        }
        
        await sendMessage(conversationId, user.uid, text, imageUrl, audioUrl);
        updateTypingStatus(conversationId, user.uid, false);
    };

    const handleTyping = (isTyping: boolean) => {
        if (!user || !conversationId) return;
        updateTypingStatus(conversationId, user.uid, isTyping);
    };

    // Handle AI response
    const handleAIResponse = async (aiResponse: string) => {
        try {
            // Add AI message to Firestore
            const messagesRef = collection(db, 'messages');
            await addDoc(messagesRef, {
                conversationId,
                senderId: 'ai-assistant',
                senderName: 'AI Assistant',
                text: aiResponse,
                createdAt: serverTimestamp(),
                read: true,
                isAI: true,
            });
        } catch (error) {
            console.error('Error saving AI message:', error);
        }
    };

    // Build conversation context for AI
    const conversationContext = {
        itemName,
        sellerName: messages.find(m => m.senderId !== user?.uid)?.senderName || otherParticipantName,
        buyerName: user?.displayName || user?.email?.split('@')[0] || 'User',
        recentMessages: messages.slice(-5).map(m => ({
            sender: m.senderId === user?.uid ? 'You' : (m.isAI ? 'AI' : otherParticipantName),
            text: m.text
        })),
    };

    if (loading) {
        return (
            <div className="flex flex-col h-full">
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-slate-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 shadow-sm">
                {onBack && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onBack}
                        className="md:hidden -ml-2"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                )}

                <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                    <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white font-bold">
                        {initials}
                    </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-slate-900 truncate flex items-center gap-2">
                        {otherParticipantName}
                        {isOnline && (
                            <span className="flex h-2 w-2 rounded-full bg-green-500 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            </span>
                        )}
                    </h2>
                    <div className="flex items-center gap-2">
                        <Link
                            href={`/items/${itemId}`}
                            className="text-xs text-violet-600 hover:underline flex items-center gap-1 truncate max-w-[150px] md:max-w-[200px]"
                        >
                            <Package className="w-3 h-3 shrink-0" />
                            <span className="truncate">{itemName}</span>
                        </Link>
                        
                        {(isOnline || lastSeenText) && (
                            <div className="flex items-center gap-2 border-l border-slate-200 pl-2">
                                {isOnline ? (
                                    <span className="text-[11px] font-medium text-green-600">Online</span>
                                ) : (
                                    <span className="text-[11px] text-slate-400">Last seen {lastSeenText}</span>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Ask AI Button */}
                {user && (
                    <AskAIButton
                        conversationContext={conversationContext}
                        onAIResponse={handleAIResponse}
                        userId={user.uid}
                    />
                )}
            </div>

            {/* Messages */}
            <div
                ref={containerRef}
                className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e2e8f0' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            >
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-100 mb-3">
                                <Package className="w-8 h-8 text-violet-600" />
                            </div>
                            <p className="text-sm text-slate-500">
                                No messages yet. Start the conversation!
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((message) => (
                            <MessageBubble
                                key={message.id}
                                message={message}
                                isCurrentUser={user?.uid === message.senderId}
                                isRead={message.read}
                                currentUserId={user?.uid}
                                onReact={(emoji) => {
                                    if (user) {
                                        toggleMessageReaction(conversationId, message.id, emoji, user.uid);
                                    }
                                }}
                            />
                        ))}
                        <div ref={messagesEndRef} />
                    </>
                )}
                
                {/* Typing Indicator */}
                {otherUserTyping && (
                    <div className="flex items-center gap-2 text-slate-500 text-xs py-2 px-4 italic animate-pulse">
                        <div className="flex gap-1">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        {otherParticipantName.split(' ')[0]} is typing...
                    </div>
                )}
            </div>

            {/* Input */}
            <MessageInput onSend={handleSend} onTyping={handleTyping} />
        </div>
    );
}
