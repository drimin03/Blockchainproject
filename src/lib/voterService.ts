import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where,
  doc,
  getDoc,
  setDoc
} from 'firebase/firestore';

// Service functions for voter management

export interface VoterData {
  id: string;
  voterId?: string;
  name?: string;
  email?: string;
  aadharNumber?: string;
  registeredAt?: string;
  hasVoted?: boolean;
  [key: string]: any; // Allow other properties
}

// Generate a complex 12-digit voter ID
const generateVoterId = (): string => {
  // Generate a random 12-character alphanumeric string
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `VOTER${result}`;
};

// Generate a random 12-digit number for testing
export const generateAadharNumber = (): string => {
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += Math.floor(Math.random() * 10);
  }
  return result;
};

// Register a new voter
export const registerVoter = async (voterData: any) => {
  try {
    // Check if voter with this email already exists
    const q = query(collection(db, "voters"), where("email", "==", voterData.email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      throw new Error("A voter with this email already exists");
    }
    
    // Check if voter with this aadharNumber already exists
    const aadharQuery = query(collection(db, "voters"), where("aadharNumber", "==", voterData.aadharNumber));
    const aadharQuerySnapshot = await getDocs(aadharQuery);
    
    if (!aadharQuerySnapshot.empty) {
      throw new Error("A voter with this Aadhar number already exists");
    }
    
    // Generate voter ID
    const voterId = generateVoterId();
    
    // Get selected organization from localStorage
    const selectedOrganization = localStorage.getItem('selectedOrganization');
    
    // Create new voter document with complex ID
    await setDoc(doc(db, "voters", voterId), {
      ...voterData,
      voterId,
      id: voterId,
      hasVoted: false,
      registeredAt: new Date().toISOString(),
      organizationId: selectedOrganization // Add organization ID to voter data
    });
    
    return voterId;
  } catch (error) {
    console.error("Error registering voter: ", error);
    throw error;
  }
};

// Verify voter credentials (voterId and aadharNumber)
export const verifyVoter = async (voterId: string, aadharNumber: string): Promise<VoterData | null> => {
  try {
    const q = query(
      collection(db, "voters"),
      where("voterId", "==", voterId),
      where("aadharNumber", "==", aadharNumber)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    // Return the first matching voter
    const voterDoc = querySnapshot.docs[0];
    return { id: voterDoc.id, voterId: voterId, ...voterDoc.data() };
  } catch (error) {
    console.error("Error verifying voter: ", error);
    throw error;
  }
};

// Get voter by ID
export const getVoterById = async (voterId: string): Promise<VoterData> => {
  try {
    const voterDoc = await getDoc(doc(db, "voters", voterId));
    
    if (!voterDoc.exists()) {
      throw new Error("No voter found with this ID");
    }
    
    return { id: voterDoc.id, voterId: voterId, hasVoted: false, ...voterDoc.data() };
  } catch (error) {
    console.error("Error getting voter: ", error);
    throw error;
  }
};

// Get all voters
export const getAllVoters = async (): Promise<VoterData[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, "voters"));
    const voters: VoterData[] = [];
    querySnapshot.forEach((doc) => {
      voters.push({ id: doc.id, voterId: doc.id, ...doc.data() });
    });
    return voters;
  } catch (error) {
    console.error("Error getting voters: ", error);
    throw error;
  }
};