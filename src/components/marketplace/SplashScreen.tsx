"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function SplashScreen({ onFinish }: { onFinish: () => void }) {
    const [shouldRender, setShouldRender] = useState(true);
    const [opacity, setOpacity] = useState(1);

    useEffect(() => {
        // Hold splash for 2 seconds
        const timer = setTimeout(() => {
            setOpacity(0); // Start fade out
            setTimeout(() => {
                setShouldRender(false); // Remove from DOM
                onFinish();
            }, 500); // Wait for transition
        }, 2000);

        return () => clearTimeout(timer);
    }, [onFinish]);

    if (!shouldRender) return null;

    return (
        <div
            className={cn(
                "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 transition-opacity duration-500",
            )}
            style={{ opacity }}
        >
            <div className="relative flex items-center justify-center">
                {/* Pulsing Circle Animation */}
                <div className="absolute h-32 w-32 rounded-full border-4 border-white/20 animate-ping" />
                <div className="absolute h-48 w-48 rounded-full border-2 border-white/10 animate-pulse" />

                {/* Logo/Text */}
                <h1 className="text-5xl font-black text-white tracking-tighter drop-shadow-lg z-10">
                    Campus<span className="text-pink-400">Mart</span>
                </h1>
            </div>

            <p className="mt-4 text-white/80 font-medium tracking-widest text-sm uppercase animate-bounce">
                Hyperlocal • Student • Trusted
            </p>
        </div>
    );
}
