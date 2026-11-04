import React from "react";
import {
  FaEdit,
  FaTrash,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";
import { MdPendingActions } from "react-icons/md";
import useAuth from "../../hooks/useAuth";

function TaskRow({ task, onEdit, onDelete }) {
  const { user } = useAuth();

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="status-badge pending">
            <MdPendingActions />
            Pending
          </span>
        );

      case "in-progress":
        return (
          <span className="status-badge progress">
            <FaClock />
            In Progress
          </span>
        );

      case "completed":
        return (
          <span className="status-badge completed">
            <FaCheckCircle />
            Completed
          </span>
        );

      default:
        return (
          <span className="status-badge">
            {status || "-"}
          </span>
        );
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return (
          <span className="priority high">
            High
          </span>
        );

      case "medium":
        return (
          <span className="priority medium">
            Medium
          </span>
        );

      case "low":
        return (
          <span className="priority low">
            Low
          </span>
        );

      default:
        return (
          <span className="priority">
            {priority || "-"}
          </span>
        );
    }
  };

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

  return (
    <tr>
      {/* Title */}
      <td>{task.title || "-"}</td>

      {/* Assigned Employee */}
      <td>
        {task.assignedTo?.name || "Unassigned"}
      </td>

      {/* Priority */}
      <td>
        {getPriorityBadge(task.priority)}
      </td>

      {/* Status */}
      <td>
        {getStatusBadge(task.status)}
      </td>

      {/* Due Date */}
      <td>
        {formattedDueDate}
      </td>

      {/* Actions */}
      <td>
        {user?.role === "admin" && (
          <div className="action-buttons">
            <button
              type="button"
              className="edit-btn"
              onClick={() => onEdit(task)}
              aria-label={`Edit task ${task.title}`}
              title="Edit task"
            >
              <FaEdit />
            </button>

            <button
              type="button"
              className="delete-btn"
              onClick={() => onDelete(task._id)}
              aria-label={`Delete task ${task.title}`}
              title="Delete task"
            >
              <FaTrash />
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

export default React.memo(TaskRow);