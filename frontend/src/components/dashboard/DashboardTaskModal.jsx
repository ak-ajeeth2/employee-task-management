
import { useEffect, useState } from "react";

import {
  FaTasks,
  FaUser,
  FaCalendarAlt,
  FaEye,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaRedo,
  FaClipboardList,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";

import TaskModal from "../tasks/TaskModal";
import Loader from "../common/Loader";

import {
  getAllTasks,
  getMyTasks,
} from "../../services/taskService";

const FILTER_CONFIG = {
  all: {
    title: "All Tasks",
    subtitle: "View all tasks in your workspace.",
    color: "#4f46e5",
    icon: FaTasks,
  },

  pending: {
    title: "Pending Tasks",
    subtitle: "View tasks awaiting progress.",
    color: "#d97706",
    icon: MdPendingActions,
  },

  "in-progress": {
    title: "In Progress Tasks",
    subtitle: "View tasks currently in progress.",
    color: "#2563eb",
    icon: FaClock,
  },

  completed: {
    title: "Completed Tasks",
    subtitle: "View successfully completed tasks.",
    color: "#16a34a",
    icon: FaCheckCircle,
  },
};

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "pending",
  },

  "in-progress": {
    label: "In Progress",
    className: "progress",
  },

  completed: {
    label: "Completed",
    className: "completed",
  },

  "on-hold": {
    label: "On Hold",
    className: "on-hold",
  },
};

const PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const formatDate = (value) => {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function DashboardTaskModal({
  filter = "all",
  onClose,
  onViewTask,
  employeeOnly = false,
}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const config =
    FILTER_CONFIG[filter] || FILTER_CONFIG.all;

  const SummaryIcon = config.icon;

  // ==========================================
  // Fetch Filtered Tasks
  // ==========================================

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    const fetchTasks = async () => {
      setLoading(true);
      setError("");

      try {
        const params = {
          sortBy: "dueDate",
          sortOrder: "asc",
        };

        if (filter !== "all") {
          params.status = filter;
        }

        const fetchMethod = employeeOnly
          ? getMyTasks
          : getAllTasks;

        const data = await fetchMethod(
          params,
          controller.signal
        );

        if (!active) return;

        const records = Array.isArray(data)
          ? data
          : data?.tasks;

        if (!Array.isArray(records)) {
          throw new Error(
            "Unexpected task response format."
          );
        }

        const filteredTasks =
          filter === "all"
            ? records
            : records.filter(
                (task) => task.status === filter
              );

        setTasks(filteredTasks);
      } catch (requestError) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setTasks([]);

        setError(
          requestError.response?.data?.message ||
            requestError.message ||
            "Failed to load tasks."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTasks();

    return () => {
      active = false;
      controller.abort();
    };
  }, [filter, employeeOnly, retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryCount((previous) => previous + 1);
  };

  return (
    <TaskModal
      title={config.title}
      subtitle={config.subtitle}
      onClose={onClose}
    >
      <div className="dashboard-task-modal">

        {/* Loading State */}
        {loading ? (
          <Loader
            message="Loading tasks..."
            description="Fetching task information."
          />
        ) : error ? (

          /* Error State */
          <div
            className="dashboard-popup-empty"
            role="alert"
          >
            <div className="dashboard-popup-error-icon">
              <FaExclamationCircle />
            </div>

            <h3>Unable to load tasks</h3>

            <p>{error}</p>

            <button
              type="button"
              className="dashboard-retry-btn"
              onClick={handleRetry}
            >
              <FaRedo aria-hidden="true" />
              Try Again
            </button>
          </div>

        ) : (
          <>
            {/* Summary Card */}
            <div
              className="dashboard-popup-summary"
              style={{
                "--popup-accent": config.color,
              }}
            >
              <div>
                <p>{config.title}</p>

                <h3>{tasks.length}</h3>

                <span>
                  {tasks.length === 1
                    ? "Task found"
                    : "Tasks found"}
                </span>
              </div>

              <div
                className="dashboard-popup-summary-icon"
                aria-hidden="true"
              >
                <SummaryIcon />
              </div>
            </div>

            {/* Task List */}
            {tasks.length > 0 ? (
              <ul className="dashboard-popup-list">
                {tasks.map((task) => {
                  const statusConfig =
                    STATUS_CONFIG[task.status];

                  return (
                    <li
                      key={task._id}
                      className="dashboard-popup-task"
                    >
                      <div className="dashboard-popup-task-header">

                        <div
                          className="dashboard-popup-task-icon"
                          aria-hidden="true"
                        >
                          <FaClipboardList />
                        </div>

                        <div className="dashboard-popup-task-info">
                          <h4>
                            {task.title || "Untitled Task"}
                          </h4>

                          <p>
                            <FaUser aria-hidden="true" />

                            <span>
                              {task.assignedTo?.name ||
                                "Employee not available"}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          className="dashboard-popup-view-btn"
                          onClick={() =>
                            onViewTask(task)
                          }
                          aria-label={`View ${task.title || "task"}`}
                          title="View task details"
                        >
                          <FaEye aria-hidden="true" />
                        </button>

                      </div>

                      <div className="dashboard-popup-task-footer">

                        <div className="dashboard-popup-badges">

                          <span
                            className={`task-priority-badge ${
                              PRIORITY_LABELS[task.priority]
                                ? task.priority
                                : ""
                            }`}
                          >
                            {PRIORITY_LABELS[task.priority] ||
                              task.priority ||
                              "Not set"}
                          </span>

                          <span
                            className={`task-status-badge ${
                              statusConfig?.className || ""
                            }`}
                          >
                            {statusConfig?.label ||
                              task.status ||
                              "Not set"}
                          </span>

                        </div>

                        <span className="dashboard-popup-due-date">
                          <FaCalendarAlt aria-hidden="true" />

                          {formatDate(task.dueDate)}
                        </span>

                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (

              /* Empty State */
              <div className="dashboard-popup-empty">

                <div className="dashboard-popup-empty-icon">
                  <FaClipboardList aria-hidden="true" />
                </div>

                <h3>No tasks found</h3>

                <p>
                  There are currently no tasks
                  matching this status.
                </p>

              </div>
            )}

            {/* Footer */}
            <div className="dashboard-popup-footer">
              <p>
                Showing {tasks.length}{" "}
                {tasks.length === 1 ? "task" : "tasks"}
              </p>

              <button
                type="button"
                className="dashboard-popup-close-btn"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </TaskModal>
  );
}

export default DashboardTaskModal;
