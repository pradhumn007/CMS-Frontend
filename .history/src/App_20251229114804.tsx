import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardLayout from "./components/layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import RegisterPatient from "./pages/RegisterPatient";
import Queue from "./pages/Queue";
import Prescription from "./pages/Prescription";
import MyPrescriptions from "./pages/MyPrescriptions";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { useAppStore } from "@/stores/useAppStore"; // ✅ Add this

const queryClient = new QueryClient();

// ✅ Create a separate AuthChecker component
const AuthChecker = ({ children }: { children: React.ReactNode }) => {
  const { token } = useAppStore();
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* ✅ Simple auth check without ProtectedRoute component */}
          <Route path="/dashboard" element={
            <AuthChecker>
              <DashboardLayout />
            </AuthChecker>
          }>
            <Route index element={<Dashboard />} />
            <Route path="register-patient" element={<RegisterPatient />} />
            <Route path="queue" element={<Queue />} />
            <Route path="prescription/:patientId" element={<Prescription />} />
            <Route path="prescriptions" element={<MyPrescriptions />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;