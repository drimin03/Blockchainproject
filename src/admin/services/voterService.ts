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
  Timestamp
} from 'firebase/firestore';

// Service functions for admin voter management

// Register a new voter
export const registerVoter = async (voterData: any) => {
  try {
    const docRef = await addDoc(collection(db, "voters"), {
      ...voterData,
      registeredAt: Timestamp.now(),
      status: "active"
    });
    return docRef.id;
  } catch (error) {
    console.error("Error registering voter: ", error);
    throw error;
  }
};

// Get all voters
export const getAllVoters = async () => {
  try {
    const q = query(collection(db, "voters"), orderBy("registeredAt", "desc"));
    const querySnapshot = await getDocs(q);
    const voters: any[] = [];
    querySnapshot.forEach((doc) => {
      voters.push({ id: doc.id, ...doc.data() });
    });
    return voters;
  } catch (error) {
    console.error("Error getting voters: ", error);
    throw error;
  }
};

// Get a specific voter by ID
export const getVoterById = async (voterId: string) => {
  try {
    const docRef = doc(db, "voters", voterId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("No such voter found!");
    }
  } catch (error) {
    console.error("Error getting voter: ", error);
    throw error;
  }
};

// Update a voter
export const updateVoter = async (voterId: string, updateData: any) => {
  try {
    const voterRef = doc(db, "voters", voterId);
    await updateDoc(voterRef, {
      ...updateData,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error updating voter: ", error);
    throw error;
  }
};

// Delete a voter
export const deleteVoter = async (voterId: string) => {
  try {
    await deleteDoc(doc(db, "voters", voterId));
  } catch (error) {
    console.error("Error deleting voter: ", error);
    throw error;
  }
};

// Get voters by organization
// Note: Removed orderBy to avoid requiring composite index
export const getVotersByOrganization = async (orgId: string) => {
  try {
    // Removed orderBy("registeredAt", "desc") to avoid requiring composite index
    const q = query(
      collection(db, "voters"), 
      where("organizationId", "==", orgId)
    );
    const querySnapshot = await getDocs(q);
    const voters: any[] = [];
    querySnapshot.forEach((doc) => {
      voters.push({ id: doc.id, ...doc.data() });
    });
    return voters;
  } catch (error) {
    console.error("Error getting voters by organization: ", error);
    throw error;
  }
};

// Get voters who have voted in elections from a specific organization
export const getVotedVotersByOrganization = async (orgId: string) => {
  try {
    // First, get all elections for this organization
    const electionsQuery = query(
      collection(db, "elections"),
      where("organizationId", "==", orgId)
    );
    const electionsSnapshot = await getDocs(electionsQuery);
    
    // Get all voter IDs who have voted in these elections
    const votedVoterIds = new Set<string>();
    
    for (const electionDoc of electionsSnapshot.docs) {
      const electionData = electionDoc.data();
      // Check each candidate in the election
      if (electionData.options) {
        Object.values(electionData.options).forEach((candidate: any) => {
          if (candidate.voteCount && Array.isArray(candidate.voteCount)) {
            candidate.voteCount.forEach((voterId: string) => {
              votedVoterIds.add(voterId);
            });
          }
        });
      }
    }
    
    // If no one has voted, return empty array
    if (votedVoterIds.size === 0) {
      return [];
    }
    
    // Get voter details for those who have voted
    const votedVoters: any[] = [];
    for (const voterId of Array.from(votedVoterIds)) {
      try {
        const voterDoc = await getDoc(doc(db, "voters", voterId));
        if (voterDoc.exists() && voterDoc.data().organizationId === orgId) {
          votedVoters.push({ id: voterDoc.id, ...voterDoc.data() });
        }
      } catch (error) {
        console.warn(`Error fetching voter ${voterId}:`, error);
      }
    }
    
    return votedVoters;
  } catch (error) {
    console.error("Error getting voted voters by organization: ", error);
    throw error;
  }
};

// Bulk import voters
export const bulkImportVoters = async (votersData: any[]) => {
  try {
    const results = [];
    for (const voterData of votersData) {
      const docRef = await addDoc(collection(db, "voters"), {
        ...voterData,
        registeredAt: Timestamp.now(),
        status: "active"
      });
      results.push({ id: docRef.id, ...voterData });
    }
    return results;
  } catch (error) {
    console.error("Error bulk importing voters: ", error);
    throw error;
  }
};