import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Core dashboard
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ExtensionGuide from "./pages/ExtensionGuide";
import ExtensionHealth from "./pages/ExtensionHealth";
import RealMonitoring from "./pages/RealMonitoring";
import SimHub from "./pages/SimHub";
import SimEmail from "./pages/SimEmail";
import SimLogin from "./pages/SimLogin";
import SimReport from "./pages/SimReport";
import FakeEmail from "./pages/FakeEmail";
import FakeLogin from "./pages/FakeLogin";

// Enterprise pages
import AdminOverview from "./pages/AdminOverview";
import UsersPage from "./pages/UsersPage";
import UserDetail from "./pages/UserDetail";
import CampaignsPage from "./pages/CampaignsPage";
import CampaignDetail from "./pages/CampaignDetail";
import TrainingPage from "./pages/TrainingPage";
import MyTrainingPage from "./pages/MyTrainingPage";
import IncidentsPage from "./pages/IncidentsPage";
import ReportsPage from "./pages/ReportsPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/extension" element={<ExtensionGuide />} />
      <Route path="/extension-health" element={<ExtensionHealth />} />
      <Route path="/real-monitoring" element={<RealMonitoring />} />
      <Route path="/simulations" element={<SimHub />} />
      <Route path="/sim/:type" element={<SimEmail />} />
      <Route path="/sim/:type/login" element={<SimLogin />} />
      <Route path="/sim-report" element={<SimReport />} />
      <Route path="/fake-email" element={<FakeEmail />} />
      <Route path="/fake-login" element={<FakeLogin />} />

      <Route path="/admin" element={<AdminOverview />} />
      <Route path="/users" element={<UsersPage />} />
      <Route path="/users/:id" element={<UserDetail />} />
      <Route path="/campaigns" element={<CampaignsPage />} />
      <Route path="/campaigns/:id" element={<CampaignDetail />} />
      <Route path="/training" element={<TrainingPage />} />
      <Route path="/my-training" element={<MyTrainingPage />} />
      <Route path="/incidents" element={<IncidentsPage />} />
      <Route path="/reports" element={<ReportsPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
