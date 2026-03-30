"use client";

import { formatDistanceToNow } from 'date-fns';
import { useChat } from '@/contexts/ChatContext';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ChatList() {
    const { conversations, loading } = useChat();
    const router = useRouter();

    if (loading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                    <Card key={i} className="p-4 animate-pulse">
                        <div className="flex gap-3">
                            <div className="w-12 h-12 bg-slate-200 rounded-full" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-slate-200 rounded w-1/2" />
                                <div className="h-3 bg-slate-200 rounded w-3/4" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className="text-center py-12 px-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-100 mb-4">
                    <MessageCircle className="w-8 h-8 text-violet-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    No messages yet
                </h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Start chatting with sellers to ask questions about items or coordinate meetups!
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {conversations.map((conversation) => {
                const initials = conversation.otherParticipantName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                const hasUnread = conversation.unreadCount > 0;

                return (
                    <Card
                        key={conversation.id}
                        className={`p-4 cursor-pointer hover:shadow-md transition-all ${hasUnread ? 'border-violet-200 bg-violet-50/50' : 'hover:bg-slate-50'
                            }`}
                        onClick={() => router.push(`/chat?id=${conversation.id}`)}
                    >
                        <div className="flex gap-3">
                            <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                                <AvatarImage src="" />
                                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white font-bold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                    <h3
                                        className={`font-semibold text-sm truncate ${hasUnread ? 'text-slate-900' : 'text-slate-700'
                                            }`}
                                    >
                                        {conversation.otherParticipantName}
                                    </h3>
                                    {hasUnread && (
                                        <Badge className="bg-violet-600 hover:bg-violet-700 text-white text-xs px-2 shrink-0">
                                            {conversation.unreadCount}
                                        </Badge>
                                    )}
                                </div>

                                <p className="text-xs text-violet-600 font-medium mb-1 truncate">
                                    {conversation.itemName}
                                </p>

                                <div className="flex items-center justify-between gap-2">
                                    <p
                                        className={`text-xs truncate flex-1 ${hasUnread ? 'text-slate-700 font-medium' : 'text-slate-500'
                                            }`}
                                    >
                                        {conversation.lastMessage || 'Start a conversation...'}
                                    </p>
                                    {conversation.lastMessageAt && (
                                        <span className="text-[10px] text-slate-400 shrink-0">
                                            {formatDistanceToNow(conversation.lastMessageAt.toDate(), {
                                                addSuffix: true,
                                            }).replace('about ', '')}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Card>
                );
            })}
        </div>
    );
}
