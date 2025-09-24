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

// Service functions for admin election management

// Create a new election
export const createElection = async (electionData: any) => {
  try {
    const docRef = await addDoc(collection(db, "elections"), {
      ...electionData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating election: ", error);
    throw error;
  }
};

// Get all elections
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

// Get a specific election by ID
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

// Update an election
export const updateElection = async (electionId: string, updateData: any) => {
  try {
    const electionRef = doc(db, "elections", electionId);
    await updateDoc(electionRef, {
      ...updateData,
      updatedAt: Timestamp.now()
    });
  } catch (error) {
    console.error("Error updating election: ", error);
    throw error;
  }
};

// Delete an election
export const deleteElection = async (electionId: string) => {
  try {
    await deleteDoc(doc(db, "elections", electionId));
  } catch (error) {
    console.error("Error deleting election: ", error);
    throw error;
  }
};

// Get elections by organization
// Note: Removed orderBy to avoid requiring composite index
export const getElectionsByOrganization = async (orgId: string) => {
  try {
    // Removed orderBy("createdAt", "desc") to avoid requiring composite index
    const q = query(
      collection(db, "elections"), 
      where("organizationId", "==", orgId)
    );
    const querySnapshot = await getDocs(q);
    const elections: any[] = [];
    querySnapshot.forEach((doc) => {
      elections.push({ id: doc.id, ...doc.data() });
    });
    return elections;
  } catch (error) {
    console.error("Error getting elections by organization: ", error);
    throw error;
  }
};

// Generate shareable link for election
export const generateElectionLink = (electionId: string): string => {
  // In a real app, this would be your domain
  return `${window.location.origin}/vote/${electionId}`;
};