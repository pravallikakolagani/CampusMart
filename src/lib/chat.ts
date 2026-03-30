import {
    collection,
    addDoc,
    updateDoc,
    doc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    getDocs,
    getDoc,
    serverTimestamp,
    Timestamp,
    DocumentData,
    arrayUnion,
    arrayRemove,
} from 'firebase/firestore';
import { db } from './firebase';

// ==================== TYPE DEFINITIONS ====================

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    senderName?: string; // Display name for the sender
    text: string;
    imageUrl?: string; // Optional image URL
    audioUrl?: string; // Optional base64 audio URL
    reactions?: Record<string, string[]>; // { '👍': ['user1', 'user2'] }
    createdAt: Timestamp;
    read: boolean;
    isAI?: boolean; // True if message is from AI assistant
}


export interface Conversation {
    id: string;
    itemId: string;
    itemName: string;
    itemImage?: string;
    sellerId: string;
    sellerName: string;
    buyerId: string;
    buyerName: string;
    lastMessage?: string;
    lastMessageAt: Timestamp;
    createdAt: Timestamp;
    // Track last read timestamp for each participant
    buyerLastRead?: Timestamp;
    sellerLastRead?: Timestamp;
    // Typing indicators
    buyerIsTyping?: boolean;
    sellerIsTyping?: boolean;
}

export interface ConversationWithUnread extends Conversation {
    unreadCount: number;
    otherParticipantName: string;
    otherParticipantId: string;
}

// ==================== FIRESTORE HELPERS ====================

/**
 * Get or create a conversation between a buyer and seller for a specific item
 */
export async function getOrCreateConversation(
    itemId: string,
    itemName: string,
    sellerId: string,
    sellerName: string,
    buyerId: string,
    buyerName: string,
    itemImage?: string
): Promise<string> {
    try {
        // Check if conversation already exists
        const conversationsRef = collection(db, 'conversations');
        const q = query(
            conversationsRef,
            where('itemId', '==', itemId),
            where('sellerId', '==', sellerId),
            where('buyerId', '==', buyerId)
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            // Conversation exists, return its ID
            return querySnapshot.docs[0].id;
        }

        // Create new conversation
        const newConversation = {
            itemId,
            itemName,
            itemImage: itemImage || '',
            sellerId,
            sellerName,
            buyerId,
            buyerName,
            lastMessage: '',
            lastMessageAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            buyerLastRead: serverTimestamp(),
            sellerLastRead: serverTimestamp(),
            buyerIsTyping: false,
            sellerIsTyping: false,
        };

        const docRef = await addDoc(conversationsRef, newConversation);
        return docRef.id;
    } catch (error) {
        console.error('Error getting/creating conversation:', error);
        throw error;
    }
}

/**
 * Send a message in a conversation
 */
export async function sendMessage(
    conversationId: string,
    senderId: string,
    text: string,
    imageUrl?: string,
    audioUrl?: string
): Promise<void> {
    try {
        // Add message to messages collection
        const messagesRef = collection(db, 'messages');
        const messageData: any = {
            conversationId,
            senderId,
            text: text.trim(),
            createdAt: serverTimestamp(),
            read: false,
        };
        
        if (imageUrl) {
            messageData.imageUrl = imageUrl;
        }
        if (audioUrl) {
            messageData.audioUrl = audioUrl;
        }
        
        await addDoc(messagesRef, messageData);

        // Update conversation's last message
        const conversationRef = doc(db, 'conversations', conversationId);
        
        let preview = text.trim().substring(0, 100);
        if (!preview) {
            if (imageUrl) preview = "📷 Photo";
            else if (audioUrl) preview = "🎙️ Voice Message";
        }
        
        await updateDoc(conversationRef, {
            lastMessage: preview,
            lastMessageAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error sending message:', error);
        throw error;
    }
}

/**
 * Upload an image for a chat message (Base64 compressed directly entirely in Firestore)
 */
export async function uploadMessageImage(
    conversationId: string,
    file: File
): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                // Compress image to max 800x800 px to stay well beneath Firestore's 1MB soft limit
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error("Failed to get canvas context"));
                    return;
                }
                
                // Use white background in case of transparent pngs
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                
                // Compress to highly optimized JPEG (quality 0.6 is ~60%)
                const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                resolve(dataUrl);
            };
            img.onerror = () => reject(new Error("Failed to load image for compression"));
            
            if (event.target?.result) {
                img.src = event.target.result as string;
            } else {
                reject(new Error("Failed to read file"));
            }
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
    });
}

