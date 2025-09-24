import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  setDoc,
  arrayUnion
} from 'firebase/firestore';

// Example service functions for a voting application

// Create a new vote/poll
export const createVote = async (voteData: any) => {
  try {
    const docRef = await addDoc(collection(db, "votes"), voteData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating vote: ", error);
    throw error;
  }
};

// Get all votes/polls
export const getAllVotes = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "votes"));
    const votes: any[] = [];
    querySnapshot.forEach((doc) => {
      votes.push({ id: doc.id, ...doc.data() });
    });
    return votes;
  } catch (error) {
    console.error("Error getting votes: ", error);
    throw error;
  }
};

// Get a specific vote by ID
export const getVoteById = async (voteId: string) => {
  try {
    const docRef = doc(db, "votes", voteId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("No such vote found!");
    }
  } catch (error) {
    console.error("Error getting vote: ", error);
    throw error;
  }
};

// Cast a vote
export const castVote = async (voteId: string, optionId: string, userId: string) => {
  try {
    const voteRef = doc(db, "votes", voteId);
    // Add the user ID to the votes array for the selected option
    await updateDoc(voteRef, {
      [`options.${optionId}.votes`]: arrayUnion(userId)
    });
  } catch (error) {
    console.error("Error casting vote: ", error);
    throw error;
  }
};

// Update a vote/poll
export const updateVote = async (voteId: string, updateData: any) => {
  try {
    const voteRef = doc(db, "votes", voteId);
    await updateDoc(voteRef, updateData);
  } catch (error) {
    console.error("Error updating vote: ", error);
    throw error;
  }
};

// Delete a vote/poll
export const deleteVote = async (voteId: string) => {
  try {
    await deleteDoc(doc(db, "votes", voteId));
  } catch (error) {
    console.error("Error deleting vote: ", error);
    throw error;
  }
};