import { Routes, Route } from "react-router-dom";

// Admin Pages
import AdminDashboard from "./pages/Dashboard";
import CreateElection from "./pages/CreateElection";
import ManageVoters from "./pages/ManageVoters";
import AdminSettings from "./pages/Settings";
import ClearDatabase from "./pages/ClearDatabase";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="create" element={<CreateElection />} />
      <Route path="voters" element={<ManageVoters />} />
      <Route path="settings" element={<AdminSettings />} />
      <Route path="clear" element={<ClearDatabase />} />
    </Routes>
  );
};

export default AdminRoutes;