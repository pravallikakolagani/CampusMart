"use client";

import { useState, useEffect } from "react";
import { SplashScreen } from "@/components/marketplace/SplashScreen";

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [showSplash, setShowSplash] = useState(true);

    return (
        <>
            {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
            <div className={showSplash ? "hidden" : "block transition-opacity duration-700 animate-in fade-in"}>
                {children}
            </div>
        </>
    );
}
