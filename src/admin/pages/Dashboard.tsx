import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Vote, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  PlusCircle,
  Database
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getElectionsByOrganization } from "../services/electionService";
import { getVotersByOrganization } from "../services/voterService";

const AdminDashboard = () => {
  const [elections, setElections] = useState<any[]>([]);
  const [voters, setVoters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch elections and voters on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Get admin ID from localStorage
      const adminId = localStorage.getItem('adminId');
      
      if (!adminId) {
        throw new Error("Admin session not found. Please log in again.");
      }
      
      // Fetch elections for the current admin's organization only
      const electionsData = await getElectionsByOrganization(adminId);
      setElections(electionsData);
      
      // Fetch voters for the current admin's organization only
      const votersData = await getVotersByOrganization(adminId);
      setVoters(votersData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats from elections data
  const activeElections = elections.filter(e => e.isActive).length;
  const completedElections = elections.filter(e => !e.isActive).length;
  
  // Calculate stats from elections and voters data
  const stats = [
    { title: "Total Elections", value: elections.length.toString(), icon: Vote, color: "text-blue-500" },
    { title: "Active Elections", value: activeElections.toString(), icon: Clock, color: "text-green-500" },
    { title: "Total Voters", value: voters.length.toString(), icon: Users, color: "text-purple-500" },
    { title: "Completed Elections", value: completedElections.toString(), icon: CheckCircle, color: "text-orange-500" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "upcoming":
        return <Badge className="bg-blue-100 text-blue-800">Upcoming</Badge>;
      case "completed":
        return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage your digital elections and voters</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="notion-block">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Elections */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Recent Elections</CardTitle>
          <CardDescription>Manage and monitor your elections</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-2 text-muted-foreground">Loading elections...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {elections.slice(0, 3).map((election) => (
                <div key={election.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{election.title}</h3>
                      {election.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Completed</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {Object.keys(election.options || {}).length} candidates
                      </span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Created {new Date(election.createdAt?.seconds * 1000 || election.createdAt || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate(`/admin/election/${election.id}`)}>
                    Manage
                  </Button>
                </div>
              ))}
              
              {elections.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No elections found. Create your first election to get started.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="notion-card">
          <CardHeader>
            <CardTitle>Create New Election</CardTitle>
            <CardDescription>Set up a new digital election</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate("/admin/create")}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Create Election
            </Button>
          </CardContent>
        </Card>

        <Card className="notion-card">
          <CardHeader>
            <CardTitle>Manage Voters</CardTitle>
            <CardDescription>Add or remove eligible voters</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" onClick={() => navigate("/admin/voters")}>
              <Users className="h-4 w-4 mr-2" />
              Manage Voters
            </Button>
          </CardContent>
        </Card>

        <Card className="notion-card">
          <CardHeader>
            <CardTitle>Database Management</CardTitle>
            <CardDescription>Clear data for fresh start</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" onClick={() => navigate("/admin/clear")}>
              <Database className="h-4 w-4 mr-2" />
              Clear Database
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;