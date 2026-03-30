"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { useChat } from '@/contexts/ChatContext';
import { ChatList } from '@/components/chat/ChatList';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { Card } from '@/components/ui/card';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

export default function ChatPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { conversations } = useChat();
    const conversationId = searchParams.get('id');
    const [isMobile, setIsMobile] = useState(false);

    // Check if mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const selectedConversation = conversations.find((c) => c.id === conversationId);

    // Mobile: show conversation list or chat window
    if (isMobile) {
        if (conversationId && selectedConversation) {
            return (
                <div className="h-screen flex flex-col">
                    <ChatWindow
                        conversationId={conversationId}
                        otherParticipantName={selectedConversation.otherParticipantName}
                        itemName={selectedConversation.itemName}
                        itemId={selectedConversation.itemId}
                        onBack={() => router.push('/chat')}
                    />
                </div>
            );
        }

        return (
            <div className="container px-4 py-6">
                <h1 className="text-2xl font-bold mb-6 text-slate-900">Messages</h1>
                <ChatList />
            </div>
        );
    }

    // Desktop: two-panel layout
    return (
        <div className="container px-4 py-6">
            <h1 className="text-2xl font-bold mb-6 text-slate-900 flex items-center gap-3">
                <MessageCircle className="w-7 h-7 text-violet-600" />
                Messages
            </h1>

            <div className="grid grid-cols-3 gap-6 h-[calc(100vh-180px)]">
                {/* Left Panel - Conversation List */}
                <Card className="col-span-1 overflow-hidden flex flex-col border-slate-200 shadow-sm">
                    <div className="p-4 border-b border-slate-200 bg-slate-50">
                        <h2 className="font-semibold text-slate-700">Conversations</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        <ChatList />
                    </div>
                </Card>

                {/* Right Panel - Chat Window */}
                <Card className="col-span-2 overflow-hidden flex flex-col border-slate-200 shadow-sm">
                    {conversationId && selectedConversation ? (
                        <ChatWindow
                            conversationId={conversationId}
                            otherParticipantName={selectedConversation.otherParticipantName}
                            itemName={selectedConversation.itemName}
                            itemId={selectedConversation.itemId}
                        />
                    ) : (
                        <div className="flex-1 flex items-center justify-center bg-slate-50">
                            <div className="text-center">
                                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-violet-100 mb-4">
                                    <MessageCircle className="w-10 h-10 text-violet-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                                    Select a conversation
                                </h3>
                                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                    Choose a conversation from the list to start chatting
                                </p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
