import { 
    doc, 
    getDoc, 
    setDoc, 
    updateDoc, 
    collection, 
    addDoc, 
    query, 
    where, 
    orderBy, 
    getDocs,
    limit,
    Timestamp,
    increment,
    runTransaction
} from 'firebase/firestore';
import { db } from './firebase';
import { User } from 'firebase/auth';

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    college: string;
    trustScore: number;
    ratingCount: number;
    ratingSum: number;
    createdAt: Timestamp;
    lastLogin: Timestamp;
}

export interface Rating {
    id: string;
    fromUserId: string;
    fromUserName: string;
    toUserId: string;
    itemId?: string;
    rating: number;
    comment: string;
    createdAt: Timestamp;
}

/**
 * Ensures a user document exists in Firestore and updates last login
 */
export async function syncUserProfile(user: User): Promise<void> {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    const now = Timestamp.now();

    if (!userDoc.exists()) {
        const emailParts = user.email?.split('@') || ['', ''];
        const college = emailParts[1] || 'Unknown';
        const displayName = emailParts[0] || 'Student';

        const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: displayName,
            college: college,
            trustScore: 5.0, // Start with a perfect score
            ratingCount: 0,
            ratingSum: 0,
            createdAt: now,
            lastLogin: now,
        };

        await setDoc(userRef, newProfile);
    } else {
        await updateDoc(userRef, {
            lastLogin: now
        });
    }
}

/**
 * Fetches a user's profile from Firestore
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            return userDoc.data() as UserProfile;
        }
        return null;
    } catch (error) {
        console.error('Error fetching user profile:', error);
        return null;
    }
}

/**
 * Adds a rating for a user and updates their average trust score using a transaction
 */
export async function addRating(
    toUserId: string, 
    fromUserId: string, 
    fromUserName: string,
    rating: number, 
    comment: string,
    itemId?: string
): Promise<boolean> {
    try {
        const userRef = doc(db, 'users', toUserId);
        const ratingsRef = collection(db, 'ratings');

        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists()) {
                throw new Error("User does not exist!");
            }

            const userData = userDoc.data() as UserProfile;
            const newRatingCount = (userData.ratingCount || 0) + 1;
            const newRatingSum = (userData.ratingSum || 0) + rating;
            const newTrustScore = Number((newRatingSum / newRatingCount).toFixed(1));

            // 1. Add the rating document
            const newRating: Omit<Rating, 'id'> = {
                fromUserId,
                fromUserName,
                toUserId,
                itemId,
                rating,
                comment,
                createdAt: Timestamp.now()
            };
            
            // Note: transaction.set is used for new docs but we need an auto-ID here.
            // In a real-world scenario, we might pre-generate the ID or use cloud functions.
            // For now, we'll use addDoc outside or set with generated ID inside.
            const newRatingRef = doc(ratingsRef); 
            transaction.set(newRatingRef, newRating);

            // 2. Update user profile
            transaction.update(userRef, {
                ratingCount: newRatingCount,
                ratingSum: newRatingSum,
                trustScore: newTrustScore
            });
        });

        return true;
    } catch (error) {
        console.error('Error adding rating:', error);
        return false;
    }
}

/**
 * Fetches recent ratings for a user
 */
export async function getUserRatings(userId: string, limitCount: number = 5): Promise<Rating[]> {
    try {
        const ratingsRef = collection(db, 'ratings');
        const q = query(
            ratingsRef,
            where('toUserId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );
        
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Rating));
    } catch (error) {
        console.error('Error fetching user ratings:', error);
        return [];
    }
}
