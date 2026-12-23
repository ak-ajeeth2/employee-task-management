import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

// ==========================================
// COMMON COMPONENTS
// ==========================================

import Loader from "./components/common/Loader";

// ==========================================
// ROUTE PROTECTION
// ==========================================

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import ManagerRoute from "./routes/ManagerRoute";
import EmployeeRoute from "./routes/EmployeeRoute";

// ==========================================
// LAZY LOADED PAGES
// ==========================================

const Register = lazy(() =>
  import("./pages/Register")
);

const Login = lazy(() =>
  import("./pages/Login")
);

const Dashboard = lazy(() =>
  import("./pages/Dashboard")
);

const Profile = lazy(() =>
  import("./pages/Profile")
);

const Employees = lazy(() =>
  import("./pages/Employees")
);

const Tasks = lazy(() =>
  import("./pages/Tasks")
);

const NotFound = lazy(() =>
  import("./pages/NotFound")
);

const EmployeeTaskDashboard = lazy(() =>
  import("./components/dashboard/EmployeeTaskDashboard")
);

// ==========================================
// APPLICATION ROUTES
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <Loader
            fullPage
            message="Loading workspace..."
            description="Please wait a moment."
          />
        }
      >
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Authenticated Routes */}
        <Route element={<ProtectedRoute />}>

          <Route path="/" element={<Dashboard />} />

          <Route path="/profile" element={<Profile />} />

          {/* Employee Routes */}
          <Route element={<EmployeeRoute />}>
            <Route
              path="/my-tasks"
              element={<EmployeeTaskDashboard />}
            />
          </Route>

          {/* Task Manager Routes */}
          <Route element={<ManagerRoute />}>
            <Route
              path="/tasks"
              element={<Tasks />}
            />
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="/employees"
              element={<Employees />}
            />
          </Route>

        </Route>

        {/* Not Found Route */}
        <Route path="*" element={<NotFound />} />

      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;