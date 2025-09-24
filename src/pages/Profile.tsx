import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Mail, IdCard, Calendar, Shield, CheckCircle } from "lucide-react";

const Profile = () => {
  const voterId = localStorage.getItem('voterId') || 'SV12345678ABCD';
  const voterName = localStorage.getItem('voterName') || 'John Doe';
  const voterEmail = localStorage.getItem('voterEmail') || 'john.doe@example.com';
  const hasVoted = localStorage.getItem('hasVoted') === 'true';
  const voteTransaction = localStorage.getItem('voteTransaction');

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Profile</h1>
        <p className="text-muted-foreground">Your voter information and activity</p>
      </div>

      {/* Profile Info */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Voter Information
          </CardTitle>
          <CardDescription>
            Your registered voter details and digital identity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{voterName}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-medium">{voterEmail}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Registration Date</p>
                  <p className="font-medium">October 15, 2024</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <IdCard className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Voter ID</p>
                  <p className="font-mono font-medium">{voterId}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Verification Status</p>
                  <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                    <CheckCircle className="h-3 w-3" />
                    Verified
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Account Type</p>
                  <p className="font-medium">Registered Voter</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Voting Activity */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Voting Activity</CardTitle>
          <CardDescription>
            Your participation in elections and voting history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div>
                <h4 className="font-medium">2024 Presidential Election</h4>
                <p className="text-sm text-muted-foreground">Current Election</p>
              </div>
              <div className="text-right">
                {hasVoted ? (
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Voted
                  </Badge>
                ) : (
                  <Badge variant="outline">Not Voted</Badge>
                )}
              </div>
            </div>

            {hasVoted && voteTransaction && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2">Vote Record</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-700">Transaction ID:</span>
                    <span className="font-mono text-green-800">{voteTransaction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700">Status:</span>
                    <span className="text-green-800 font-medium">Confirmed on Blockchain</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Security & Privacy */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Security & Privacy</CardTitle>
          <CardDescription>
            How your data is protected on SecureVote
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 border rounded-lg">
              <Shield className="h-5 w-5 text-green-600 mt-1" />
              <div>
                <h4 className="font-medium text-sm">Anonymous Voting</h4>
                <p className="text-xs text-muted-foreground">
                  Your vote is completely anonymous and cannot be traced back to you
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 border rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600 mt-1" />
              <div>
                <h4 className="font-medium text-sm">Blockchain Security</h4>
                <p className="text-xs text-muted-foreground">
                  All votes are secured using cryptographic blockchain technology
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="flex-1">
              Update Profile
            </Button>
            <Button variant="outline" className="flex-1">
              Privacy Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;