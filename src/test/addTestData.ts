import { db } from '../lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

// Function to add test votes to the database
export const addTestVotes = async () => {
  try {
    // Add some test votes
    const vote1 = await addDoc(collection(db, "votes"), {
      creatorId: "test-voter-1",
      title: "Test Vote 1",
      description: "This is a test vote",
      options: {
        "candidate-1": {
          name: "Alex Johnson",
          voteCount: ["voter-1", "voter-2", "voter-3"]
        },
        "candidate-2": {
          name: "Sam Rodriguez",
          voteCount: ["voter-4", "voter-5"]
        }
      },
      createdAt: Timestamp.now()
    });

    const vote2 = await addDoc(collection(db, "votes"), {
      creatorId: "test-voter-2",
      title: "Test Vote 2",
      description: "This is another test vote",
      options: {
        "candidate-1": {
          name: "Alex Johnson",
          voteCount: ["voter-6"]
        },
        "candidate-2": {
          name: "Sam Rodriguez",
          voteCount: ["voter-7", "voter-8", "voter-9", "voter-10"]
        }
      },
      createdAt: Timestamp.now()
    });

    console.log("Test votes added successfully:");
    console.log("Vote 1 ID:", vote1.id);
    console.log("Vote 2 ID:", vote2.id);
    
    return [vote1.id, vote2.id];
  } catch (error) {
    console.error("Error adding test votes:", error);
    throw error;
  }
};

// Run the function if this file is executed directly
if (typeof window !== 'undefined') {
  // This will only run in the browser
  addTestVotes().then(ids => {
    console.log("Test data added with IDs:", ids);
  }).catch(error => {
    console.error("Error adding test data:", error);
  });
}