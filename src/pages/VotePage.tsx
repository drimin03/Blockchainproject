import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle, Vote as VoteIcon, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getElectionById, castElectionVote } from "@/lib/voteService";
import { getVoterById } from "@/lib/voterService";

const VotePage = () => {
  const { electionId } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const [election, setElection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [voteSubmitted, setVoteSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voterId, setVoterId] = useState<string>("");

  useEffect(() => {
    if (electionId) {
      fetchElection();
      // Get voter ID from localStorage instead of URL parameters
      const storedVoterId = localStorage.getItem('voterId') || "";
      setVoterId(storedVoterId);
      
      // If no voter ID is found, redirect to login
      if (!storedVoterId) {
        toast({
          title: "Authentication Required",
          description: "Please log in to vote.",
          variant: "destructive"
        });
        navigate('/login');
      }
    }
  }, [electionId, navigate]);

  const fetchElection = async () => {
    try {
      setLoading(true);
      const electionData = await getElectionById(electionId!);
      setElection(electionData);
    } catch (error: any) {
      console.error("Error fetching election:", error);
      setError("Failed to load election. Please check the link and try again.");
      toast({
        title: "Error",
        description: "Failed to load election. Please check the link and try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitVote = async () => {
    if (!selectedCandidate) {
      toast({
        title: "No Selection",
        description: "Please select a candidate before submitting your vote",
        variant: "destructive",
      });
      return;
    }

    if (!voterId) {
      toast({
        title: "Voter ID Required",
        description: "Please log in to vote.",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    setIsSubmitting(true);

    try {
      // Cast the vote
      await castElectionVote(electionId!, selectedCandidate, voterId);
      
      setVoteSubmitted(true);

      toast({
        title: "Vote Cast Successfully!",
        description: "Your vote has been recorded.",
      });
    } catch (error: any) {
      console.error("Error casting vote:", error);
      toast({
        title: "Vote Submission Failed",
        description: error.message || "There was an error recording your vote. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading election...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md notion-block">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{error}</p>
            <Button onClick={fetchElection} className="w-full mt-4">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (voteSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md notion-block bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              Vote Submitted
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-green-700 mb-4">
              Your vote has been successfully recorded.
            </p>
            <p className="text-sm text-green-600">
              Thank you for participating in {election?.title || "the election"}.
            </p>
            <div className="mt-4 p-3 bg-white rounded-md">
              <p className="text-xs text-muted-foreground">Voter ID:</p>
              <p className="font-mono text-xs break-all">{voterId}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Vote in Election</h1>
          <p className="text-muted-foreground">Cast your vote for {election?.title || "the election"}</p>
        </div>

        <Card className="notion-block">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <VoteIcon className="h-5 w-5" />
              {election?.title || "Election"}
            </CardTitle>
            {election?.description && (
              <CardDescription>
                {election.description}
              </CardDescription>
            )}
            <div className="mt-2 p-2 bg-blue-50 rounded-md">
              <p className="text-xs text-muted-foreground">Voter ID:</p>
              <p className="font-mono text-xs break-all">{voterId}</p>
            </div>
          </CardHeader>
          <CardContent>
            <RadioGroup value={selectedCandidate} onValueChange={setSelectedCandidate}>
              <div className="space-y-4">
                {election?.options && Object.entries(election.options).map(([candidateId, candidateData]: [string, any]) => (
                  <div key={candidateId} className="flex items-start space-x-3">
                    <RadioGroupItem 
                      value={candidateId} 
                      id={candidateId}
                      className="mt-4"
                    />
                    <Label htmlFor={candidateId} className="flex-1 cursor-pointer">
                      <Card className="notion-card animate-notion-hover transition-all duration-200 hover:border-primary/30">
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                              <span className="text-xs text-muted-foreground">Photo</span>
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{candidateData.name}</h3>
                              {candidateData.party && (
                                <p className="text-primary text-sm font-medium">{candidateData.party}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>

            <div className="mt-8 flex gap-4">
              <Button 
                onClick={handleSubmitVote} 
                disabled={isSubmitting || !selectedCandidate}
                className="flex-1"
              >
                {isSubmitting ? "Submitting..." : "Submit Vote"}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/cast-vote')}
              >
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VotePage;