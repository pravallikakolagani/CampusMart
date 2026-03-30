import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export function usePresence() {
    const { user } = useAuth();

    useEffect(() => {
        if (!user) return;

        const updatePresence = async () => {
            try {
                const userRef = doc(db, 'users', user.uid);
                // We use setDoc with merge: true to avoid overwriting existing profile data
                // or to create the document if it doesn't exist yet
                await setDoc(
                    userRef,
                    { 
                        lastSeen: serverTimestamp(),
                        displayName: user.displayName || user.email?.split('@')[0] || 'User',
                        email: user.email 
                    },
                    { merge: true }
                );
            } catch (error) {
                console.error('Error updating presence:', error);
            }
        };

        // Update immediately on mount
        updatePresence();

        // Update every 60 seconds
        const intervalId = setInterval(updatePresence, 60000);

        // Update when user tab becomes visible again
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                updatePresence();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(intervalId);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [user]);
}
