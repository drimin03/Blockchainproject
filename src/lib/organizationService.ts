import { db } from '@/lib/firebase';
import { 
  collection, 
  getDocs,
  query,
  where,
  orderBy
} from 'firebase/firestore';

// Service functions for organization management

export interface OrganizationData {
  id: string;
  orgName?: string;
  adminName?: string;
  email?: string;
  registeredAt?: string;
  [key: string]: any; // Allow other properties
}

// Get all organizations
export const getAllOrganizations = async (): Promise<OrganizationData[]> => {
  try {
    const q = query(
      collection(db, "admins"),
      orderBy("registeredAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const organizations: OrganizationData[] = [];
    querySnapshot.forEach((doc) => {
      organizations.push({ id: doc.id, ...doc.data() });
    });
    return organizations;
  } catch (error) {
    console.error("Error getting organizations: ", error);
    throw error;
  }
};

// Get elections by organization
export const getElectionsByOrganization = async (orgId: string) => {
  try {
    const q = query(
      collection(db, "elections"), 
      where("organizationId", "==", orgId),
      orderBy("createdAt", "desc")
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