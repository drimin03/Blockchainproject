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
  orderBy,
  limit,
  Timestamp,
  arrayUnion
} from 'firebase/firestore';
import { getVoterById, VoterData } from './voterService'; // Import voter service

// Service functions for a voting application

// Create a new vote/poll
export const createVote = async (voteData: any) => {
  try {
    const docRef = await addDoc(collection(db, "votes"), {
      ...voteData,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating vote: ", error);
    throw error;
  }
};

// Get all votes/polls
export const getAllVotes = async () => {
  try {
    const q = query(collection(db, "votes"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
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

// Get all elections (alternative data source for vote ledger)
export const getAllElections = async () => {
  try {
    const q = query(collection(db, "elections"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const elections: any[] = [];
    querySnapshot.forEach((doc) => {
      elections.push({ id: doc.id, ...doc.data() });
    });
    return elections;
  } catch (error) {
    console.error("Error getting elections: ", error);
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

// Get votes by creator
export const getVotesByCreator = async (creatorId: string) => {
  try {
    const q = query(collection(db, "votes"), where("creatorId", "==", creatorId), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const votes: any[] = [];
    querySnapshot.forEach((doc) => {
      votes.push({ id: doc.id, ...doc.data() });
    });
    return votes;
  } catch (error) {
    console.error("Error getting votes by creator: ", error);
    throw error;
  }
};

// Cast a vote
export const castVote = async (voteId: string, optionId: string, userId: string) => {
  try {
    const voteRef = doc(db, "votes", voteId);
    
    // Update the vote count for the selected option
    await updateDoc(voteRef, {
      [`options.${optionId}.voteCount`]: arrayUnion(userId)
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

// Get vote results
export const getVoteResults = async (voteId: string) => {
  try {
    const vote = await getVoteById(voteId);
    return vote;
  } catch (error) {
    console.error("Error getting vote results: ", error);
    throw error;
  }
};

// Get election by ID (specifically for elections)
export const getElectionById = async (electionId: string) => {
  try {
    const docRef = doc(db, "elections", electionId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("No such election found!");
    }
  } catch (error) {
    console.error("Error getting election: ", error);
    throw error;
  }
};

// Cast a vote in an election
export const castElectionVote = async (electionId: string, candidateId: string, voterId: string) => {
  try {
    // First, check if the voter has already voted
    const voter: VoterData = await getVoterById(voterId);
    
    if (voter.hasVoted) {
      throw new Error("You have already voted in this election.");
    }
    
    const electionRef = doc(db, "elections", electionId);
    
    // Update the vote count for the selected candidate
    await updateDoc(electionRef, {
      [`options.${candidateId}.voteCount`]: arrayUnion(voterId)
    });
    
    // Update the voter's hasVoted status
    const voterRef = doc(db, "voters", voterId);
    await updateDoc(voterRef, {
      hasVoted: true
    });
  } catch (error) {
    console.error("Error casting election vote: ", error);
    throw error;
  }
};