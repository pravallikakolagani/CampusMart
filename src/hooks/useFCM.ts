import { useEffect, useState } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { doc, updateDoc } from 'firebase/firestore';
import { app, db } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export function useFCM() {
    const { user } = useAuth();
    const [fcmToken, setFcmToken] = useState<string | null>(null);

    useEffect(() => {
        if (!user || typeof window === 'undefined') return;

        const requestNotificationPermission = async () => {
            try {
                const permission = await Notification.requestPermission();
                if (permission !== 'granted') {
                    console.log('Notification permission not granted.');
                    return;
                }

                // Check for VAPID Key
                const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
                if (!vapidKey) {
                    console.log('FCM setup skipped: Missing NEXT_PUBLIC_FIREBASE_VAPID_KEY');
                    return;
                }

                const messaging = getMessaging(app);
                const currentToken = await getToken(messaging, { vapidKey });

                if (currentToken) {
                    setFcmToken(currentToken);
                    // Save to user profile in Firestore
                    const userRef = doc(db, 'users', user.uid);
                    await updateDoc(userRef, {
                        fcmToken: currentToken,
                    }).catch(err => console.log('Could not update user fcmToken, document might not exist yet', err));
                } else {
                    console.log('No registration token available. Request permission to generate one.');
                }
            } catch (err) {
                console.error('An error occurred while retrieving token. ', err);
            }
        };

        requestNotificationPermission();

    }, [user]);

    // Set up foreground message listener
    useEffect(() => {
        if (typeof window === 'undefined') return;
        
        try {
            const messaging = getMessaging(app);
            const unsubscribe = onMessage(messaging, (payload) => {
                // Show a toast when a message is received while the app is actively open
                const title = payload.notification?.title || 'New Message';
                const options = {
                    body: payload.notification?.body,
                    icon: payload.notification?.image || '/favicon.ico',
                };
                
                toast(title, {
                    description: options.body,
                    action: {
                        label: 'View',
                        onClick: () => console.log('Clicked notification popup'),
                    },
                });
            });

            return () => unsubscribe();
        } catch (error) {
            console.log("FCM foreground listener skipped", error);
        }
    }, [user]);

    return { fcmToken };
}
