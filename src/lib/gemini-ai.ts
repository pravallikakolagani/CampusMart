import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from './logger';

// Initialize Gemini AI
const API_KEY = process.env.GEMINI_API_KEY;
const isMockMode = !API_KEY || API_KEY === 'your_api_key_here';
const genAI = !isMockMode ? new GoogleGenerativeAI(API_KEY) : null;

/**
 * Generate AI response for marketplace conversations
 */
export async function askAI(
    conversationContext: {
        itemName: string;
        itemPrice?: string;
        sellerName: string;
        buyerName: string;
        recentMessages: Array<{ sender: string; text: string }>;
    },
    userQuestion: string
): Promise<string> {
    try {
        if (isMockMode) {
            console.log('AI Mock Mode: Generating mock response');
            return `Hello ${conversationContext.buyerName}! As your CampusMart AI assistant, I recommend checking the condition of "${conversationContext.itemName}" in person. For ₹${conversationContext.itemPrice || 'the listed price'}, it seems like a fair deal for a student budget. Would you like to suggest a safe meeting spot like the Library?`;
        }

        const model = genAI!.getGenerativeModel({ model: 'gemini-pro' });

        // Build context-aware system prompt
        const prompt = `You are CampusMart AI Assistant, helping college students buy and sell items on campus.

Context:
- Item: ${conversationContext.itemName}
${conversationContext.itemPrice ? `- Listed Price: ₹${conversationContext.itemPrice}` : ''}
- Seller: ${conversationContext.sellerName}
- Buyer: ${conversationContext.buyerName}

Recent Chat History:
${conversationContext.recentMessages.map(m => `${m.sender}: ${m.text}`).join('\n')}

Your role as AI Assistant:
- Answer questions about the item honestly and helpfully
- Suggest fair market prices based on typical college marketplace rates
- Help coordinate safe meetups on campus (suggest public, well-lit spots)
- Mediate disputes politely and stay neutral
- Provide marketplace tips for safe transactions
- Be concise (2-3 sentences max unless asked for details)
- Use emojis sparingly to be friendly but professional
- Always prioritize student safety

User Question: ${userQuestion}

Provide a helpful, concise response:`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return text.trim();
    } catch (error) {
        logger.error('Gemini AI Error:', error);
        throw new Error('AI assistant is temporarily unavailable. Please try again.');
    }
}

/**
 * Generate price suggestion based on item details
 */
export async function generatePriceSuggestion(itemDetails: {
    name: string;
    category: string;
    condition: string;
    originalPrice?: string;
}): Promise<string> {
    try {
        if (isMockMode) {
            return `Recommended Price: ₹${itemDetails.originalPrice ? Math.floor(parseInt(itemDetails.originalPrice) * 0.6) : '500'} - ₹${itemDetails.originalPrice ? Math.floor(parseInt(itemDetails.originalPrice) * 0.8) : '800'}\nJustification: Based on the "${itemDetails.condition}" condition and typical college resale rates for ${itemDetails.category}.`;
        }

        const model = genAI!.getGenerativeModel({ model: 'gemini-pro' });

        const prompt = `As a college marketplace pricing expert, suggest a fair resale price for:

Item: ${itemDetails.name}
Category: ${itemDetails.category}
Condition: ${itemDetails.condition}
${itemDetails.originalPrice ? `Original Price: ₹${itemDetails.originalPrice}` : ''}

Provide:
1. Recommended price range in rupees
2. Brief justification (1 sentence)

Keep it concise and student-budget friendly.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        logger.error('Price suggestion error:', error);
        throw new Error('Unable to generate price suggestion');
    }
}

/**
 * Suggest safe campus meeting locations
 */
export async function suggestMeetingSpots(): Promise<string> {
    const prompt = `Suggest 3-4 safe meeting spots on a typical college campus for buying/selling items. 
Include reasons why each spot is safe (well-lit, public, CCTV, busy areas).
Keep it brief and actionable.`;

    try {
        if (isMockMode) {
             return '📍 Safe meeting spots:\n- Main library entrance (well-lit, CCTV)\n- Student center cafe (public, busy)\n- Academic building lobby\n\nTip: Always meet during daytime! 🌞 (Using Mock AI Mode)';
        }
        const model = genAI!.getGenerativeModel({ model: 'gemini-pro' });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        logger.error('Meeting spot suggestion error:', error);
        return '📍 Safe meeting spots: (Mock Response)'; // simplified for the diff matching\n- Main library entrance (well-lit, CCTV)\n- Student center cafe (public, busy)\n- Academic building lobby\n\nTip: Always meet during daytime! 🌞';
    }
}
