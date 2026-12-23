
import { useEffect, useId, useState } from "react";

import {
  FaUsers,
  FaUser,
  FaCalendarAlt,
  FaAlignLeft,
  FaStickyNote,
  FaFlag,
  FaClock,
  FaCheckCircle,
  FaPauseCircle,
  FaSyncAlt,
  FaComments,
  FaPaperPlane,
  FaSpinner,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";
import { toast } from "react-toastify";

import useAuth from "../../hooks/useAuth";

import {
  addTaskComment,
  getTaskById,
  updateTaskStatus,
} from "../../services/taskService";

import TaskModal from "./TaskModal";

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
// Helper Functions
// ==========================================

const formatDate = (value) => {
  if (!value) {
    return "Not set";
  }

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

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
};

// ==========================================
// Avatar Component
// ==========================================

function TaskDetailsAvatar({ name }) {
  return (
    <div
      className="task-details-avatar"
      aria-hidden="true"
    >
      {getInitials(name) || <FaUser />}
    </div>
  );
}

// ==========================================
// Section Heading
// ==========================================

function SectionHeading({ icon, title }) {
  return (
    <div className="task-details-section-heading">
      <span
        className="task-details-section-icon"
        aria-hidden="true"
      >
        {icon}
      </span>

      <h3>{title}</h3>
    </div>
  );
}

// ==========================================
// Task Details Component
// ==========================================

function TaskDetails({
  task: initialTask,
  onClose,
  onTaskUpdated,
}) {
  const { user } = useAuth();

  const detailsId = useId();

  const [task, setTask] = useState(initialTask);
  const [loading, setLoading] = useState(true);

  const [savingStatus, setSavingStatus] =
    useState(false);

  const [savingComment, setSavingComment] =
    useState(false);

  const [status, setStatus] = useState(
    initialTask.status
  );

  const [comment, setComment] = useState("");

  // ==========================================
  // Fetch Task Details
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchTask = async () => {
      try {
        const data = await getTaskById(
          initialTask._id
        );

        if (active) {
          setTask(data.task);
          setStatus(data.task.status);
        }
      } catch (error) {
        if (active) {
          toast.error(
            error.response?.data?.message ||
              "Failed to load task details"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTask();

    return () => {
      active = false;
    };
  }, [initialTask._id]);

  // ==========================================
  // Update Task Status
  // ==========================================

  const handleStatusUpdate = async () => {
    if (
      savingStatus ||
      savingComment ||
      status === task.status
    ) {
      return;
    }

    setSavingStatus(true);

    try {
      const data = await updateTaskStatus(
        task._id,
        status
      );

      setTask(data.task);

      setStatus(data.task.status);

      onTaskUpdated?.(data.task);

      toast.success(
        data.message || "Task status updated"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update task status"
      );
    } finally {
      setSavingStatus(false);
    }
  };

  // ==========================================
  // Add Comment
  // ==========================================

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (
      !comment.trim() ||
      savingComment ||
      savingStatus
    ) {
      return;
    }

    setSavingComment(true);

    try {
      const data = await addTaskComment(
        task._id,
        comment.trim()
      );

      setTask(data.task);

      onTaskUpdated?.(data.task);

      setComment("");

      toast.success(
        data.message || "Comment added"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to add comment"
      );
    } finally {
      setSavingComment(false);
    }
  };

  // ==========================================
  // Employee Permissions
  // ==========================================

  const isAssignedEmployee =
    user?.role === "employee" &&
    (task.assignedTo?._id || task.assignedTo) ===
      (user.id || user._id);

  const isSaving =
    savingStatus || savingComment;

  // ==========================================
  // Task Information
  // ==========================================

  const assignedEmployee =
    task.assignedTo?.name || "Employee";

  const assignedBy =
    task.assignedBy?.name || "Not recorded";

  const comments = task.comments || [];

  const statusConfig =
    STATUS_CONFIG[task.status];

  const StatusIcon = statusConfig?.icon;

  const priorityLabel =
    PRIORITY_CONFIG[task.priority];

  // ==========================================
  // Render
  // ==========================================

  return (
    <TaskModal
      title="Task Details"
      task={task}
      onClose={onClose}
    >
      {loading ? (

        /* Loading Skeleton */
        <div
          className="task-details-loading"
          role="status"
          aria-label="Loading task details"
          aria-busy="true"
        >
          <div className="skeleton task-details-skeleton-title" />

          <div className="task-details-skeleton-grid">
            {Array.from(
              { length: 4 },
              (_, index) => (
                <div
                  key={index}
                  className="skeleton task-details-skeleton-card"
                  aria-hidden="true"
                />
              )
            )}
          </div>

          <div className="skeleton task-details-skeleton-description" />

          <div className="skeleton task-details-skeleton-description" />
        </div>

      ) : (

        <div className="task-details">

          {/* =================================
              Task Overview
          ================================= */}

          <section className="task-details-overview">

            <span className="task-details-eyebrow">
              TASK OVERVIEW
            </span>

            <h3 className="task-details-task-title">
              {task.title || "Untitled Task"}
            </h3>

            <div className="task-details-badges">

              <span
                className={`task-status-badge ${
                  statusConfig?.className || ""
                }`}
              >
                {StatusIcon && (
                  <StatusIcon aria-hidden="true" />
                )}

                <span>
                  {statusConfig?.label ||
                    task.status ||
                    "-"}
                </span>
              </span>

              <span
                className={`task-priority-badge ${
                  priorityLabel
                    ? task.priority
                    : ""
                }`}
              >
                <FaFlag aria-hidden="true" />

                <span>
                  {priorityLabel
                    ? `${priorityLabel} Priority`
                    : task.priority || "-"}
                </span>
              </span>

            </div>
          </section>

          {/* =================================
              Assignment Details
          ================================= */}

          <section className="task-details-section">

            <SectionHeading
              icon={<FaUsers />}
              title="Assignment Details"
            />

            <dl className="task-details-grid">

              <div className="task-details-info-card">

                <dt>Assigned Employee</dt>

                <dd className="task-details-person">

                  <TaskDetailsAvatar
                    name={assignedEmployee}
                  />

                  <span>{assignedEmployee}</span>

                </dd>
              </div>

              <div className="task-details-info-card">

                <dt>Assigned By</dt>

                <dd className="task-details-person">

                  <TaskDetailsAvatar
                    name={assignedBy}
                  />

                  <span>{assignedBy}</span>

                </dd>
              </div>

            </dl>
          </section>

          {/* =================================
              Task Schedule
          ================================= */}

          <section className="task-details-section">

            <SectionHeading
              icon={<FaCalendarAlt />}
              title="Task Schedule"
            />

            <dl className="task-details-grid">

              <div className="task-details-info-card">

                <dt>Start Date</dt>

                <dd className="task-details-date">

                  <FaCalendarAlt aria-hidden="true" />

                  <span>
                    {formatDate(task.startDate)}
                  </span>

                </dd>
              </div>

              <div className="task-details-info-card">

                <dt>Due Date</dt>

                <dd className="task-details-date">

                  <FaCalendarAlt aria-hidden="true" />

                  <span>
                    {formatDate(task.dueDate)}
                  </span>

                </dd>
              </div>

            </dl>
          </section>

          {/* =================================
              Description
          ================================= */}

          <section className="task-details-section">

            <SectionHeading
              icon={<FaAlignLeft />}
              title="Description"
            />

            <div className="task-details-description">

              <p>
                {task.description ||
                  "No description provided."}
              </p>

            </div>
          </section>

          {/* =================================
              Additional Notes
          ================================= */}

          {task.notes && (
            <section className="task-details-section">

              <SectionHeading
                icon={<FaStickyNote />}
                title="Additional Notes"
              />

              <div className="task-details-notes">

                <p>{task.notes}</p>

              </div>

            </section>
          )}

          {/* =================================
              Employee Status Update
          ================================= */}

          {isAssignedEmployee && (
            <section className="task-progress-form">

              <SectionHeading
                icon={<FaSyncAlt />}
                title="Update Your Status"
              />

              <p className="task-progress-description">
                Keep your team informed about your
                current task progress.
              </p>

              <label
                className="task-form-label"
                htmlFor={`${detailsId}-status`}
              >
                Task Status
              </label>

              <div className="task-progress-controls">

                <select
                  id={`${detailsId}-status`}
                  className="task-form-select"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value)
                  }
                  disabled={isSaving}
                >
                  <option value="pending">
                    Pending
                  </option>

                  <option value="in-progress">
                    In Progress
                  </option>

                  <option value="completed">
                    Completed
                  </option>

                  <option value="on-hold">
                    On Hold
                  </option>
                </select>

                <button
                  type="button"
                  className="task-progress-submit-btn"
                  onClick={handleStatusUpdate}
                  disabled={
                    isSaving ||
                    status === task.status
                  }
                >
                  {savingStatus ? (
                    <FaSpinner
                      className="task-form-spinner"
                      aria-hidden="true"
                    />
                  ) : (
                    <FaSyncAlt aria-hidden="true" />
                  )}

                  <span>
                    {savingStatus
                      ? "Saving..."
                      : "Update Status"}
                  </span>

                </button>
              </div>
            </section>
          )}

          {/* =================================
              Progress Notes and Comments
          ================================= */}

          <section
            className="task-comments"
            aria-labelledby={`${detailsId}-comments-title`}
          >

            <div className="task-comments-header">

              <div className="task-details-section-heading">

                <span
                  className="task-details-section-icon"
                  aria-hidden="true"
                >
                  <FaComments />
                </span>

                <h3 id={`${detailsId}-comments-title`}>
                  Progress Notes &amp; Comments
                </h3>

              </div>

              <span className="task-comments-count">
                {comments.length}{" "}
                {comments.length === 1
                  ? "Comment"
                  : "Comments"}
              </span>

            </div>

            {/* Comment Form */}
            <form
              className="task-comment-form"
              onSubmit={handleCommentSubmit}
              aria-busy={savingComment}
            >

              <label
                className="task-form-label"
                htmlFor={`${detailsId}-comment`}
              >
                Add a Comment
              </label>

              <textarea
                id={`${detailsId}-comment`}
                className="task-form-textarea"
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                maxLength={1000}
                rows={3}
                placeholder="Share a progress update or add a comment..."
                disabled={isSaving}
                aria-describedby={`${detailsId}-comment-count`}
              />

              <div className="task-comment-form-footer">

                <small
                  id={`${detailsId}-comment-count`}
                  className="task-character-count"
                >
                  {comment.length} / 1000
                </small>

                <button
                  type="submit"
                  className="task-comment-submit-btn"
                  disabled={
                    isSaving || !comment.trim()
                  }
                >
                  {savingComment ? (
                    <FaSpinner
                      className="task-form-spinner"
                      aria-hidden="true"
                    />
                  ) : (
                    <FaPaperPlane aria-hidden="true" />
                  )}

                  <span>
                    {savingComment
                      ? "Adding..."
                      : "Add Comment"}
                  </span>

                </button>
              </div>
            </form>

            {/* Comment List */}
            {comments.length > 0 ? (

              <ul className="task-comment-list">

                {comments.map((item) => {

                  const commentAuthor =
                    item.user?.name || "User";

                  return (
                    <li
                      className="task-comment-card"
                      key={
                        item._id ||
                        `${item.createdAt}-${item.text}`
                      }
                    >

                      <div className="task-comment-header">

                        <TaskDetailsAvatar
                          name={commentAuthor}
                        />

                        <div className="task-comment-meta">

                          <strong>
                            {commentAuthor}
                          </strong>

                          <time dateTime={item.createdAt}>
                            {formatDate(item.createdAt)}
                          </time>

                        </div>
                      </div>

                      <p className="task-comment-text">
                        {item.text}
                      </p>

                    </li>
                  );
                })}

              </ul>

            ) : (

              /* Empty Comment State */
              <div className="task-comments-empty">

                <div className="task-comments-empty-icon">
                  <FaComments aria-hidden="true" />
                </div>

                <h4>No comments yet</h4>

                <p>
                  Be the first to share a progress
                  update or start a conversation.
                </p>

              </div>
            )}

          </section>
        </div>
      )}
    </TaskModal>
  );
}

export default TaskDetails;
