
import { memo } from "react";

import {
  FaEdit,
  FaTrash,
  FaClock,
  FaCheckCircle,
  FaEye,
  FaPauseCircle,
  FaFlag,
  FaCalendarAlt,
  FaUser,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";
import useAuth from "../../hooks/useAuth";

// ==========================================
// Status Configuration
// ==========================================

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "pending",
    icon: MdPendingActions,
  },

  "in-progress": {
    label: "In Progress",
    className: "progress",
    icon: FaClock,
  },

  completed: {
    label: "Completed",
    className: "completed",
    icon: FaCheckCircle,
  },

  "on-hold": {
    label: "On Hold",
    className: "on-hold",
    icon: FaPauseCircle,
  },
};

// ==========================================
// Priority Configuration
// ==========================================

const PRIORITY_CONFIG = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

// ==========================================
// Employee Avatar Colors
// ==========================================

const AVATAR_COLORS = [
  "#4f46e5",
  "#2563eb",
  "#9333ea",
  "#0d9488",
  "#db2777",
  "#d97706",
];

// Generate employee initials
function getInitials(name) {
  if (!name?.trim()) return "";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// Generate consistent avatar color
function getAvatarColor(name = "") {
  let hash = 0;

  for (let index = 0; index < name.length; index++) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  }

  return AVATAR_COLORS[
    hash % AVATAR_COLORS.length
  ];
}

// ==========================================
// Task Row Component
// ==========================================

function TaskRow({
  task,
  onView,
  onEdit,
  onDelete,
}) {
  const { user } = useAuth();

  const canManageTasks = [
    "admin",
    "manager",
  ].includes(user?.role);

  const taskTitle = task.title || "Untitled Task";

  const employeeName =
    task.assignedTo?.name?.trim() || "";

  const employeeInitials =
    getInitials(employeeName);

  const avatarColor =
    getAvatarColor(employeeName);

  // ==========================================
  // Status Badge
  // ==========================================

  const renderStatusBadge = (status) => {
    const config = STATUS_CONFIG[status];

    if (!config) {
      return (
        <span className="task-status-badge">
          {status || "-"}
        </span>
      );
    }

    const StatusIcon = config.icon;

    return (
      <span
        className={`task-status-badge ${config.className}`}
      >
        <StatusIcon aria-hidden="true" />

        <span>{config.label}</span>
      </span>
    );
  };

  // ==========================================
  // Priority Badge
  // ==========================================

  const renderPriorityBadge = (priority) => {
    const label = PRIORITY_CONFIG[priority];

    return (
      <span
        className={`task-priority-badge ${
          label ? priority : ""
        }`}
      >
        <FaFlag aria-hidden="true" />

        <span>{label || priority || "-"}</span>
      </span>
    );
  };

  // ==========================================
  // Due Date
  // ==========================================

  const dueDate = task.dueDate
    ? new Date(task.dueDate)
    : null;

  const hasValidDueDate =
    dueDate !== null &&
    !Number.isNaN(dueDate.getTime());

  const formattedDueDate = hasValidDueDate
    ? dueDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const isOverdue =
    hasValidDueDate &&
    dueDate.getTime() < today.getTime() &&
    task.status !== "completed";

  // ==========================================
  // Render
  // ==========================================

  return (
    <tr className="task-table-row">

      {/* Task Title */}
      <td className="task-title-cell">
        <div className="task-title-content">
          <span
            className="task-name"
            title={taskTitle}
          >
            {taskTitle}
          </span>
        </div>
      </td>

      {/* Assigned Employee */}
      <td className="task-assignee-cell">
        <div className="task-assignee">

          <div
            className="task-assignee-avatar"
            style={{
              "--avatar-color": avatarColor,
            }}
            aria-hidden="true"
          >
            {employeeInitials || <FaUser />}
          </div>

          <span
            className="task-assignee-name"
            title={employeeName || "Unassigned"}
          >
            {employeeName || "Unassigned"}
          </span>
        </div>
      </td>

      {/* Priority */}
      <td className="task-priority-cell">
        {renderPriorityBadge(task.priority)}
      </td>

      {/* Status */}
      <td className="task-status-cell">
        {renderStatusBadge(task.status)}
      </td>

      {/* Due Date */}
      <td className="task-date-cell">
        <div
          className={`task-due-date ${
            isOverdue ? "overdue" : ""
          }`}
        >
          <div className="task-date-content">
            <FaCalendarAlt aria-hidden="true" />

            <span>{formattedDueDate}</span>
          </div>

          {isOverdue && (
            <span className="task-overdue-label">
              Overdue
            </span>
          )}
        </div>
      </td>

      {/* Actions */}
      <td className="task-actions-cell">
        <div className="task-action-buttons">

          {/* View Task */}
          {typeof onView === "function" && (
            <button
              type="button"
              className="task-action-btn task-view-btn"
              onClick={() => onView(task)}
              aria-label={`View task ${taskTitle}`}
              title="View task details"
            >
              <FaEye aria-hidden="true" />
            </button>
          )}

          {/* Edit Task */}
          {canManageTasks &&
            typeof onEdit === "function" && (
              <button
                type="button"
                className="task-action-btn task-edit-btn"
                onClick={() => onEdit(task)}
                aria-label={`Edit task ${taskTitle}`}
                title="Edit task"
              >
                <FaEdit aria-hidden="true" />
              </button>
            )}

          {/* Delete Task */}
          {canManageTasks &&
            typeof onDelete === "function" && (
              <button
                type="button"
                className="task-action-btn task-delete-btn"
                onClick={() => onDelete(task._id)}
                aria-label={`Delete task ${taskTitle}`}
                title="Delete task"
              >
                <FaTrash aria-hidden="true" />
              </button>
            )}
        </div>
      </td>
    </tr>
  );
}

export default memo(TaskRow);