/**
 * Upload an audio clip for a chat message (Base64 compressed directly entirely in Firestore)
 */
export async function uploadMessageAudio(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (reader.result) {
                // Ensure the base64 string is returned
                resolve(reader.result as string);
            } else {
                reject(new Error("Failed to read audio blob"));
            }
        };
        reader.onerror = () => reject(new Error("Failed to read audio blob"));
        reader.readAsDataURL(blob);
    });
}

/**
 * Add or remove a reaction from a message
 */
export async function toggleMessageReaction(
    conversationId: string,
    messageId: string,
    emoji: string,
    userId: string
): Promise<void> {
    const messageRef = doc(db, 'conversations', conversationId, 'messages', messageId);
    
    // We fetch the message to check if user already reacted
    const snapshot = await getDoc(messageRef);
    if (!snapshot.exists()) return;
    
    const data = snapshot.data();
    const reactions = data.reactions || {};
    const emojiReactors: string[] = reactions[emoji] || [];
    const hasReacted = emojiReactors.includes(userId);

    if (hasReacted) {
        await updateDoc(messageRef, {
            [`reactions.${emoji}`]: arrayRemove(userId)
        });
    } else {
        await updateDoc(messageRef, {
            [`reactions.${emoji}`]: arrayUnion(userId)
        });
    }
}

/**
 * Mark conversation as read for the current user
 */
export async function markAsRead(
    conversationId: string,
    userId: string
): Promise<void> {
    try {
        const conversationRef = doc(db, 'conversations', conversationId);
        const conversationSnap = await getDoc(conversationRef);

        if (!conversationSnap.exists()) {
            throw new Error('Conversation not found');
        }

        const conversationData = conversationSnap.data();
        const isBuyer = conversationData.buyerId === userId;

        // Update the appropriate lastRead field
        await updateDoc(conversationRef, {
            [isBuyer ? 'buyerLastRead' : 'sellerLastRead']: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error marking as read:', error);
        throw error;
    }
}

/**
 * Update the typing status of a user in a conversation
 */
export async function updateTypingStatus(
    conversationId: string,
    userId: string,
    isTyping: boolean
): Promise<void> {
    try {
        const conversationRef = doc(db, 'conversations', conversationId);
        const conversationSnap = await getDoc(conversationRef);

        if (!conversationSnap.exists()) return;

        const isBuyer = conversationSnap.data().buyerId === userId;
        await updateDoc(conversationRef, {
            [isBuyer ? 'buyerIsTyping' : 'sellerIsTyping']: isTyping,
        });
    } catch (error) {
        // Fail silently for typing indicators as they are non-critical
        console.error('Error updating typing status:', error);
    }
}

/**
 * Get all conversations for a user
 */
export async function getConversations(
    userId: string
): Promise<ConversationWithUnread[]> {
    try {
        const conversationsRef = collection(db, 'conversations');

        // Get conversations where user is either buyer or seller
        const q1 = query(
            conversationsRef,
            where('buyerId', '==', userId),
            orderBy('lastMessageAt', 'desc')
        );
        const q2 = query(
            conversationsRef,
            where('sellerId', '==', userId),
            orderBy('lastMessageAt', 'desc')
        );

        const [buyerSnap, sellerSnap] = await Promise.all([
            getDocs(q1),
            getDocs(q2),
        ]);

        const conversations: ConversationWithUnread[] = [];

        // Process buyer conversations
        buyerSnap.forEach((doc) => {
            const data = doc.data();
            conversations.push({
                id: doc.id,
                itemId: data.itemId,
                itemName: data.itemName,
                itemImage: data.itemImage,
                sellerId: data.sellerId,
                sellerName: data.sellerName,
                buyerId: data.buyerId,
                buyerName: data.buyerName,
                lastMessage: data.lastMessage,
                lastMessageAt: data.lastMessageAt,
                createdAt: data.createdAt,
                buyerLastRead: data.buyerLastRead,
                sellerLastRead: data.sellerLastRead,
                unreadCount: 0, // Will be calculated by counting messages
                otherParticipantName: data.sellerName,
                otherParticipantId: data.sellerId,
            });
        });

        // Process seller conversations
        sellerSnap.forEach((doc) => {
            const data = doc.data();
            conversations.push({
                id: doc.id,
                itemId: data.itemId,
                itemName: data.itemName,
                itemImage: data.itemImage,
                sellerId: data.sellerId,
                sellerName: data.sellerName,
                buyerId: data.buyerId,
                buyerName: data.buyerName,
                lastMessage: data.lastMessage,
                lastMessageAt: data.lastMessageAt,
                createdAt: data.createdAt,
                buyerLastRead: data.buyerLastRead,
                sellerLastRead: data.sellerLastRead,
                unreadCount: 0,
                otherParticipantName: data.buyerName,
                otherParticipantId: data.buyerId,
            });
        });

        // Sort by last message timestamp
        conversations.sort((a, b) => {
            const aTime = a.lastMessageAt?.toMillis() || 0;
            const bTime = b.lastMessageAt?.toMillis() || 0;
            return bTime - aTime;
        });

        return conversations;
    } catch (error) {
        console.error('Error getting conversations:', error);
        throw error;
    }
}

/**
 * Subscribe to real-time messages for a conversation
 */
export function subscribeToMessages(
    conversationId: string,
    callback: (messages: Message[]) => void
): () => void {
    const messagesRef = collection(db, 'messages');
    const q = query(
        messagesRef,
        where('conversationId', '==', conversationId),
        orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const messages: Message[] = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            messages.push({
                id: doc.id,
                conversationId: data.conversationId,
                senderId: data.senderId,
                text: data.text,
                imageUrl: data.imageUrl,
                audioUrl: data.audioUrl,
                reactions: data.reactions || {},
                createdAt: data.createdAt,
                read: data.read,
            });
        });
        callback(messages);
    });

    return unsubscribe;
}

