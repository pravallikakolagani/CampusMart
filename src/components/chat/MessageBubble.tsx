"use client";

import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Message } from '@/lib/chat';
import { Check, CheckCheck, Sparkles, SmilePlus } from 'lucide-react';
import { useState } from 'react';

interface MessageBubbleProps {
    message: Message;
    isCurrentUser: boolean;
    isRead?: boolean;
    onReact?: (emoji: string) => void;
    currentUserId?: string;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export function MessageBubble({ message, isCurrentUser, isRead, onReact, currentUserId }: MessageBubbleProps) {
    const [showPicker, setShowPicker] = useState(false);
    
    // AI messages have special styling
    const isAI = message.isAI || message.senderId === 'ai-assistant';

    return (
        <div
            className={cn(
                'flex mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300',
                isAI ? 'justify-center' : (isCurrentUser ? 'justify-end' : 'justify-start')
            )}
            onMouseLeave={() => setShowPicker(false)}
        >
            <div className="flex flex-col max-w-[85%] md:max-w-[70%] relative group/bubble">
                {/* AI Badge */}
                {isAI && (
                    <div className="flex items-center gap-1 mb-1 px-2">
                        <Sparkles className="h-3 w-3 text-violet-600" />
                        <span className="text-xs font-medium text-violet-600">✨ AI Assistant</span>
                    </div>
                )}

                <div
                    className={cn(
                        'rounded-2xl px-4 py-2.5 shadow-sm',
                        isAI
                            ? 'bg-gradient-to-br from-blue-500 to-violet-600 text-white'
                            : isCurrentUser
                                ? 'bg-gradient-to-br from-violet-600 to-purple-600 text-white rounded-br-sm'
                                : 'bg-white border border-slate-200 text-slate-900 rounded-bl-sm'
                    )}
                >
                    {message.imageUrl && (
                        <div className="mb-2 relative rounded-xl overflow-hidden cursor-zoom-in" onClick={() => window.open(message.imageUrl, '_blank')}>
                            <img 
                                src={message.imageUrl} 
                                alt="Shared photo" 
                                className="w-full max-w-[250px] md:max-w-[300px] h-auto object-cover rounded-xl border border-white/20"
                                loading="lazy"
                            />
                        </div>
                    )}
                    
                    {message.audioUrl && (
                        <div className="mb-2">
                            <audio 
                                controls 
                                src={message.audioUrl} 
                                className="max-w-[200px] md:max-w-[250px] h-10"
                            >
                                Your browser does not support the audio element.
                            </audio>
                        </div>
                    )}
                    
                    {message.text && (
                        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                            {message.text}
                        </p>
                    )}

                    <div
                        className={cn(
                            'flex items-center gap-1 mt-1.5 text-[10px]',
                            isAI || isCurrentUser ? 'text-violet-100 justify-end' : 'text-slate-400'
                        )}
                    >
                        <span>
                            {message.createdAt
                                ? formatDistanceToNow(message.createdAt.toDate(), {
                                    addSuffix: true,
                                }).replace('about ', '')
                                : 'Just now'}
                        </span>

                        {isCurrentUser && !isAI && (
                            <span className="ml-1">
                                {isRead ? (
                                    <CheckCheck className="w-3 h-3" />
                                ) : (
                                    <Check className="w-3 h-3" />
                                )}
                            </span>
                        )}
                    </div>
                </div>

                {/* Reaction Picker Trigger */}
                {!isAI && onReact && (
                    <div className={cn(
                        "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover/bubble:opacity-100 transition-opacity",
                        isCurrentUser ? "right-full mr-2" : "left-full ml-2"
                    )}>
                        <div className="relative">
                            <button 
                                onClick={() => setShowPicker(!showPicker)}
                                className="p-1.5 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-violet-600 shadow-sm transition-colors"
                            >
                                <SmilePlus className="w-4 h-4" />
                            </button>
                            
                            {showPicker && (
                                <div className={cn(
                                    "absolute top-1/2 -translate-y-1/2 p-1.5 bg-white border border-slate-200 rounded-full shadow-lg flex gap-1 z-20",
                                    isCurrentUser ? "right-full mr-2" : "left-full ml-2"
                                )}>
                                    {EMOJIS.map(emoji => (
                                        <button
                                            key={emoji}
                                            onClick={() => { onReact(emoji); setShowPicker(false); }}
                                            className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-full text-lg transition-transform hover:scale-125 focus:outline-none"
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Reactions Display */}
                {message.reactions && Object.keys(message.reactions).length > 0 && (
                    <div className={cn(
                        "flex flex-wrap gap-1 mt-1.5 z-10",
                        isCurrentUser ? "justify-end mr-2" : "justify-start ml-2"
                    )}>
                        {Object.entries(message.reactions).map(([emoji, users]) => {
                            if (users.length === 0) return null;
                            const hasReacted = currentUserId ? users.includes(currentUserId) : false;
                            
                            return (
                                <button
                                    key={emoji}
                                    onClick={() => onReact?.(emoji)}
                                    className={cn(
                                        "text-xs px-2 py-0.5 rounded-full border shadow-sm flex items-center gap-1 transition-colors select-none",
                                        hasReacted 
                                            ? "bg-violet-100 border-violet-300 text-violet-800"
                                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                    )}
                                >
                                    <span>{emoji}</span>
                                    {users.length > 1 && (
                                        <span className="font-medium text-[10px]">{users.length}</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
