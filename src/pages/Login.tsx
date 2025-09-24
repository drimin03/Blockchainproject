import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LogIn } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { verifyVoter } from "@/lib/voterService";

const Login = () => {
  const [voterId, setVoterId] = useState("");
  const [aadharNumber, setAadharNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const navigate = useNavigate();

  // Load saved credentials on component mount
  useEffect(() => {
    const savedVoterId = localStorage.getItem('savedVoterId') || "";
    const savedAadharNumber = localStorage.getItem('savedAadharNumber') || "";
    
    if (savedVoterId && savedAadharNumber) {
      setVoterId(savedVoterId);
      setAadharNumber(savedAadharNumber);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if both fields are filled
    if (!voterId.trim() || !aadharNumber.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both Voter ID and 12-digit ID number",
        variant: "destructive",
      });
      return;
    }

    // Validate 12-digit number
    if (aadharNumber.length !== 12 || !/^\d{12}$/.test(aadharNumber)) {
      toast({
        title: "Invalid ID Number",
        description: "12-digit ID number must be exactly 12 digits",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      // Verify voter credentials against Firebase
      const voterData: any = await verifyVoter(voterId, aadharNumber);
      
      if (voterData) {
        // Store user info in localStorage
        localStorage.setItem('voterAuth', 'true');
        localStorage.setItem('voterId', voterData.voterId || voterId);
        localStorage.setItem('voterName', voterData.name || '');
        localStorage.setItem('voterEmail', voterData.email || '');
        localStorage.setItem('aadharNumber', voterData.aadharNumber || aadharNumber);
        
        // Save credentials if "Remember Me" is checked
        if (rememberMe) {
          localStorage.setItem('savedVoterId', voterId);
          localStorage.setItem('savedAadharNumber', aadharNumber);
        }
        
        toast({
          title: "Login Successful",
          description: "Welcome to SecureVote",
        });
        navigate('/dashboard');
      } else {
        toast({
          title: "Invalid Credentials",
          description: "Voter ID and ID number combination not found",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login Failed",
        description: "Failed to verify credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-16">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-bold text-center mb-8">Login to Vote</h1>
          
          <Card className="notion-block">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LogIn className="h-5 w-5" />
                Secure Login
              </CardTitle>
              <CardDescription>
                Enter your voter ID and 12-digit ID number to access your voting dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="voterId">Voter ID</Label>
                  <Input
                    id="voterId"
                    type="text"
                    placeholder="Enter your Voter ID"
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value)}
                    className="font-mono"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="aadharNumber">12-Digit ID Number</Label>
                  <Input
                    id="aadharNumber"
                    type="password"
                    placeholder="Enter 12-digit number"
                    value={aadharNumber}
                    onChange={(e) => setAadharNumber(e.target.value)}
                    maxLength={12}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter your 12-digit ID number (masked for security)
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <Label htmlFor="rememberMe" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Remember my credentials
                  </Label>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? "Verifying..." : "Login"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Don't have a voter ID?{" "}
                  <Link to="/register" className="text-primary hover:underline">
                    Register here
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Login;