/**
 * Subscribe to real-time conversation updates
 */
export function subscribeToConversation(
    conversationId: string,
    callback: (conversation: Conversation | null) => void
): () => void {
    const conversationRef = doc(db, 'conversations', conversationId);

    const unsubscribe = onSnapshot(conversationRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.data();
            callback({
                id: snapshot.id,
                itemId: data.itemId,
                itemName: data.itemName,
                itemImage: data.itemImage,
                sellerId: data.sellerId,
                sellerName: data.sellerName,
                buyerId: data.buyerId,
                buyerName: data.buyerName,
                lastMessage: data.lastMessage,
                lastMessageAt: data.lastMessageAt,
                createdAt: data.createdAt,
                buyerLastRead: data.buyerLastRead,
                sellerLastRead: data.sellerLastRead,
                buyerIsTyping: data.buyerIsTyping || false,
                sellerIsTyping: data.sellerIsTyping || false,
            });
        } else {
            callback(null);
        }
    });

    return unsubscribe;
}

/**
 * Get unread message count for a user across all conversations
 */
export async function getUnreadCount(userId: string): Promise<number> {
    try {
        const conversations = await getConversations(userId);
        let totalUnread = 0;

        for (const conv of conversations) {
            const isBuyer = conv.buyerId === userId;
            const lastRead = isBuyer ? conv.buyerLastRead : conv.sellerLastRead;

            // Count messages after lastRead timestamp
            const messagesRef = collection(db, 'messages');
            const q = query(
                messagesRef,
                where('conversationId', '==', conv.id),
                where('senderId', '!=', userId)
            );

            const snapshot = await getDocs(q);
            const unreadInConv = snapshot.docs.filter((doc) => {
                const msgData = doc.data();
                const msgTime = msgData.createdAt as Timestamp;
                return !lastRead || msgTime.toMillis() > lastRead.toMillis();
            }).length;

            totalUnread += unreadInConv;
        }

        return totalUnread;
    } catch (error) {
        console.error('Error getting unread count:', error);
        return 0;
    }
}
