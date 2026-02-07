/**
 * AUCTION LOGIC & PRICE ALGORITHMS
 * --------------------------------
 * This file contains the purely mathematical rules for the marketplace.
 * Based on 'functional_spec.md'
 */

// CONSTANTS
const SURGE_VIEW_THRESHOLD = 5;      // 5 views...
const SURGE_TIME_WINDOW_MIN = 60;    // ...in 60 minutes
const SURGE_INTEREST_THRESHOLD = 3;  // OR 3 "Chats"
const AUCTION_DURATION_MIN = 15;     // Auction lasts 15 mins

const DECAY_DAYS_THRESHOLD = 7;      // Unsold for 7 days
const DECAY_PERCENTAGE = 0.05;       // Drop price by 5%

/**
 * 1. SURGE CHECKER
 * Determines if an item should flip from "Normal" to "Auction" mode.
 */
export function checkSurgeTrigger(
    viewsLastHour: number,
    interestCount: number
): boolean {
    // Rule A: High Traffic
    if (viewsLastHour >= SURGE_VIEW_THRESHOLD) return true;

    // Rule B: High Intent
    if (interestCount >= SURGE_INTEREST_THRESHOLD) return true;

    return false;
}

/**
 * 2. CALCULATE NEXT BID
 * Returns the minimum next bid allowed based on current price.
 * (Rapido style: Small increments for small items)
 */
export function getMinimumBidIncrement(currentPrice: number): number {
    if (currentPrice < 500) return 10;   // ₹10 increment
    if (currentPrice < 2000) return 50;  // ₹50 increment
    return 100;                          // ₹100 increment
}

/**
 * 3. PRICE DECAY CALCULATOR
 * Calculates the new price for a stale item.
 */
export function calculateDecayedPrice(
    currentPrice: number,
    floorPrice: number,
    daysListed: number
): { newPrice: number; dropped: boolean } {
    // Only drop if it's been longer than the threshold
    if (daysListed < DECAY_DAYS_THRESHOLD) {
        return { newPrice: currentPrice, dropped: false };
    }

    // Calculate potential 5% drop
    const dropAmount = currentPrice * DECAY_PERCENTAGE;
    const potentialPrice = Math.floor(currentPrice - dropAmount);

    // Never go below floor price
    if (potentialPrice < floorPrice) {
        return { newPrice: floorPrice, dropped: floorPrice < currentPrice };
    }

    return { newPrice: potentialPrice, dropped: true };
}

/**
 * 4. TIME REMAINING FORMATTER
 * Helper to show "14:59" style countdown
 */
export function formatAuctionTimer(secondsRemaining: number): string {
    if (secondsRemaining <= 0) return "00:00";

    const m = Math.floor(secondsRemaining / 60);
    const s = secondsRemaining % 60;

    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
