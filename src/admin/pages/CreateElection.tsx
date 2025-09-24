import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  PlusCircle, 
  Trash2, 
  Calendar,
  Clock,
  Link as LinkIcon,
  Copy
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { createElection, generateElectionLink } from "../services/electionService";

const CreateElection = () => {
  const [electionData, setElectionData] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    candidates: [
      { name: "", party: "" },
      { name: "", party: "" }
    ]
  });
  const [loading, setLoading] = useState(false);
  const [createdElectionId, setCreatedElectionId] = useState<string | null>(null);
  const [electionLink, setElectionLink] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setElectionData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCandidateChange = (index: number, field: string, value: string) => {
    const updatedCandidates = [...electionData.candidates];
    updatedCandidates[index] = {
      ...updatedCandidates[index],
      [field]: value
    };
    setElectionData(prev => ({
      ...prev,
      candidates: updatedCandidates
    }));
  };

  const addCandidate = () => {
    setElectionData(prev => ({
      ...prev,
      candidates: [...prev.candidates, { name: "", party: "" }]
    }));
  };

  const removeCandidate = (index: number) => {
    if (electionData.candidates.length <= 2) {
      toast({
        title: "Minimum Candidates Required",
        description: "An election must have at least 2 candidates.",
        variant: "destructive"
      });
      return;
    }
    
    const updatedCandidates = electionData.candidates.filter((_, i) => i !== index);
    setElectionData(prev => ({
      ...prev,
      candidates: updatedCandidates
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Link Copied",
      description: "The election link has been copied to your clipboard."
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!electionData.title.trim()) {
      toast({
        title: "Validation Error",
        description: "Election title is required.",
        variant: "destructive"
      });
      return;
    }
    
    if (electionData.candidates.some(c => !c.name.trim())) {
      toast({
        title: "Validation Error",
        description: "All candidates must have a name.",
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Get organization ID from localStorage
      const adminId = localStorage.getItem('adminId');
      
      if (!adminId) {
        throw new Error("Admin session not found. Please log in again.");
      }
      
      // Prepare election data for Firebase
      const formattedElectionData = {
        ...electionData,
        organizationId: adminId, // Add organization ID to election data
        options: electionData.candidates.reduce((acc, candidate, index) => {
          const candidateId = `candidate-${index + 1}`;
          acc[candidateId] = {
            name: candidate.name,
            party: candidate.party,
            voteCount: []
          };
          return acc;
        }, {} as Record<string, any>),
        createdAt: new Date().toISOString(),
        isActive: true
      };
      
      // Remove the candidates array as we've converted it to options
      delete formattedElectionData.candidates;
      
      // Create election in Firebase
      const electionId = await createElection(formattedElectionData);
      
      // Generate shareable link
      const link = generateElectionLink(electionId);
      
      setCreatedElectionId(electionId);
      setElectionLink(link);
      
      toast({
        title: "Election Created",
        description: `Your election has been successfully created.`
      });
    } catch (error: any) {
      console.error("Error creating election:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create election. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setElectionData({
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      candidates: [
        { name: "", party: "" },
        { name: "", party: "" }
      ]
    });
    setCreatedElectionId(null);
    setElectionLink(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Create New Election</h1>
        <p className="text-muted-foreground">Set up a new digital election for your organization</p>
      </div>

      {createdElectionId && electionLink ? (
        <Card className="notion-block border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <LinkIcon className="h-5 w-5" />
              Election Created Successfully!
            </CardTitle>
            <CardDescription>
              Share this link with voters to participate in the election
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-white rounded-md border">
                <p className="font-mono text-sm break-all">{electionLink}</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => copyToClipboard(electionLink)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  Create Another Election
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Election Details</CardTitle>
          <CardDescription>Provide the basic information for your election</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Election Title</Label>
                <Input
                  id="title"
                  name="title"
                  value={electionData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Student Council 2024"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={electionData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the purpose and scope of this election"
                  rows={3}
                />
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Start Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="startDate"
                      name="startDate"
                      type="date"
                      value={electionData.startDate}
                      onChange={handleInputChange}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="endDate">End Date</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="endDate"
                      name="endDate"
                      type="date"
                      value={electionData.endDate}
                      onChange={handleInputChange}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between">
                <Label>Candidates</Label>
                <Button type="button" variant="outline" size="sm" onClick={addCandidate}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Candidate
                </Button>
              </div>
              
              <div className="space-y-4 mt-4">
                {electionData.candidates.map((candidate, index) => (
                  <Card key={index} className="notion-card">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="flex-1 grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor={`candidate-name-${index}`}>Candidate Name</Label>
                            <Input
                              id={`candidate-name-${index}`}
                              value={candidate.name}
                              onChange={(e) => handleCandidateChange(index, "name", e.target.value)}
                              placeholder="Full name"
                              required
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor={`candidate-party-${index}`}>Party/Affiliation</Label>
                            <Input
                              id={`candidate-party-${index}`}
                              value={candidate.party}
                              onChange={(e) => handleCandidateChange(index, "party", e.target.value)}
                              placeholder="Party or organization"
                            />
                          </div>
                        </div>
                        
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeCandidate(index)}
                          disabled={electionData.candidates.length <= 2}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? "Creating Election..." : "Create Election"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateElection;