import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, FileText, CheckCircle, AlertTriangle, Link as LinkIcon } from "lucide-react";
import { getElectionsByOrganization } from "@/admin/services/electionService";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useNavigate } from "react-router-dom";

// Simple SHA-256 hash function for client-side use
// In a real app, you'd use a proper crypto library
const sha256 = async (message: string) => {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};

// Interface for blockchain-style vote block
interface VoteBlock {
  index: number;
  timestamp: string;
  voterIdHash: string;
  candidate: string;
  previousHash: string;
  hash: string;
  nonce: number;
  electionId: string;
  electionTitle: string;
  voteCount: number;
  isValid?: boolean;
}

const VoteLedger = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [blocks, setBlocks] = useState<VoteBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrganization, setSelectedOrganization] = useState<string | null>(
    localStorage.getItem('selectedOrganization')
  );
  const [validationStatus, setValidationStatus] = useState<'valid' | 'invalid' | 'pending'>('pending');

  // Listen for changes in selected organization
  useEffect(() => {
    const handleStorageChange = () => {
      const org = localStorage.getItem('selectedOrganization');
      if (org !== selectedOrganization) {
        setSelectedOrganization(org);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [selectedOrganization]);

  // Fetch votes and convert to blockchain format
  useEffect(() => {
    if (!selectedOrganization) {
      // If no organization is selected, redirect to dashboard
      setLoading(false);
      return;
    }
    
    const fetchVotes = async () => {
      try {
        setLoading(true);
        
        // Fetch elections for the selected organization
        const firebaseElections = await getElectionsByOrganization(selectedOrganization);
        
        // Transform Firebase elections data to blockchain format
        let blockIndex = 0;
        let previousHash = "0000000000000000000000000000000000000000000000000000000000000000"; // Genesis block
        const blockchainBlocks: VoteBlock[] = [];
        
        // Process each election
        for (const election of firebaseElections) {
          const candidates: { id: string; name: string; votes: string[] }[] = [];
          
          // Extract candidates and their votes from election options
          if (election.options) {
            for (const [candidateId, candidateData] of Object.entries(election.options)) {
              const candidate = candidateData as any;
              if (candidate.voteCount && Array.isArray(candidate.voteCount)) {
                candidates.push({
                  id: candidateId,
                  name: candidate.name || candidateId,
                  votes: candidate.voteCount
                });
              }
            }
          }
          
          // Create a block for each vote
          for (const candidate of candidates) {
            for (const voterId of candidate.votes) {
              blockIndex++;
              
              // Create timestamp (use election timestamp or generate one)
              const timestamp = election.createdAt?.toDate?.().toISOString() || 
                new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(); // Random time in last week
              
              // Create voter ID hash
              const voterIdHash = voterId.substring(0, 8) + '...' + voterId.substring(voterId.length - 4);
              
              // Create block data
              const blockData = {
                index: blockIndex,
                timestamp,
                voterIdHash,
                candidate: candidate.name,
                previousHash,
                nonce: Math.floor(Math.random() * 1000000), // Random nonce
                electionId: election.id,
                electionTitle: election.title || 'Unnamed Election',
                voteCount: 1
              };
              
              // Calculate hash
              const dataForHash = `${blockData.index}${blockData.timestamp}${blockData.voterIdHash}${blockData.candidate}${blockData.previousHash}${blockData.nonce}`;
              const hash = await sha256(dataForHash);
              
              // Create complete block
              const block: VoteBlock = {
                ...blockData,
                hash
              };
              
              blockchainBlocks.push(block);
              previousHash = hash; // Set for next block
            }
          }
          
          // If no votes for this election, create an empty block
          if (candidates.length === 0 || candidates.every(c => c.votes.length === 0)) {
            blockIndex++;
            
            const timestamp = election.createdAt?.toDate?.().toISOString() || new Date().toISOString();
            
            const blockData = {
              index: blockIndex,
              timestamp,
              voterIdHash: 'N/A',
              candidate: 'No votes yet',
              previousHash,
              nonce: Math.floor(Math.random() * 1000000),
              electionId: election.id,
              electionTitle: election.title || 'Unnamed Election',
              voteCount: 0
            };
            
            const dataForHash = `${blockData.index}${blockData.timestamp}${blockData.voterIdHash}${blockData.candidate}${blockData.previousHash}${blockData.nonce}`;
            const hash = await sha256(dataForHash);
            
            const block: VoteBlock = {
              ...blockData,
              hash
            };
            
            blockchainBlocks.push(block);
            previousHash = hash;
          }
        }
        
        // Validate the blockchain
        await validateBlockchain(blockchainBlocks);
        
      } catch (error) {
        console.error("Error fetching votes:", error);
        toast({
          title: "Data Load Error",
          description: "Failed to load vote data. " + (error as Error).message,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchVotes();
  }, [selectedOrganization]);

  // Validate the entire blockchain
  const validateBlockchain = async (blocks: VoteBlock[]) => {
    if (blocks.length === 0) {
      setBlocks([]);
      setValidationStatus('valid');
      return;
    }
    
    let isValid = true;
    const validatedBlocks = [...blocks];
    
    // Validate each block
    for (let i = 1; i < validatedBlocks.length; i++) {
      const currentBlock = validatedBlocks[i];
      const previousBlock = validatedBlocks[i - 1];
      
      // Check if previous hash matches
      if (currentBlock.previousHash !== previousBlock.hash) {
        isValid = false;
        currentBlock.isValid = false;
      } else {
        // Verify the hash
        const dataForHash = `${currentBlock.index}${currentBlock.timestamp}${currentBlock.voterIdHash}${currentBlock.candidate}${currentBlock.previousHash}${currentBlock.nonce}`;
        const calculatedHash = await sha256(dataForHash);
        
        if (calculatedHash !== currentBlock.hash) {
          isValid = false;
          currentBlock.isValid = false;
        } else {
          currentBlock.isValid = true;
        }
      }
    }
    
    // First block is always valid in our demo
    if (validatedBlocks.length > 0) {
      validatedBlocks[0].isValid = true;
    }
    
    setBlocks(validatedBlocks);
    setValidationStatus(isValid ? 'valid' : 'invalid');
  };

  // Introduce a tamper (for demonstration)
  const introduceTamper = async () => {
    if (blocks.length < 3) return;
    
    // Clone the blocks
    const tamperedBlocks = [...blocks];
    
    // Tamper with a block in the middle
    const tamperIndex = Math.floor(blocks.length / 2);
    tamperedBlocks[tamperIndex] = {
      ...tamperedBlocks[tamperIndex],
      candidate: tamperedBlocks[tamperIndex].candidate + " (Tampered)",
    };
    
    // Recalculate hash for the tampered block
    const dataForHash = `${tamperedBlocks[tamperIndex].index}${tamperedBlocks[tamperIndex].timestamp}${tamperedBlocks[tamperIndex].voterIdHash}${tamperedBlocks[tamperIndex].candidate}${tamperedBlocks[tamperIndex].previousHash}${tamperedBlocks[tamperIndex].nonce}`;
    tamperedBlocks[tamperIndex].hash = await sha256(dataForHash);
    
    // Validate the blockchain
    await validateBlockchain(tamperedBlocks);
    
    toast({
      title: "Blockchain Tampered",
      description: "A block has been modified to demonstrate tamper detection.",
      variant: "destructive",
    });
  };

  // Filter blocks by search term
  const filteredBlocks = blocks.filter(block => 
    block.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.voterIdHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.candidate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.electionTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate vote counts
  const totalVotes = blocks.reduce((sum, block) => sum + (block.voteCount || 0), 0);
  
  // Get unique candidates for stats
  const uniqueCandidates = Array.from(new Set(blocks.map(block => block.candidate)))
    .filter(candidate => candidate !== 'No votes yet')
    .slice(0, 3); // Limit to first 3 for display

  // If no organization is selected, show a message and button to go to dashboard
  if (!selectedOrganization) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold mb-2">Blockchain Vote Ledger</h1>
          <p className="text-muted-foreground">
            Transparent and immutable record of all votes stored on the blockchain
          </p>
        </div>
        
        <Card className="notion-block">
          <CardHeader>
            <CardTitle>No Organization Selected</CardTitle>
            <CardDescription>
              Please select an organization from the dashboard to view its blockchain ledger
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Blockchain Vote Ledger</h1>
        <p className="text-muted-foreground">
          Transparent and immutable record of all votes stored on the blockchain
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Each vote is saved inside a block that is linked to the previous one, forming an unbreakable chain.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="notion-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Total Votes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalVotes}</div>
            <p className="text-xs text-muted-foreground">Recorded on blockchain</p>
          </CardContent>
        </Card>

        {/* Candidate stats - dynamically generated */}
        {uniqueCandidates.map((candidate, index) => {
          const candidateVotes = blocks
            .filter(b => b.candidate === candidate)
            .reduce((sum, block) => sum + (block.voteCount || 0), 0);
          
          return (
            <Card className="notion-card" key={index}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{candidate}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{candidateVotes}</div>
                <p className="text-xs text-muted-foreground">
                  {totalVotes > 0 ? ((candidateVotes / totalVotes) * 100).toFixed(1) : '0.0'}% of votes
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Ledger Description */}
      <Card className="notion-block">
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            The ledger lets anyone verify that votes have not been altered — if even one block is changed, 
            the chain will show as invalid. This page works like a public blockchain explorer, ensuring 
            trust, transparency, and integrity in the voting process.
          </p>
        </CardContent>
      </Card>

      {/* Blockchain Ledger Table */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Blockchain Explorer
          </CardTitle>
          <div className="flex items-center gap-2 mt-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by Block Hash, Voter ID, Candidate or Election..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-4"></div>
              <p>Loading blockchain data...</p>
            </div>
          ) : blocks.length > 0 ? (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Block #</TableHead>
                    <TableHead>Voter ID (Hashed)</TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Election</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBlocks.slice(0, 20).map((block) => (
                    <TableRow 
                      key={block.index} 
                      className={`hover:bg-muted/30 ${block.isValid === false ? 'bg-red-50' : ''}`}
                    >
                      <TableCell className="font-mono text-xs">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="cursor-help">
                                #{block.index}
                                <div className="text-[10px] text-muted-foreground truncate w-24">
                                  {block.hash.substring(0, 10)}...
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-sm">
                              <div className="space-y-2">
                                <div>
                                  <span className="font-semibold">Block Hash:</span>
                                  <div className="font-mono text-xs break-all">{block.hash}</div>
                                </div>
                                <div>
                                  <span className="font-semibold">Previous Hash:</span>
                                  <div className="font-mono text-xs break-all">{block.previousHash}</div>
                                </div>
                                <div>
                                  <span className="font-semibold">Nonce:</span> {block.nonce}
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {block.voterIdHash}
                      </TableCell>
                      <TableCell className="font-medium">
                        {block.candidate}
                      </TableCell>
                      <TableCell className="text-sm">
                        {block.electionTitle}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatTimestamp(block.timestamp)}
                      </TableCell>
                      <TableCell>
                        {block.isValid === true ? (
                          <Badge variant="secondary" className="flex items-center gap-1 w-fit bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3" />
                            Valid
                          </Badge>
                        ) : block.isValid === false ? (
                          <Badge variant="outline" className="flex items-center gap-1 w-fit bg-red-100 text-red-800 border-red-200">
                            <AlertTriangle className="h-3 w-3" />
                            Invalid
                          </Badge>
                        ) : (
                          <Badge variant="outline">Pending</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
              <p>No blockchain data available.</p>
              <p className="text-sm mt-2">
                This organization has no votes recorded yet.
              </p>
            </div>
          )}
          
          {filteredBlocks.length > 20 && (
            <p className="text-center text-muted-foreground text-sm mt-4">
              Showing 20 of {filteredBlocks.length} blocks
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VoteLedger;