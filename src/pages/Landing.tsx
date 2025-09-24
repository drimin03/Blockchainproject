import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Vote, Shield, Eye, Lock } from "lucide-react";

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Vote className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-semibold">SecureVote</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl font-bold mb-6 text-foreground">
            Cast your vote securely and transparently
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            SecureVote is a modern blockchain-based voting platform that ensures your vote is secure, 
            anonymous, and transparent. Experience the future of democratic participation.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" className="px-8">
              <Link to="/register">Register to Vote</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="px-8">
              <Link to="/login">Login</Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <Card className="notion-card animate-notion-hover">
            <CardHeader>
              <Shield className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Secure & Anonymous</CardTitle>
              <CardDescription>
                Your vote is protected by blockchain cryptography while maintaining complete anonymity
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="notion-card animate-notion-hover">
            <CardHeader>
              <Eye className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Transparent Ledger</CardTitle>
              <CardDescription>
                Every vote is recorded on a public blockchain ledger that anyone can verify
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="notion-card animate-notion-hover">
            <CardHeader>
              <Lock className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Tamper Proof</CardTitle>
              <CardDescription>
                Blockchain technology ensures votes cannot be altered or manipulated
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Landing;