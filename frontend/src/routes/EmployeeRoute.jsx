import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../../utils/auth";
import useAuth from "../hooks/useAuth";

function EmployeeRoute({ children }) {
  const { user,loading } = useAuth();

  if (loading) return <h2>Loading...</h2>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "employee") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default EmployeeRoute;