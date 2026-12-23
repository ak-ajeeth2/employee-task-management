import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

function EmployeeRoute() {
  const { user, loading } = useAuth();

  if (loading) return <h2>Loading...</h2>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "employee") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default EmployeeRoute;