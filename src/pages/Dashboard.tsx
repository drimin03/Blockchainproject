import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Vote, FileText, User, CheckCircle, Clock, Building } from "lucide-react";
import { useEffect, useState } from "react";
import { getElectionsByOrganization } from "@/admin/services/electionService";
import { getAllOrganizations } from "@/lib/organizationService";
import { getVoterById, VoterData } from "@/lib/voterService";

const Dashboard = () => {
  const voterId = localStorage.getItem('voterId') || 'SV12345678ABCD';
  const voterName = localStorage.getItem('voterName') || 'User';
  const [elections, setElections] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<string | null>(localStorage.getItem('selectedOrganization'));
  const [loading, setLoading] = useState(true);
  const [orgLoading, setOrgLoading] = useState(true);
  const [voterVotedStatus, setVoterVotedStatus] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    fetchOrganizations();
    // If organization is already selected, fetch elections
    if (selectedOrganization) {
      fetchElections(selectedOrganization);
    }
  }, []);

  const fetchOrganizations = async () => {
    try {
      setOrgLoading(true);
      const orgsData = await getAllOrganizations();
      setOrganizations(orgsData);
      
      // Auto-select if there's only one organization and none is currently selected
      if (orgsData.length === 1 && !selectedOrganization) {
        const singleOrgId = orgsData[0].id;
        fetchElections(singleOrgId);
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
    } finally {
      setOrgLoading(false);
    }
  };

  const fetchElections = async (orgId: string) => {
    try {
      setLoading(true);
      // Store selected organization in localStorage
      localStorage.setItem('selectedOrganization', orgId);
      setSelectedOrganization(orgId);
      
      // Fetch elections for the selected organization
      const electionsData = await getElectionsByOrganization(orgId);
      setElections(electionsData);
      
      // Check voting status for each election
      checkVotingStatus(electionsData);
    } catch (error) {
      console.error("Error fetching elections:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkVotingStatus = async (electionsData: any[]) => {
    try {
      // Get voter data
      const voterData: VoterData = await getVoterById(voterId);
      
      // Create a map of election ID to voted status
      const statusMap: {[key: string]: boolean} = {};
      
      // For each election, check if the voter's ID is in any candidate's voteCount array
      electionsData.forEach(election => {
        let hasVotedInElection = false;
        
        // Check each candidate in the election
        if (election.options) {
          Object.values(election.options).forEach((candidate: any) => {
            if (candidate.voteCount && Array.isArray(candidate.voteCount)) {
              if (candidate.voteCount.includes(voterId)) {
                hasVotedInElection = true;
              }
            }
          });
        }
        
        statusMap[election.id] = hasVotedInElection;
      });
      
      setVoterVotedStatus(statusMap);
    } catch (error) {
      console.error("Error checking voting status:", error);
    }
  };

  const handleOrganizationSelect = (orgId: string) => {
    fetchElections(orgId);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back, {voterName}!</h1>
        <p className="text-muted-foreground">Ready to participate in secure digital voting</p>
      </div>

      {/* Voter Card */}
      <Card className="notion-block bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Your Digital Voter Card
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-background rounded-lg p-4">
            <div className="font-mono text-sm mb-2">
              <strong>Voter ID:</strong> {voterId}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              <span className="text-sm text-orange-500 font-medium">Ready to Vote</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organization Selection */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Select Your Organization
          </CardTitle>
          <CardDescription>Choose the organization you belong to</CardDescription>
        </CardHeader>
        <CardContent>
          {orgLoading ? (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary"></div>
              <p className="mt-2 text-muted-foreground">Loading organizations...</p>
            </div>
          ) : organizations.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {organizations.map((org: any) => (
                <div 
                  key={org.id} 
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedOrganization === org.id 
                      ? 'border-primary bg-primary/5' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleOrganizationSelect(org.id)}
                >
                  <h3 className="font-medium">{org.orgName || 'Unnamed Organization'}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Admin: {org.adminName || 'Unknown'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              No organizations available. Please contact your administrator.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Elections */}
      {selectedOrganization && (
        <Card className="notion-block">
          <CardHeader>
            <CardTitle>Available Elections</CardTitle>
            <CardDescription>Participate in ongoing elections</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                <p className="mt-2 text-muted-foreground">Loading elections...</p>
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
                        {/* Voting status badge */}
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          voterVotedStatus[election.id] 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {voterVotedStatus[election.id] ? (
                            <>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Voted
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3 mr-1" />
                              Not Voted
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                    <Button asChild disabled={voterVotedStatus[election.id]}>
                      <Link to={`/vote/${election.id}`}>
                        {voterVotedStatus[election.id] ? "Already Voted" : "Vote Now"}
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No active elections at the moment. Check back later.
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="notion-card animate-notion-hover">
          <CardHeader>
            <Vote className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Cast Your Vote</CardTitle>
            <CardDescription>
              Participate in the current election by casting your secure vote
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" disabled={!selectedOrganization}>
              <Link to="/cast-vote">
                Go to Voting
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="notion-card animate-notion-hover">
          <CardHeader>
            <FileText className="h-12 w-12 text-primary mb-4" />
            <CardTitle>View Vote Ledger</CardTitle>
            <CardDescription>
              Explore the transparent ledger to see all recorded votes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full" disabled={!selectedOrganization}>
              <Link to="/vote-ledger">View Ledger</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;