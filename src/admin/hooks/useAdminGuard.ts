import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { isAdmin } from "@/admin/services/adminService";

const useAdminGuard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only check auth if we're not on the login page
    if (location.pathname !== "/admin/login" && !isAdmin()) {
      navigate("/admin/login");
    }
  }, [navigate, location]);
};

export default useAdminGuard;