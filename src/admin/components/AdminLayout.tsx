import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import AdminRoutes from "../AdminRoutes";
import { isAdmin } from "../services/adminService";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Protect admin routes
  useEffect(() => {
    // Only check auth if we're not on the login or register pages
    if (location.pathname !== "/admin/login" && 
        location.pathname !== "/admin/register" && 
        !isAdmin()) {
      navigate("/admin/login");
    }
  }, [navigate, location]);
  
  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Create Election", href: "/admin/create", icon: PlusCircle },
    { name: "Manage Voters", href: "/admin/voters", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      // Clear admin session
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminId');
      localStorage.removeItem('orgName');
      localStorage.removeItem('adminName');
      // Redirect to login
      navigate('/admin/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Don't render layout if not authenticated and not on auth pages
  if (!isAdmin() && 
      location.pathname !== "/admin/login" && 
      location.pathname !== "/admin/register") {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {/* Sidebar */}
      <div 
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-md transform transition-transform duration-300 ease-in-out md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-2">
              <div className="bg-primary rounded-lg p-2">
                <LayoutDashboard className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">
                {localStorage.getItem('orgName') || 'Admin Panel'}
              </span>
            </div>
          </div>
          
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <li key={item.name}>
                    <button
                      onClick={() => navigate(item.href)}
                      className={cn(
                        "flex items-center p-3 rounded-lg transition-colors w-full text-left",
                        isActive 
                          ? "bg-primary text-primary-foreground" 
                          : "text-gray-700 hover:bg-gray-100"
                      )}
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      <span>{item.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          
          <div className="p-4 border-t">
            <div className="mb-4 text-sm text-muted-foreground">
              <p>Signed in as:</p>
              <p className="font-medium">{localStorage.getItem('adminName') || 'Admin'}</p>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 md:ml-64">
        <header className="bg-white shadow-sm h-16 flex items-center px-6">
          <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        </header>
        
        <main className="p-6">
          <AdminRoutes />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;