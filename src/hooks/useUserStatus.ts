import { useState, useEffect } from 'react';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { formatDistanceToNow } from 'date-fns';

interface UserStatus {
    isOnline: boolean;
    lastSeenText: string | null;
}

export function useUserStatus(userId?: string): UserStatus {
    const [status, setStatus] = useState<UserStatus>({
        isOnline: false,
        lastSeenText: null
    });

    useEffect(() => {
        if (!userId) {
            setStatus({ isOnline: false, lastSeenText: null });
            return;
        }

        const userRef = doc(db, 'users', userId);
        
        // Listen to changes in the user document
        const unsubscribe = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.lastSeen) {
                    const lastSeenDate = data.lastSeen.toDate();
                    const now = new Date();
                    
                    // Consider online if active in the last 2 minutes (120,000 ms)
                    // We pad it to 2.5 minutes to account for slight latency in updates
                    const isOnline = now.getTime() - lastSeenDate.getTime() < 150000;
                    
                    let lastSeenText = null;
                    if (!isOnline) {
                        lastSeenText = formatDistanceToNow(lastSeenDate, { addSuffix: true });
                    }
                    
                    setStatus({ isOnline, lastSeenText });
                }
            }
        });

        // Set up local interval to update the "last seen" text dynamically
        const intervalId = setInterval(() => {
            setStatus(prev => {
                if (!prev.isOnline && prev.lastSeenText) {
                    // Force re-render of text if offline
                    return { ...prev };
                }
                return prev;
            });
        }, 60000); // 1 minute

        return () => {
            unsubscribe();
            clearInterval(intervalId);
        };
    }, [userId]);

    return status;
}
