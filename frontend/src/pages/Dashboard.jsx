
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import MainLayout from "../components/layout/MainLayout";
import DashboardCard from "../components/dashboard/DashboardCard";
import StatusChart from "../components/dashboard/StatusChart";
import PriorityChart from "../components/dashboard/PriorityChart";
import EmployeeTaskDashboard from "../components/dashboard/EmployeeTaskDashboard";
import DashboardTaskModal from "../components/dashboard/DashboardTaskModal";
import TaskDetails from "../components/tasks/TaskDetails";

import { getDashboardStatus } from "../services/taskService";
import useAuth from "../hooks/useAuth";

import {
  FaTasks,
  FaCheckCircle,
  FaUsers,
  FaChartLine,
  FaCalendarAlt,
  FaExclamationCircle,
  FaRedo,
  FaClock,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";

const initialStats = {
  totalTasks: 0,
  totalUsers: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  highPriority: 0,
  mediumPriority: 0,
  lowPriority: 0,
  criticalPriority: 0,
};

function ManagementDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchDashboard = useCallback(
    () => getDashboardStatus(),
    []
  );

  // Fetch dashboard statistics
  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then((data) => {
        if (active) {
          setStats({
            ...initialStats,
            ...data.statistics,
          });

          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          console.error("Dashboard Error:", requestError);

          setError(
            requestError.response?.data?.message ||
              "Failed to load dashboard data"
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchDashboard, retryCount]);

  // Retry dashboard request
  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryCount((prev) => prev + 1);
  };

  // Open dashboard task popup
  const handleCardClick = (filter) => {
    setSelectedTask(null);
    setSelectedFilter(filter);
  };

  // Close dashboard task popup
  const handleClosePopup = () => {
    setSelectedFilter(null);
    setSelectedTask(null);
  };

  // View individual task details
  const handleViewTask = (task) => {
    setSelectedTask(task);
  };

  // Return to filtered task popup
  const handleCloseTaskDetails = () => {
    setSelectedTask(null);
  };

  // Refresh dashboard after task update
  const handleTaskUpdated = (updatedTask) => {
    setSelectedTask(updatedTask);
    setRetryCount((prev) => prev + 1);
  };

  // Completion percentage
  const completionRate =
    stats.totalTasks > 0
      ? (
          (stats.completed / stats.totalTasks) *
          100
        ).toFixed(1)
      : "0.0";

  // Current date
  const currentDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );

  // Status chart data
  const statusData = useMemo(
    () => [
      {
        name: "Pending",
        value: stats.pending,
      },
      {
        name: "In Progress",
        value: stats.inProgress,
      },
      {
        name: "Completed",
        value: stats.completed,
      },
    ],
    [stats]
  );

  // Priority chart data
  const priorityData = useMemo(
    () => [
      {
        name: "High",
        value: stats.highPriority,
      },
      {
        name: "Medium",
        value: stats.mediumPriority,
      },
      {
        name: "Low",
        value: stats.lowPriority,
      },
      {
        name: "Critical",
        value: stats.criticalPriority,
      },
    ],
    [stats]
  );

  return (
    <MainLayout>
      <div className="dashboard-container">

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="dashboard-heading">
            <span className="dashboard-eyebrow">
              WORKSPACE OVERVIEW
            </span>

            <h1 className="dashboard-title">
          Dashboard
        </h1>

            <p className="dashboard-subtitle">
              Welcome back, {user?.name || "User"}!
              Here's what's happening in your workspace.
            </p>
          </div>

          <div className="dashboard-date">
            <FaCalendarAlt aria-hidden="true" />
            <span>{currentDate}</span>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div
            className="dashboard-loading"
            role="status"
            aria-label="Loading dashboard"
            aria-busy="true"
          >
            <div className="dashboard-grid">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  className="dashboard-card-skeleton"
                  key={index}
                  aria-hidden="true"
                >
                  <div className="skeleton skeleton-icon" />
                  <div className="skeleton skeleton-label" />
                  <div className="skeleton skeleton-value" />
                </div>
              ))}
            </div>

            <div className="chart-container">
              <div className="skeleton chart-skeleton" />
              <div className="skeleton chart-skeleton" />
            </div>
          </div>
        ) : error ? (

          /* Error State */
          <div
            className="dashboard-error"
            role="alert"
          >
            <div className="dashboard-error-icon">
              <FaExclamationCircle />
            </div>

            <h2>Unable to load dashboard</h2>

            <p>{error}</p>

            <button
              type="button"
              className="dashboard-retry-btn"
              onClick={handleRetry}
            >
              <FaRedo />
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Statistics Cards */}
        <div className="dashboard-grid">

          <DashboardCard
            title="Total Tasks"
            value={stats.totalTasks}
            color="#4f46e5"
            icon={<FaTasks />}
            onClick={() => handleCardClick("all")}
          />

         <DashboardCard
            title="Pending"
            value={stats.pending}
            color="#d97706"
            icon={<MdPendingActions />}
            onClick={() => handleCardClick("pending")}
          />

         <DashboardCard
            title="In Progress"
            value={stats.inProgress}
            color="#2563eb"
            icon={<FaClock />}
            onClick={() => handleCardClick("in-progress")}
          />

         <DashboardCard
            title="Completed"
            value={stats.completed}
            color="#16a34a"
            icon={<FaCheckCircle />}
            onClick={() => handleCardClick("completed")}
          />

              {/* Admin and Manager Only */}
              {["admin", "manager"].includes(
                user?.role
              ) && (
            <DashboardCard
              title="Employees"
              value={stats.totalUsers}
              color="#9333ea"
              icon={<FaUsers />}
            />
          )}

              <DashboardCard
                title="Completion Rate"
                value={`${completionRate}%`}
                color="#0d9488"
                icon={<FaChartLine />}
          />

        </div>

            {/* Dashboard Charts */}
            <div className="dashboard-section-heading">
              <h2>Task Analytics</h2>

              <p>
                Monitor task status and priority distribution.
              </p>
            </div>

                     <div className="chart-container">
              <StatusChart data={statusData} />

              <PriorityChart data={priorityData} />
            </div>
          </>
        )}

        {/* Dashboard Task List Popup */}
        {selectedFilter !== null && !selectedTask && (
          <DashboardTaskModal
            filter={selectedFilter}
            onClose={handleClosePopup}
            onViewTask={handleViewTask}
          />
        )}

        {/* Individual Task Details Popup */}
        {selectedTask && (
          <TaskDetails
            key={selectedTask._id}
            task={selectedTask}
            onClose={handleCloseTaskDetails}
            onTaskUpdated={handleTaskUpdated}
          />
        )}

      </div>
    </MainLayout>
  );
}

// Role-based Dashboard
function Dashboard() {
  const { user } = useAuth();

  if (user?.role === "employee") {
    return <EmployeeTaskDashboard />;
  }

  return <ManagementDashboard />;
}

export default Dashboard;
