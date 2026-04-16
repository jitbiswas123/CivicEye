import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { setApiAuthToken } from "./lib/api";
import { useAuth } from "./state/auth";
import { ToastHost } from "./components/ToastHost";
import { AppShell } from "./components/layout/AppShell";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { SignupPage } from "./pages/auth/SignupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { SubmitComplaintPage } from "./pages/SubmitComplaintPage";
import { MapViewPage } from "./pages/MapViewPage";
import { ComplaintDetailPage } from "./pages/ComplaintDetailPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { ProtectedRoute } from "./components/routing/ProtectedRoute";
import { AdminRoute } from "./components/routing/AdminRoute";

export default function App() {
  const { token } = useAuth();

  useEffect(() => {
    setApiAuthToken(token);
  }, [token]);

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="submit" element={<SubmitComplaintPage />} />
          <Route path="map" element={<MapViewPage />} />
          <Route path="complaints/:id" element={<ComplaintDetailPage />} />
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </>
  );
}
