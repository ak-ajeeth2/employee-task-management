
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaChartLine,
  FaCalendarAlt,
  FaClipboardList,
  FaRedo,
  FaExclamationCircle,
  FaSearch,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";
import { toast } from "react-toastify";

import DashboardCard from "./DashboardCard";
import MainLayout from "../layout/MainLayout";
import TaskDetails from "../tasks/TaskDetails";
import TaskFilters from "../tasks/TaskFilters";
import TaskTable from "../tasks/TaskTable";

import useAuth from "../../hooks/useAuth";

import {
  getDashboardStatus,
  getMyTasks,
} from "../../services/taskService";

const initialStats = {
  totalTasks: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
};

const initialFilters = {
  search: "",
  status: "",
  priority: "",
  sortBy: "dueDate",
  sortOrder: "asc",
};

function EmployeeTaskDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedTask, setSelectedTask] = useState(null);

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [tasksError, setTasksError] = useState("");

  const [statsRetry, setStatsRetry] = useState(0);
  const [tasksRetry, setTasksRetry] = useState(0);

  // Fetch assigned tasks
  const fetchTasks = useCallback(
    (signal) =>
      getMyTasks(
        {
        ...filters,
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        },
        signal
      ),
    [filters]
  );

  // Fetch dashboard statistics
  useEffect(() => {
    let active = true;

    getDashboardStatus()
      .then((data) => {
        if (active) {
          setStats({
            ...initialStats,
            ...data.statistics,
          });

          setStatsError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setStatsError(
            requestError.response?.data?.message ||
              "Failed to load dashboard statistics"
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingStats(false);
        }
      });

    return () => {
      active = false;
    };
  }, [statsRetry]);

  // Fetch employee tasks
  useEffect(() => {
    if (user?.role !== "employee") {
      return undefined;
    }

    let active = true;

    const controller = new AbortController();

    fetchTasks(controller.signal)
      .then((data) => {
        if (active) {
          setTasks(data.tasks || []);
          setTasksError("");
        }
      })
      .catch((requestError) => {
        if (
          active &&
          requestError.code !== "ERR_CANCELED"
        ) {
          setTasksError(
            requestError.response?.data?.message ||
              "Failed to load your assigned tasks"
          );

          setTasks([]);
        }
      })
      .finally(() => {
        if (
          active &&
          !controller.signal.aborted
        ) {
          setLoadingTasks(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, fetchTasks, tasksRetry]);

  // Retry statistics
  const handleStatsRetry = () => {
    setLoadingStats(true);
    setStatsError("");
    setStatsRetry((prev) => prev + 1);
  };

  // Retry tasks
  const handleTasksRetry = () => {
    setLoadingTasks(true);
    setTasksError("");
    setTasksRetry((prev) => prev + 1);
  };

  // Refresh task and dashboard statistics
  const handleTaskUpdated = (updatedTask) => {
    setSelectedTask(updatedTask);

    setTasks((current) =>
      current.map((task) =>
        task._id === updatedTask._id
          ? updatedTask
          : task
      )
    );

    getDashboardStatus()
      .then((data) => {
        setStats({
          ...initialStats,
          ...data.statistics,
        });

        setStatsError("");
      })
      .catch((requestError) => {
        toast.error(
          requestError.response?.data?.message ||
            "Could not refresh dashboard statistics"
        );
      });
  };

  // Update filters
  const handleFilterChange = (nextFilters) => {
    setLoadingTasks(true);
    setTasksError("");
    setFilters(nextFilters);
    setTasksRetry((prev) => prev + 1);
  };

  // Clear filters
  const clearFilters = () => {
    handleFilterChange(initialFilters);
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.priority
  );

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

  return (
    <MainLayout>
      <div className="dashboard-container employee-task-dashboard">

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div className="dashboard-heading">
            <span className="dashboard-eyebrow">
              PERSONAL WORKSPACE
            </span>

            <h1 className="dashboard-title">
              My Task Dashboard
            </h1>

            <p className="dashboard-subtitle">
              Welcome back, {user?.name || "User"}!
              Manage your tasks and track your progress.
            </p>
          </div>

          <div className="dashboard-date">
            <FaCalendarAlt aria-hidden="true" />
            <span>{currentDate}</span>
          </div>
        </div>

        {/* Dashboard Statistics */}
        {loadingStats ? (
          <div
            className="dashboard-grid"
            role="status"
            aria-label="Loading dashboard statistics"
            aria-busy="true"
          >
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
        ) : statsError ? (
          <div
            className="dashboard-error"
            role="alert"
          >
            <div className="dashboard-error-icon">
              <FaExclamationCircle />
            </div>

            <h3>Unable to load statistics</h3>

            <p>{statsError}</p>

              <button
                type="button"
              className="dashboard-retry-btn"
              onClick={handleStatsRetry}
              >
              <FaRedo />
              Try Again
            </button>
          </div>
        ) : (
        <div className="dashboard-grid">

          <DashboardCard
              title="Assigned Tasks"
              value={stats.totalTasks}
              color="#4f46e5"
            icon={<FaTasks />}
          />

          <DashboardCard
            title="Pending"
              value={stats.pending}
              color="#d97706"
            icon={<MdPendingActions />}
          />

          <DashboardCard
            title="In Progress"
              value={stats.inProgress}
              color="#2563eb"
            icon={<FaClock />}
          />

          <DashboardCard
            title="Completed"
              value={stats.completed}
            color="#16a34a"
            icon={<FaCheckCircle />}
          />

          <DashboardCard
            title="Overdue"
              value={stats.overdue}
            color="#dc2626"
            icon={<FaExclamationTriangle />}
          />

            <DashboardCard
              title="Completion Rate"
              value={`${completionRate}%`}
              color="#0d9488"
              icon={<FaChartLine />}
            />

          </div>
        )}

        {/* Assigned Tasks Section */}
        <section className="employee-task-section">

          <div className="employee-task-section-header">
            <div className="dashboard-section-heading">
              <h2>Assigned Tasks</h2>

              <p>
                View and manage your assigned work.
              </p>
        </div>

            {!loadingTasks && !tasksError && (
              <span className="employee-task-count">
                {tasks.length}
                {" "}
                {tasks.length === 1 ? "Task" : "Tasks"}
              </span>
            )}
          </div>

          {/* Task Filters */}
          <div className="employee-task-filters">
        <TaskFilters
          filters={filters}
              onChange={handleFilterChange}
          onClear={clearFilters}
        />
          </div>

          {/* Task Loading State */}
          {loadingTasks ? (
            <div
              className="employee-task-loading"
              role="status"
              aria-label="Loading assigned tasks"
              aria-busy="true"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  className="employee-task-skeleton-row"
                  key={index}
                  aria-hidden="true"
                >
                  <div className="skeleton task-skeleton-title" />
                  <div className="skeleton task-skeleton-badge" />
                  <div className="skeleton task-skeleton-badge" />
                </div>
              ))}
            </div>
          ) : tasksError ? (

            /* Task Error State */
            <div
              className="dashboard-error"
              role="alert"
            >
              <div className="dashboard-error-icon">
                <FaExclamationCircle />
              </div>

              <h3>Unable to load tasks</h3>

              <p>{tasksError}</p>

              <button
                type="button"
                className="dashboard-retry-btn"
                onClick={handleTasksRetry}
              >
                <FaRedo />
                Try Again
              </button>
            </div>
        ) : tasks.length === 0 ? (

            /* Empty State */
            <div className="employee-task-empty">
              <div className="employee-task-empty-icon">
                {hasActiveFilters ? (
                  <FaSearch />
                ) : (
                  <FaClipboardList />
                )}
              </div>

              <h3>
                {hasActiveFilters
                  ? "No matching tasks"
                  : "No assigned tasks"}
              </h3>

              <p>
                {hasActiveFilters
                  ? "Try changing or clearing your filters."
                  : "Your assigned tasks will appear here."}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="dashboard-retry-btn"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              )}
          </div>
        ) : (

            /* Task Table */
          <div className="task-table-container">
            <TaskTable
              tasks={tasks}
              onView={setSelectedTask}
            />
          </div>
        )}
        </section>
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <TaskDetails
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onTaskUpdated={handleTaskUpdated}
        />
      )}
    </MainLayout>
  );
}

export default EmployeeTaskDashboard;
