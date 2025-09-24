import { AppSidebar } from "./AppSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getVoterById } from "@/lib/voterService";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true);
      const isAuthenticated = localStorage.getItem('voterAuth') === 'true';
      const voterId = localStorage.getItem('voterId');
      const selectedOrganization = localStorage.getItem('selectedOrganization');
      
      if (!isAuthenticated && location.pathname !== '/') {
        navigate('/');
        setLoading(false);
        return;
      }
      
      // If authenticated, verify the voter still exists in the database
      if (isAuthenticated && voterId) {
        try {
          await getVoterById(voterId);
          // Voter exists, continue
        } catch (error) {
          // Voter doesn't exist, clear auth and redirect to login
          localStorage.removeItem('voterAuth');
          localStorage.removeItem('voterId');
          localStorage.removeItem('voterName');
          localStorage.removeItem('voterEmail');
          localStorage.removeItem('aadharNumber');
          localStorage.removeItem('hasVoted');
          navigate('/');
          setLoading(false);
          return;
        }
      }
      
      // Redirect to dashboard if trying to access other pages without selecting organization
      if (isAuthenticated && !selectedOrganization && location.pathname !== '/dashboard') {
        navigate('/dashboard');
      }
      
      setLoading(false);
    };
    
    checkAuth();
  }, [navigate, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <SidebarInset>
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border bg-surface px-6">
            <SidebarTrigger className="-ml-1" />
            <div className="flex items-center gap-2 text-sm">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Blockchain Connected</span>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6 overflow-auto">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}