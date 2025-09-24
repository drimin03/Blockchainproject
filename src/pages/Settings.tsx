import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Settings as SettingsIcon, Bell, Shield, Monitor, Smartphone } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated successfully.",
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your SecureVote preferences and security settings</p>
      </div>

      {/* Notifications */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>
            Configure how you receive updates about elections and votes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Election Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get notified about upcoming elections and voting deadlines
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Vote Confirmations</Label>
              <p className="text-sm text-muted-foreground">
                Receive confirmation when your vote is recorded on blockchain
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Security Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get alerts about account security and login attempts
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy & Security
          </CardTitle>
          <CardDescription>
            Control your privacy and security preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Anonymous Voting</Label>
              <p className="text-sm text-muted-foreground">
                Keep your vote completely anonymous (recommended)
              </p>
            </div>
            <Switch defaultChecked disabled />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Data Analytics</Label>
              <p className="text-sm text-muted-foreground">
                Allow anonymous usage data to improve SecureVote
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          
          <Separator />
          
          <div className="space-y-4">
            <Label className="text-base">Blockchain Verification</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Button variant="outline" className="justify-start">
                <Shield className="h-4 w-4 mr-2" />
                Verify Vote on Chain
              </Button>
              <Button variant="outline" className="justify-start">
                <Monitor className="h-4 w-4 mr-2" />
                Download Vote Proof
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* App Preferences */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            App Preferences
          </CardTitle>
          <CardDescription>
            Customize your SecureVote experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Compact Mode</Label>
              <p className="text-sm text-muted-foreground">
                Use a more compact layout for better mobile experience
              </p>
            </div>
            <Switch />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Auto-refresh Ledger</Label>
              <p className="text-sm text-muted-foreground">
                Automatically refresh the vote ledger to show new votes
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">PWA Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Enable push notifications when using as a web app
              </p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Account Actions */}
      <Card className="notion-block">
        <CardHeader>
          <CardTitle>Account Management</CardTitle>
          <CardDescription>
            Manage your account and voter registration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleSaveSettings} className="flex-1">
              Save All Settings
            </Button>
            <Button variant="outline" className="flex-1">
              Export Account Data
            </Button>
          </div>
          
          <Separator />
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="destructive" className="flex-1">
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;