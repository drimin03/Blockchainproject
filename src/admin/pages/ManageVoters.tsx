import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  PlusCircle, 
  Upload, 
  Download,
  Search,
  Filter,
  Users as UsersIcon,
  CheckCircle
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getVotersByOrganization, registerVoter, getVotedVotersByOrganization } from "../services/voterService";

const ManageVoters = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [voters, setVoters] = useState<any[]>([]);
  const [votedVoters, setVotedVoters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"all" | "voted">("all"); // Toggle between all voters and voted voters

  // Fetch voters on component mount
  useEffect(() => {
    fetchVoters();
  }, []);

  const fetchVoters = async () => {
    try {
      setLoading(true);
      // Get admin ID from localStorage
      const adminId = localStorage.getItem('adminId');
      
      if (!adminId) {
        throw new Error("Admin session not found. Please log in again.");
      }
      
      // Fetch voters for the current admin's organization only
      const votersData = await getVotersByOrganization(adminId);
      setVoters(votersData);
      
      // Fetch voters who have voted in elections from this organization
      const votedVotersData = await getVotedVotersByOrganization(adminId);
      setVotedVoters(votedVotersData);
    } catch (error) {
      console.error("Error fetching voters:", error);
      toast({
        title: "Error",
        description: "Failed to fetch voters. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddVoter = async () => {
    // Get organization ID from localStorage
    const adminId = localStorage.getItem('adminId');
    
    if (!adminId) {
      toast({
        title: "Error",
        description: "Admin session not found. Please log in again.",
        variant: "destructive"
      });
      return;
    }
    
    // Generate a mock voter for demo purposes
    const mockVoter = {
      id: `VOTER${Math.floor(1000 + Math.random() * 9000)}`,
      name: "New Voter",
      email: "new.voter@example.com",
      registeredAt: new Date().toISOString(),
      status: "active",
      organizationId: adminId // Add organization ID to voter data
    };

    try {
      await registerVoter(mockVoter);
      toast({
        title: "Voter Added",
        description: "New voter has been successfully added."
      });
      
      // Refresh the voter list
      fetchVoters();
    } catch (error) {
      console.error("Error adding voter:", error);
      toast({
        title: "Error",
        description: "Failed to add voter. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleBulkUpload = () => {
    // In a real app, this would open a file upload dialog
    toast({
      title: "Bulk Upload",
      description: "Functionality to upload voter lists from CSV would be implemented here."
    });
  };

  const filteredVoters = (viewMode === "all" ? voters : votedVoters).filter(voter => 
    voter.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voter.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Active</span>;
      case "pending":
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Pending</span>;
      case "inactive":
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">Inactive</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">Unknown</span>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Manage Voters</h1>
        <p className="text-muted-foreground">Add, remove, and manage eligible voters</p>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <Button 
          variant={viewMode === "all" ? "default" : "outline"} 
          onClick={() => setViewMode("all")}
        >
          All Voters ({voters.length})
        </Button>
        <Button 
          variant={viewMode === "voted" ? "default" : "outline"} 
          onClick={() => setViewMode("voted")}
        >
          <CheckCircle className="h-4 w-4 mr-2" />
          Voted Voters ({votedVoters.length})
        </Button>
      </div>

      {/* Actions Bar */}
      <Card className="notion-block">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search voters..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full md:w-64"
                />
              </div>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleBulkUpload}>
                <Upload className="h-4 w-4 mr-2" />
                Bulk Upload
              </Button>
              <Button onClick={handleAddVoter}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Voter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voters List */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>
            {viewMode === "all" ? "All Voters" : "Voted Voters"}
          </CardTitle>
          <CardDescription>
            {viewMode === "all" 
              ? "All registered voters in your organization" 
              : "Voters who have participated in your elections"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-2 text-muted-foreground">Loading voters...</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 font-medium">
                  <div>Voter ID</div>
                  <div>Name</div>
                  <div>Email</div>
                  <div>{viewMode === "all" ? "Status" : "Voted"}</div>
                </div>
                
                <div className="divide-y">
                  {filteredVoters.map((voter) => (
                    <div key={voter.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 hover:bg-gray-50">
                      <div className="font-mono text-sm">{voter.id}</div>
                      <div>{voter.name || "N/A"}</div>
                      <div className="text-muted-foreground">{voter.email || "N/A"}</div>
                      <div>
                        {viewMode === "all" 
                          ? getStatusBadge(voter.status) 
                          : <CheckCircle className="h-5 w-5 text-green-500" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {filteredVoters.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  {loading ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-4"></div>
                      <p>Loading voters...</p>
                    </>
                  ) : (
                    <>
                      <UsersIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                      <p>{viewMode === "all" 
                        ? "No voters found in your organization." 
                        : "No voters have participated in your elections yet."}</p>
                      <p className="text-sm mt-2">
                        {viewMode === "all" 
                          ? "Voters will appear here once they register and select your organization." 
                          : "Voters who participate in your elections will appear here."}
                      </p>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Export Voter Data</CardTitle>
          <CardDescription>Download voter information for your records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export as CSV
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export as Excel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageVoters;