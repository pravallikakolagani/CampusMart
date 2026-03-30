import { 
    collection, 
    query, 
    where, 
    orderBy, 
    limit, 
    getDocs,
    getDoc,
    doc, 
    addDoc,
    updateDoc,
    deleteDoc,
    Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import { getUserProfile } from './user';

export interface Item {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    imageUrl?: string;
    sellerId: string;
    sellerName?: string;
    sellerRating?: number;
    sellerRatingCount?: number;
    location?: string;
    isAuction: boolean;
    currentBid?: number;
    auctionEndTime?: Timestamp;
    createdAt: Timestamp;
    condition?: string;
    discount?: number;
    status?: 'active' | 'sold' | 'hidden';
}

/**
 * Fetch live auction items
 */
export async function getAuctionItems(limitCount: number = 4): Promise<Item[]> {
    try {
        const itemsRef = collection(db, 'items');
        const q = query(
            itemsRef,
            where('isAuction', '==', true),
            orderBy('auctionEndTime', 'asc'),
            limit(limitCount)
        );
        
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Item));
    } catch (error) {
        console.error('Error fetching auction items:', error);
        return [];
    }
}

/**
 * Fetch fresh arrivals (all items sorted by date)
 */
export async function getRecentItems(limitCount: number = 8): Promise<Item[]> {
    try {
        const itemsRef = collection(db, 'items');
        const q = query(
            itemsRef,
            orderBy('createdAt', 'desc'),
            limit(limitCount)
        );
        
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Item));
    } catch (error) {
        console.error('Error fetching recent items:', error);
        return [];
    }
}

/**
 * Search and filter items
 */
export async function searchItems(filters: {
    searchTerm?: string;
    category?: string;
    isAuction?: boolean;
    minPrice?: number;
    maxPrice?: number;
    condition?: string;
    limitCount?: number;
}): Promise<Item[]> {
    try {
        const itemsRef = collection(db, 'items');
        let q = query(itemsRef, orderBy('createdAt', 'desc'));

        if (filters.category && filters.category !== 'All') {
            q = query(q, where('category', '==', filters.category));
        }

        if (filters.isAuction !== undefined) {
            q = query(q, where('isAuction', '==', filters.isAuction));
        }

        if (filters.limitCount) {
            q = query(q, limit(filters.limitCount));
        }

        const snapshot = await getDocs(q);
        let items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Item));

        // Client-side filtering for complex cases or partial matches
        if (filters.searchTerm) {
            const term = filters.searchTerm.toLowerCase();
            items = items.filter(item => 
                item.title.toLowerCase().includes(term) || 
                item.description.toLowerCase().includes(term)
            );
        }

        if (filters.minPrice !== undefined) {
            items = items.filter(item => (item.currentBid || item.price) >= filters.minPrice!);
        }

        if (filters.maxPrice !== undefined) {
            items = items.filter(item => (item.currentBid || item.price) <= filters.maxPrice!);
        }

        if (filters.condition && filters.condition !== 'Any') {
            items = items.filter(item => item.condition === filters.condition);
        }

        return items;
    } catch (error) {
        console.error('Error searching items:', error);
        return [];
    }
}

/**
 * Fetch items for a specific seller
 */
export async function getSellerItems(sellerId: string): Promise<Item[]> {
    try {
        const itemsRef = collection(db, 'items');
        const q = query(
            itemsRef,
            where('sellerId', '==', sellerId),
            orderBy('createdAt', 'desc')
        );
        
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Item));
    } catch (error) {
        console.error('Error fetching seller items:', error);
        return [];
    }
}

/**
 * Update item status (e.g. mark as sold)
 */
export async function updateItemStatus(itemId: string, status: 'active' | 'sold' | 'hidden'): Promise<boolean> {
    try {
        const itemRef = doc(db, 'items', itemId);
        await updateDoc(itemRef, { status, updatedAt: Timestamp.now() });
        return true;
    } catch (error) {
        console.error('Error updating item status:', error);
        return false;
    }
}

/**
 * Delete an item listing
 */
export async function deleteItem(itemId: string): Promise<boolean> {
    try {
        const itemRef = doc(db, 'items', itemId);
        await deleteDoc(itemRef);
        return true;
    } catch (error) {
        console.error('Error deleting item:', error);
        return false;
    }
}

/**
 * Create a new item listing
 */
export async function createItem(itemData: Omit<Item, 'id' | 'createdAt'>): Promise<string | null> {
    try {
        const itemsRef = collection(db, 'items');
        
        // Fetch seller rating info to denormalize
        const sellerProfile = await getUserProfile(itemData.sellerId);
        
        const docRef = await addDoc(itemsRef, {
            ...itemData,
            sellerRating: sellerProfile?.trustScore || 5.0,
            sellerRatingCount: sellerProfile?.ratingCount || 0,
            status: 'active',
            createdAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error creating item:', error);
        return null;
    }
}

/**
 * Fetch a single item by ID
 */
export async function getItem(itemId: string): Promise<Item | null> {
    try {
        const itemRef = doc(db, 'items', itemId);
        const itemDoc = await getDoc(itemRef);
        
        if (itemDoc.exists()) {
            return {
                id: itemDoc.id,
                ...itemDoc.data()
            } as Item;
        }
        return null;
    } catch (error) {
        console.error('Error fetching item:', error);
        return null;
    }
}
