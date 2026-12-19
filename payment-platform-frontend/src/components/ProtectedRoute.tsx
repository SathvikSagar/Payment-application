
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { token, isAuthenticated } = useAuth();

  console.log("ProtectedRoute rendered");
  console.log("Token:", token);
  console.log("Authenticated:", isAuthenticated);

  if (!isAuthenticated) {
    console.log("Redirecting to login...");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
