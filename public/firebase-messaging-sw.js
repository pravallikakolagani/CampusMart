importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
    apiKey: new URL(location).searchParams.get('apiKey') || "AIzaSy_YOUR_API_KEY_HERE",
    authDomain: new URL(location).searchParams.get('authDomain') || "your-project.firebaseapp.com",
    projectId: new URL(location).searchParams.get('projectId') || "your-project-id",
    storageBucket: new URL(location).searchParams.get('storageBucket') || "your-project.appspot.com",
    messagingSenderId: new URL(location).searchParams.get('messagingSenderId') || "your-sender-id",
    appId: new URL(location).searchParams.get('appId') || "your-app-id",
};

try {
    firebase.initializeApp(firebaseConfig);
    const messaging = firebase.messaging();

    messaging.onBackgroundMessage((payload) => {
        console.log('[firebase-messaging-sw.js] Received background message ', payload);
        
        // Customize notification here
        const notificationTitle = payload.notification?.title || 'New Message';
        const notificationOptions = {
            body: payload.notification?.body || 'You have a new message on CampusMart.',
            icon: '/favicon.ico'
        };

        self.registration.showNotification(notificationTitle, notificationOptions);
    });
} catch (error) {
    console.log("Failed to initialize Firebase Messaging SW", error);
}
