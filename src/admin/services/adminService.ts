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

// Service functions for admin authentication

export interface AdminData {
  id: string;
  orgName?: string;
  adminName?: string;
  email?: string;
  registeredAt?: string;
  [key: string]: any; // Allow other properties
}

// Register a new organization admin
export const registerAdmin = async (adminData: any) => {
  try {
    // Check if admin with this email already exists
    const q = query(collection(db, "admins"), where("email", "==", adminData.email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      throw new Error("An admin with this email already exists");
    }
    
    // Create new admin document
    const adminId = `admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await setDoc(doc(db, "admins", adminId), {
      ...adminData,
      id: adminId,
      registeredAt: new Date().toISOString()
    });
    
    return adminId;
  } catch (error) {
    console.error("Error registering admin: ", error);
    throw error;
  }
};

// Admin login
export const adminLogin = async (email: string, password: string): Promise<AdminData> => {
  try {
    // In a real app, you would verify the password properly
    // For demo purposes, we'll check if the admin exists
    const q = query(
      collection(db, "admins"),
      where("email", "==", email)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      throw new Error("No admin found with this email");
    }
    
    // For demo purposes, we'll just return the first matching admin
    const adminDoc = querySnapshot.docs[0];
    const adminData: AdminData = { id: adminDoc.id, ...adminDoc.data() };
    
    // Store admin session
    localStorage.setItem('isAdmin', 'true');
    localStorage.setItem('adminId', adminData.id);
    if (adminData.orgName) {
      localStorage.setItem('orgName', adminData.orgName);
    }
    if (adminData.adminName) {
      localStorage.setItem('adminName', adminData.adminName);
    }
    
    return adminData;
  } catch (error) {
    console.error("Admin login error: ", error);
    throw error;
  }
};

// Admin logout
export const adminLogout = async () => {
  // Clear admin session
  localStorage.removeItem('isAdmin');
  localStorage.removeItem('adminId');
  localStorage.removeItem('orgName');
  localStorage.removeItem('adminName');
};

// Check if user is admin
export const isAdmin = (): boolean => {
  return localStorage.getItem('isAdmin') === 'true';
};