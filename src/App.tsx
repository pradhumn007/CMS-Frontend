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
import PatientHistory from "./pages/PatientHistory";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute"; // ✅ Import ProtectedRoute
import MedicineManagement from "./pages/MedicineManagement";

const queryClient = new QueryClient();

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
          
          {/* ✅ Use ProtectedRoute directly */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="register-patient" element={<RegisterPatient />} />
            <Route path="queue" element={<Queue />} />
            <Route path="prescription/:patientId" element={<Prescription />} />
            <Route path="prescriptions" element={<MyPrescriptions />} />
            <Route path="medicine-management" element={<MedicineManagement />} />
            <Route path="patient/:patientId/history" element={<PatientHistory />} />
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