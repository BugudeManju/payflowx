import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Guard for pages that need a login. No token -> go to /login.
// This only improves the user experience: the real check is JwtAuthFilter in Spring.
const ProtectedRoute = () => {
  const auth = useAuth();

  if (!auth.token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
