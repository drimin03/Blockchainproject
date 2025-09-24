import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, IdCard, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { registerVoter, generateAadharNumber } from "@/lib/voterService";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    aadharNumber: "",
    idType: "",
  });
  const [voterCard, setVoterCard] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.aadharNumber || !formData.idType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Validate 12-digit number
    if (formData.aadharNumber.length !== 12 || !/^\d{12}$/.test(formData.aadharNumber)) {
      toast({
        title: "Invalid Number",
        description: "Aadhar-like number must be exactly 12 digits",
        variant: "destructive",
      });
      return;
    }

    try {
      // Prepare voter data for Firebase
      const voterData = {
        name: formData.name,
        email: formData.email,
        aadharNumber: formData.aadharNumber,
        idType: formData.idType,
        createdAt: new Date()
      };
      
      // Register voter in Firebase
      const voterId = await registerVoter(voterData);
      
      // Store user data and voter card in localStorage
      localStorage.setItem('voterName', formData.name);
      localStorage.setItem('voterEmail', formData.email);
      localStorage.setItem('voterId', voterId);
      localStorage.setItem('aadharNumber', formData.aadharNumber);
      
      setVoterCard(voterId);

      toast({
        title: "Digital Voter Card Generated!",
        description: `Welcome ${formData.name}! Redirecting to your dashboard...`,
      });

      // Auto-login after card generation
      setTimeout(() => {
        setIsRedirecting(true);
        localStorage.setItem('voterAuth', 'true');
        navigate('/dashboard');
      }, 2000);
    } catch (error: any) {
      console.error("Registration error:", error);
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register voter. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Generate a random 12-digit number for testing
  const handleGenerateAadhar = () => {
    setFormData({...formData, aadharNumber: generateAadharNumber()});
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

      <main className="max-w-2xl mx-auto px-6 py-16">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-bold text-center mb-8">Register to Vote</h1>
          
          {!voterCard ? (
            <Card className="notion-block">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IdCard className="h-5 w-5" />
                  Voter Registration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="aadharNumber">12-Digit ID Number (Aadhar-like)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="aadharNumber"
                        type="password"
                        placeholder="Enter 12-digit number"
                        value={formData.aadharNumber}
                        onChange={(e) => setFormData({...formData, aadharNumber: e.target.value})}
                        maxLength={12}
                      />
                      <Button type="button" variant="outline" onClick={handleGenerateAadhar}>
                        Generate
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter a 12-digit number for testing purposes
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="idType">Proof of Identity</Label>
                    <Select value={formData.idType} onValueChange={(value) => setFormData({...formData, idType: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select ID type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="passport">Passport</SelectItem>
                        <SelectItem value="license">Driver's License</SelectItem>
                        <SelectItem value="national-id">National ID Card</SelectItem>
                        <SelectItem value="ssn">Social Security Number</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" className="w-full" size="lg">
                    Generate Digital Voter Card
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="notion-block bg-surface border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <CheckCircle className="h-5 w-5" />
                  Registration Successful!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg p-6 mb-6">
                  <h3 className="font-semibold text-lg mb-2">{formData.name}</h3>
                  <p className="text-muted-foreground mb-4">{formData.email}</p>
                  <div className="bg-background rounded-md p-3 font-mono text-sm">
                    <strong>Your Voter ID:</strong> {voterCard}
                  </div>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="font-medium text-green-800">Auto-Login Enabled</span>
                  </div>
                  <p className="text-sm text-green-700">
                    {isRedirecting 
                      ? "Redirecting to your dashboard..." 
                      : "You will be automatically logged in and redirected to your dashboard in a few seconds."
                    }
                  </p>
                </div>
                
                <p className="text-xs text-muted-foreground text-center">
                  Your voter ID has been securely stored and you're now ready to participate in elections.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default Register;