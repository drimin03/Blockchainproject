import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Vote, FileText, User, Settings } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getElectionsByOrganization } from "@/admin/services/electionService";

const CastVote = () => {
  const [elections, setElections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchElections();
  }, []);

  const fetchElections = async () => {
    try {
      setLoading(true);
      
      // Get selected organization from localStorage
      const selectedOrganization = localStorage.getItem('selectedOrganization');
      
      if (!selectedOrganization) {
        toast({
          title: "Organization Required",
          description: "Please select an organization from the dashboard first.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
      
      // Fetch elections for the selected organization
      const electionsData = await getElectionsByOrganization(selectedOrganization);
      setElections(electionsData);
    } catch (error) {
      console.error("Error fetching elections:", error);
      toast({
        title: "Error",
        description: "Failed to load elections. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Cast Your Vote</h1>
        <p className="text-muted-foreground">Participate in digital elections</p>
      </div>

      {/* Active Elections */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Vote className="h-5 w-5" />
            Active Elections
          </CardTitle>
          <CardDescription>
            Select an election to cast your vote
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-4"></div>
              <p>Loading elections...</p>
            </div>
          ) : elections.length > 0 ? (
            <div className="space-y-4">
              {elections.filter((e: any) => e.isActive).map((election: any) => (
                <div key={election.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <h3 className="font-medium">{election.title}</h3>
                    {election.description && (
                      <p className="text-sm text-muted-foreground mt-1">{election.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span>{Object.keys(election.options || {}).length} candidates</span>
                      {election.endDate && (
                        <span>Ends {new Date(election.endDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <Button asChild>
                    <Link to={`/vote/${election.id}`}>
                      Vote Now
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Vote className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
              <p>No active elections at the moment.</p>
              <p className="text-sm mt-2">Check back later for upcoming elections.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Voting Information */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="notion-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              View Vote Ledger
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">
              See all recorded votes in our transparent blockchain ledger.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/vote-ledger">View Ledger</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="notion-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Your Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">
              View your voter information and voting history.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/profile">View Profile</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* For Administrators */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            For Administrators
          </CardTitle>
          <CardDescription>Create and manage elections</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            If you're an organization administrator, you can create elections and generate shareable voting links.
          </p>
          <Button asChild>
            <Link to="/admin/login">Access Admin Panel</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default CastVote;