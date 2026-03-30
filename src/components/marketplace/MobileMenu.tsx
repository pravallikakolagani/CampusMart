"use client";

import Link from 'next/link';
import { Home, Heart, PlusCircle, MessageSquare, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useChat } from '@/contexts/ChatContext';

export function MobileMenu() {
    const { unreadCount } = useChat();

    return (
        <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-white border-t border-slate-200 shadow-[0_-1px_3px_rgba(0,0,0,0.05)] md:hidden">
            <div className="grid h-full grid-cols-5 mx-auto max-w-lg">
                <Link
                    href="/"
                    className="inline-flex flex-col items-center justify-center px-5 hover:bg-slate-50 group"
                >
                    <Home className="w-5 h-5 mb-1 text-slate-500 group-hover:text-violet-600" />
                    <span className="text-[10px] font-medium text-slate-500 group-hover:text-violet-600">
                        Home
                    </span>
                </Link>
                <Link
                    href="/saved"
                    className="inline-flex flex-col items-center justify-center px-5 hover:bg-slate-50 group"
                >
                    <Heart className="w-5 h-5 mb-1 text-slate-500 group-hover:text-violet-600" />
                    <span className="text-[10px] font-medium text-slate-500 group-hover:text-violet-600">
                        Saved
                    </span>
                </Link>
                <div className="relative flex items-center justify-center">
                    <Link href="/sell" className="absolute -top-5">
                        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 shadow-lg shadow-violet-200">
                            <PlusCircle className="w-7 h-7 text-white" />
                        </div>
                    </Link>
                </div>
                <Link
                    href="/chat"
                    className="inline-flex flex-col items-center justify-center px-5 hover:bg-slate-50 group relative"
                >
                    <MessageSquare className="w-5 h-5 mb-1 text-slate-500 group-hover:text-violet-600" />
                    <span className="text-[10px] font-medium text-slate-500 group-hover:text-violet-600">
                        Chat
                    </span>
                    {unreadCount > 0 && (
                        <span className="absolute top-2 right-1/2 translate-x-3 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white" />
                    )}
                </Link>
                <Link
                    href="/profile"
                    className="inline-flex flex-col items-center justify-center px-5 hover:bg-slate-50 group"
                >
                    <User className="w-5 h-5 mb-1 text-slate-500 group-hover:text-violet-600" />
                    <span className="text-[10px] font-medium text-slate-500 group-hover:text-violet-600">
                        Me
                    </span>
                </Link>
            </div>
        </div>
    );
}
