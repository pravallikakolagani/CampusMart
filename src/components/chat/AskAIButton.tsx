"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AskAIButtonProps {
    conversationContext: {
        itemName: string;
        itemPrice?: string;
        sellerName: string;
        buyerName: string;
        recentMessages: Array<{ sender: string; text: string }>;
    };
    onAIResponse: (response: string) => void;
    userId: string;
}

export function AskAIButton({ conversationContext, onAIResponse, userId }: AskAIButtonProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [question, setQuestion] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const quickPrompts = [
        { text: "Is this a fair price?", icon: "💰" },
        { text: "Suggest a safe meeting place", icon: "📍" },
        { text: "What should I ask about this item?", icon: "❓" },
        { text: "Is this a good deal?", icon: "✨" },
    ];

    const handleQuickPrompt = (prompt: string) => {
        setQuestion(prompt);
    };

    const handleAskAI = async () => {
        if (!question.trim()) {
            toast.error('Please enter a question');
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/ai-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    question,
                    conversationContext,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get AI response');
            }

            // Call the callback with AI response
            onAIResponse(data.response);

            // Close dialog and reset
            setIsOpen(false);
            setQuestion('');
            toast.success('AI response added to chat!');
        } catch (error) {
            console.error('AI request failed:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to get AI response');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 text-violet-600 border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                >
                    <Sparkles className="h-4 w-4" />
                    <span className="hidden sm:inline">Ask AI</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-violet-600" />
                        Ask AI Assistant
                    </DialogTitle>
                    <DialogDescription>
                        Get helpful advice about this item, pricing, or meeting coordination!
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    {/* Quick Prompts */}
                    <div className="grid grid-cols-2 gap-2">
                        {quickPrompts.map((prompt, idx) => (
                            <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                className="justify-start text-left h-auto py-2 px-3"
                                onClick={() => handleQuickPrompt(prompt.text)}
                                disabled={isLoading}
                            >
                                <span className="mr-2">{prompt.icon}</span>
                                <span className="text-xs">{prompt.text}</span>
                            </Button>
                        ))}
                    </div>

                    {/* Custom Question */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Or ask your own question:</label>
                        <Textarea
                            placeholder="E.g., 'Is ₹300 a fair price for this drafter?'"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            rows={3}
                            className="resize-none"
                            disabled={isLoading}
                        />
                    </div>

                    {/* Ask Button */}
                    <Button
                        onClick={handleAskAI}
                        disabled={isLoading || !question.trim()}
                        className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Thinking...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Get AI Response
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
