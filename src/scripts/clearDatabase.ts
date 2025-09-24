import { db } from '../lib/firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

// Function to clear a collection
const clearCollection = async (collectionName: string) => {
  try {
    console.log(`Clearing ${collectionName}...`);
    const querySnapshot = await getDocs(collection(db, collectionName));
    const deletePromises = querySnapshot.docs.map((doc) => 
      deleteDoc(doc.ref)
    );
    await Promise.all(deletePromises);
    console.log(`Cleared ${querySnapshot.size} documents from ${collectionName}`);
  } catch (error) {
    console.error(`Error clearing ${collectionName}:`, error);
    throw error;
  }
};

// Function to clear all data
const clearAllData = async () => {
  try {
    console.log('Starting to clear all database data...');
    
    // Clear all collections
    await clearCollection("voters");
    await clearCollection("admins");
    await clearCollection("votes");
    await clearCollection("elections");
    await clearCollection("organizations");
    
    console.log('All database data cleared successfully!');
  } catch (error) {
    console.error('Error clearing database:', error);
  }
};

// Function to clear voters only
const clearVotersOnly = async () => {
  try {
    console.log('Clearing voter data...');
    await clearCollection("voters");
    console.log('Voter data cleared successfully!');
  } catch (error) {
    console.error('Error clearing voters:', error);
  }
};

// Export functions for use in other modules
export { clearAllData, clearVotersOnly, clearCollection };

// If running directly (node.js environment)
if (typeof window === 'undefined') {
  // This would be used in a Node.js environment
  // For browser environment, we'll expose the functions to window
  (window as any).clearAllData = clearAllData;
  (window as any).clearVotersOnly = clearVotersOnly;
}