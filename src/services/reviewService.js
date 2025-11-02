import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where,
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

const reviewService = {
  // Create a new review
  createReview: async (reviewData) => {
    try {
      const reviewWithTimestamp = {
        ...reviewData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, 'reviews'), reviewWithTimestamp);
      return { id: docRef.id, ...reviewWithTimestamp };
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  },

  // Get reviews for a specific movie
  getReviewsByMovie: async (movieId) => {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('movieId', '==', movieId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const reviews = [];
      
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() });
      });
      
      return reviews;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  },

  // Get reviews by a specific user (TEMPORARY FIX - without orderBy)
  getUserReviews: async (userId) => {
    try {
      console.log('🔍 Searching for reviews by user:', userId);
      
      // Temporary solution: Get all reviews and filter manually
      const querySnapshot = await getDocs(collection(db, 'reviews'));
      const allReviews = [];
      
      querySnapshot.forEach((doc) => {
        allReviews.push({ id: doc.id, ...doc.data() });
      });
      
      // Filter by userId and sort manually
      const userReviews = allReviews
        .filter(review => review.userId === userId)
        .sort((a, b) => {
          // Convert Firestore timestamps to dates for sorting
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB - dateA; // Descending order (newest first)
        });
      
      console.log(`📝 Found ${userReviews.length} reviews for user ${userId}`);
      return userReviews;
      
    } catch (error) {
      console.error('❌ Error fetching user reviews:', error);
      
      // Fallback: Try the original query, if it fails return empty array
      try {
        const q = query(
          collection(db, 'reviews'),
          where('userId', '==', userId)
          // Removed orderBy to avoid index error
        );
        
        const querySnapshot = await getDocs(q);
        const reviews = [];
        
        querySnapshot.forEach((doc) => {
          reviews.push({ id: doc.id, ...doc.data() });
        });
        
        // Manual sorting
        reviews.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(0);
          const dateB = b.createdAt?.toDate?.() || new Date(0);
          return dateB - dateA;
        });
        
        return reviews;
      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        return [];
      }
    }
  },

  // Update a review
  updateReview: async (reviewId, updatedData) => {
    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      const dataWithTimestamp = {
        ...updatedData,
        updatedAt: Timestamp.now()
      };
      
      await updateDoc(reviewRef, dataWithTimestamp);
      return { id: reviewId, ...dataWithTimestamp };
    } catch (error) {
      console.error('Error updating review:', error);
      throw error;
    }
  },

  // Delete a review
  deleteReview: async (reviewId) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      console.log('✅ Review deleted:', reviewId);
      return true;
    } catch (error) {
      console.error('Error deleting review:', error);
      throw error;
    }
  }
};

export default reviewService;