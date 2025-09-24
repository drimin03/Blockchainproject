import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";

const TestFirebase = () => {
  const [votes, setVotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [newVoteTitle, setNewVoteTitle] = useState("");

  // Fetch votes from Firestore
  const fetchVotes = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, "votes"), orderBy("createdAt", "desc"), limit(10));
      const querySnapshot = await getDocs(q);
      const votesData: any[] = [];
      querySnapshot.forEach((doc) => {
        votesData.push({ id: doc.id, ...doc.data() });
      });
      setVotes(votesData);
    } catch (error) {
      console.error("Error fetching votes: ", error);
      toast({
        title: "Error",
        description: "Failed to fetch votes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Create a new vote
  const createVote = async () => {
    if (!newVoteTitle.trim()) {
      toast({
        title: "Error",
        description: "Please enter a vote title",
        variant: "destructive",
      });
      return;
    }

    try {
      await addDoc(collection(db, "votes"), {
        title: newVoteTitle,
        createdAt: new Date(),
        options: {
          option1: { text: "Yes", votes: 0 },
          option2: { text: "No", votes: 0 }
        }
      });
      
      toast({
        title: "Success",
        description: "Vote created successfully",
      });
      
      setNewVoteTitle("");
      fetchVotes(); // Refresh the list
    } catch (error) {
      console.error("Error creating vote: ", error);
      toast({
        title: "Error",
        description: "Failed to create vote",
        variant: "destructive",
      });
    }
  };

  // Load votes when component mounts
  useEffect(() => {
    fetchVotes();
  }, []);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Firebase Test</h1>
        
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create New Vote</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter vote title"
                value={newVoteTitle}
                onChange={(e) => setNewVoteTitle(e.target.value)}
                className="flex-1 px-3 py-2 border border-border rounded-md"
              />
              <Button onClick={createVote}>Create Vote</Button>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recent Votes</CardTitle>
              <Button onClick={fetchVotes} disabled={loading}>
                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {votes.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No votes found. Create a new vote to get started.
              </p>
            ) : (
              <div className="space-y-4">
                {votes.map((vote) => (
                  <div key={vote.id} className="border border-border rounded-md p-4">
                    <h3 className="font-semibold">{vote.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      Created: {vote.createdAt?.toDate?.().toLocaleString() || 'Unknown date'}
                    </p>
                    <div className="mt-2 flex gap-4">
                      <span>Yes: {vote.options?.option1?.votes || 0}</span>
                      <span>No: {vote.options?.option2?.votes || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestFirebase;