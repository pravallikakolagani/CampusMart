"use client";

import { toast } from "sonner";

/**
 * NOTIFICATION SYSTEM
 * -------------------
 * Centralized logic for triggering toasts across the app.
 */

export const notifySurge = (itemName: string) => {
    toast.error(`🔥 High Demand: ${itemName}`, {
        description: "5 people are looking! Auction started.",
        duration: 5000,
        action: {
            label: "Bid Now",
            onClick: () => console.log("Navigate to auction"),
        },
    });
};

export const notifyOutbid = (itemName: string, newPrice: number) => {
    toast.warning(`⚠️ You've been outbid!`, {
        description: `New price for ${itemName} is ₹${newPrice}`,
        action: {
            label: "Bid Higher",
            onClick: () => console.log("Place bid"),
        },
    });
};

export const notifyPriceDrop = (itemName: string, oldPrice: number, newPrice: number) => {
    toast.success(`📉 Price Drop Alert!`, {
        description: `${itemName} dropped from ₹${oldPrice} to ₹${newPrice}`,
        duration: 4000,
    });
};

export const notifySale = (itemName: string) => {
    toast("🎉 Item Sold!", {
        description: `You successfully sold ${itemName}.`,
        className: "bg-green-500 text-white border-none",
    });
};
