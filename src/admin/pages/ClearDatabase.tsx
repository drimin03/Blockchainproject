import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { adminLogout } from "../services/adminService";

const ClearDatabase = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const clearCollection = async (collectionName: string) => {
    try {
      setStatus(`Clearing ${collectionName}...`);
      const querySnapshot = await getDocs(collection(db, collectionName));
      const deletePromises = querySnapshot.docs.map((doc) => 
        deleteDoc(doc.ref)
      );
      await Promise.all(deletePromises);
      setStatus(`Cleared ${querySnapshot.size} documents from ${collectionName}`);
    } catch (error) {
      console.error(`Error clearing ${collectionName}:`, error);
      throw error;
    }
  };

  const handleClearAllData = async () => {
    if (!window.confirm("Are you sure you want to clear ALL database data? This cannot be undone.")) {
      return;
    }

    setLoading(true);
    setStatus("Starting to clear database...");

    try {
      // Save voter authentication data before clearing
      const voterAuth = localStorage.getItem('voterAuth');
      const voterId = localStorage.getItem('voterId');
      const voterName = localStorage.getItem('voterName');
      const voterEmail = localStorage.getItem('voterEmail');
      const aadharNumber = localStorage.getItem('aadharNumber');
      const savedVoterId = localStorage.getItem('savedVoterId');
      const savedAadharNumber = localStorage.getItem('savedAadharNumber');
      const selectedOrganization = localStorage.getItem('selectedOrganization');

      // Clear all collections
      await clearCollection("voters");
      await clearCollection("admins");
      await clearCollection("votes");
      await clearCollection("elections");
      await clearCollection("organizations");

      // Clear localStorage but preserve voter authentication data
      const keysToPreserve = [
        'voterAuth',
        'voterId', 
        'voterName',
        'voterEmail',
        'aadharNumber',
        'savedVoterId',
        'savedAadharNumber',
        'selectedOrganization'
      ];
      
      // Remove all items except the ones we want to preserve
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && !keysToPreserve.includes(key)) {
          localStorage.removeItem(key);
        }
      }

      // Restore voter authentication data if it existed
      if (voterAuth) localStorage.setItem('voterAuth', voterAuth);
      if (voterId) localStorage.setItem('voterId', voterId);
      if (voterName) localStorage.setItem('voterName', voterName);
      if (voterEmail) localStorage.setItem('voterEmail', voterEmail);
      if (aadharNumber) localStorage.setItem('aadharNumber', aadharNumber);
      if (savedVoterId) localStorage.setItem('savedVoterId', savedVoterId);
      if (savedAadharNumber) localStorage.setItem('savedAadharNumber', savedAadharNumber);
      if (selectedOrganization) localStorage.setItem('selectedOrganization', selectedOrganization);

      // Logout admin
      await adminLogout();

      setStatus("All data cleared successfully!");
      toast({
        title: "Success",
        description: "All database data has been cleared successfully.",
      });

      // Redirect to admin login
      setTimeout(() => {
        navigate('/admin/login');
      }, 2000);
    } catch (error: any) {
      console.error("Error clearing database:", error);
      setStatus("Error clearing database");
      toast({
        title: "Error",
        description: error.message || "Failed to clear database. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearVotersOnly = async () => {
    if (!window.confirm("Are you sure you want to clear all voter data? This cannot be undone.")) {
      return;
    }

    setLoading(true);
    setStatus("Clearing voter data...");

    try {
      await clearCollection("voters");
      setStatus("Voter data cleared successfully!");
      toast({
        title: "Success",
        description: "All voter data has been cleared successfully.",
      });
    } catch (error: any) {
      console.error("Error clearing voters:", error);
      setStatus("Error clearing voter data");
      toast({
        title: "Error",
        description: error.message || "Failed to clear voter data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
      navigate('/admin/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-2xl notion-block">
        <CardHeader>
          <CardTitle>Database Management</CardTitle>
          <CardDescription>Clear database collections for fresh start</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {status && (
              <div className="p-3 bg-blue-50 text-blue-700 rounded-md">
                {status}
              </div>
            )}

            <div className="space-y-4">
              <Button 
                onClick={handleClearVotersOnly}
                variant="destructive"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Clearing..." : "Clear All Voter Data"}
              </Button>

              <Button 
                onClick={handleClearAllData}
                variant="destructive"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Clearing..." : "Clear ALL Database Data"}
              </Button>

              <Button 
                onClick={handleLogout}
                variant="outline"
                className="w-full"
              >
                Logout
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClearDatabase;