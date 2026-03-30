/**
 * Basic content moderation utility
 * Allows all normal text, emojis, and symbols but filters inappropriate content
 */

// Common inappropriate words/phrases to filter (basic list)
const INAPPROPRIATE_WORDS = [
    // Add actual inappropriate words here
    // This is a basic example - in production, use a comprehensive list or API
    'badword1',
    'badword2',
    // ... add more as needed
];

/**
 * Check if message contains inappropriate content
 * Returns true if content is appropriate, false otherwise
 */
export function isContentAppropriate(text: string): boolean {
    if (!text || text.trim().length === 0) {
        return false;
    }

    const lowerText = text.toLowerCase();

    // Check for inappropriate words
    for (const word of INAPPROPRIATE_WORDS) {
        if (lowerText.includes(word.toLowerCase())) {
            return false;
        }
    }

    // Check for excessive special characters (possible spam)
    const specialCharCount = (text.match(/[!@#$%^&*()]/g) || []).length;
    if (specialCharCount > text.length * 0.5) {
        // More than 50% special characters might be spam
        return false;
    }

    // Check for suspicious patterns
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const urls = text.match(urlPattern);
    if (urls && urls.length > 2) {
        // Multiple URLs might be spam
        return false;
    }

    return true;
}

/**
 * Sanitize message text
 * Allows emojis, currency symbols (₹, $, €), percentages, and normal punctuation
 * Strips potentially harmful HTML/script tags
 */
export function sanitizeMessage(text: string): string {
    // Remove HTML tags and script content for security
    let sanitized = text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<[^>]*>/g, '');

    // Trim whitespace
    sanitized = sanitized.trim();

    // Limit length
    const MAX_LENGTH = 500;
    if (sanitized.length > MAX_LENGTH) {
        sanitized = sanitized.substring(0, MAX_LENGTH);
    }

    return sanitized;
}

/**
 * Validate message before sending
 * Returns { valid: boolean, message: string }
 */
export function validateMessage(text: string): { valid: boolean; message: string } {
    const sanitized = sanitizeMessage(text);

    if (!sanitized || sanitized.length === 0) {
        return { valid: false, message: 'Message cannot be empty' };
    }

    if (sanitized.length < 1) {
        return { valid: false, message: 'Message is too short' };
    }

    if (!isContentAppropriate(sanitized)) {
        return { valid: false, message: 'Message contains inappropriate content' };
    }

    return { valid: true, message: sanitized };
}
