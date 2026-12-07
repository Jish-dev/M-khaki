import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import {
  useAuth,
} from "../../hooks/useAuth";

export default function ProtectedRoute() {
  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-olive flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">

          <ShieldCheck
            size={48}
            className="text-khaki"
          />

          <h2 className="font-heading text-3xl font-bold tracking-widest">
            MISSION KHAKI
          </h2>

          <LoaderCircle
            size={22}
            className="animate-spin text-khaki"
          />

          <p className="text-sm text-muted">
            Verifying secure access...
          </p>

        </div>
      </div>
    );
  }

  if (
    !isAuthenticated ||
    user?.role !== "admin"
  ) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return <Outlet />;
}