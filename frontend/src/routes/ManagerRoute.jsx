import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function ManagerRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loader">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!["admin", "manager"].includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ManagerRoute;
