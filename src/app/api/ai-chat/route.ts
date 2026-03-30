import { NextRequest, NextResponse } from 'next/server';
import { askAI, suggestMeetingSpots } from '@/lib/gemini-ai';

// Rate limiting map (in-memory, simple implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10; // 10 requests per minute
const RATE_WINDOW = 60 * 1000; // 1 minute in milliseconds

function checkRateLimit(userId: string): boolean {
    const now = Date.now();
    const userLimit = rateLimitMap.get(userId);

    if (!userLimit || now > userLimit.resetTime) {
        // Reset or create new limit
        rateLimitMap.set(userId, { count: 1, resetTime: now + RATE_WINDOW });
        return true;
    }

    if (userLimit.count >= RATE_LIMIT) {
        return false; // Rate limit exceeded
    }

    userLimit.count++;
    return true;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { userId, question, conversationContext, requestType } = body;

        // Validate required fields
        if (!userId || !question) {
            return NextResponse.json(
                { error: 'Missing required fields: userId and question' },
                { status: 400 }
            );
        }

        // Check rate limit
        if (!checkRateLimit(userId)) {
            return NextResponse.json(
                { error: 'Rate limit exceeded. Please wait a minute before asking again.' },
                { status: 429 }
            );
        }

        // API key configuration is handled by the AI library fallback
        /* 
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            return NextResponse.json(
                { error: 'AI assistant is not configured. Please add GEMINI_API_KEY to .env.local' },
                { status: 503 }
            );
        }
        */

        let aiResponse: string;

        // Handle different request types
        if (requestType === 'meeting-spots') {
            aiResponse = await suggestMeetingSpots();
        } else {
            // Default: general AI question
            if (!conversationContext) {
                return NextResponse.json(
                    { error: 'Conversation context is required for this request' },
                    { status: 400 }
                );
            }

            aiResponse = await askAI(conversationContext, question);
        }

        return NextResponse.json({
            success: true,
            response: aiResponse,
        });
    } catch (error) {
        console.error('AI Chat API Error:', error);

        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

        return NextResponse.json(
            { error: `AI assistant error: ${errorMessage}` },
            { status: 500 }
        );
    }
}
