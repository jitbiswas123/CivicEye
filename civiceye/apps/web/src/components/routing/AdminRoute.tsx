import { Navigate } from "react-router-dom";
import { useAuth } from "../../state/auth";

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

