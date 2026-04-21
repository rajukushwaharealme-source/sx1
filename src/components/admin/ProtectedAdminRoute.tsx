import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const ADMIN_EMAIL = "shravion1@gmail.com";

const ProtectedAdminRoute = () => {
  const { user, profile, loading, isAuthReady } = useAuth();

  if (!isAuthReady || loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Double security: Admin email check + role check if applicable
  const isSuperAdmin = user?.email === ADMIN_EMAIL;
  const isAdminRole = profile?.role === "admin";

  if (!user || (!isSuperAdmin && !isAdminRole)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
