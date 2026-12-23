
import { useEffect, useId, useState } from "react";

import {
  FaClipboardList,
  FaUsers,
  FaCalendarAlt,
  FaStickyNote,
  FaPlus,
  FaSave,
  FaInfoCircle,
} from "react-icons/fa";

import { getAllUsers } from "../../services/userService";
import { createTask, updateTask,} from "../../services/taskService";
import { toast } from "react-toastify";
import Button from "../common/Button";

// ==========================================
// Initial Form
// ==========================================

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "medium",
  status: "pending",
  startDate: "",
  dueDate: "",
  notes: "",
};

const getTaskForm = (task) =>
  task
    ? {
        title: task.title || "",
        description: task.description || "",

        assignedTo:
          task.assignedTo?._id ||
          (typeof task.assignedTo === "string"
            ? task.assignedTo
            : ""),

        priority: task.priority || "medium",
        status: task.status || "pending",

        startDate: task.startDate
          ? task.startDate.split("T")[0]
          : "",

        dueDate: task.dueDate
          ? task.dueDate.split("T")[0]
          : "",

        notes: task.notes || "",
      }
    : initialForm;

// ==========================================
// Task Form Component
// ==========================================

function TaskForm({
  task,
  onTaskCreated,
  clearSelectedTask,
}) {
  const formId = useId();

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState(
    () => getTaskForm(task)
  );

  // ==========================================
  // Fetch Employees
  // ==========================================

  useEffect(() => {
    let active = true;

    getAllUsers()
      .then((data) => {
        if (active) {
          setUsers(data.users || []);
        }
      })
      .catch((error) => {
        console.error("Fetch users error:", error);

        toast.error(
          error.response?.data?.message ||
            "Failed to load employees"
        );
      })
      .finally(() => {
        if (active) {
          setLoadingUsers(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const employees = users.filter(
    (user) => user.role === "employee"
  );

  // ==========================================
  // Handle Input Changes
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // Form Validation
  // ==========================================

  const validateForm = () => {
    const title = formData.title.trim();
    const description = formData.description.trim();

    if (!title) {
      toast.error("Task title is required");
      return false;
    }

    if (title.length < 3) {
      toast.error(
        "Task title must be at least 3 characters"
      );
      return false;
    }

    if (!description) {
      toast.error("Task description is required");
      return false;
    }

    if (description.length < 5) {
      toast.error(
        "Task description must be at least 5 characters"
      );
      return false;
    }

    if (!formData.assignedTo) {
      toast.error("Please select an employee");
      return false;
    }

    if (!formData.dueDate) {
      toast.error("Please select a due date");
      return false;
    }

    if (
      formData.startDate &&
      new Date(formData.startDate) >
        new Date(formData.dueDate)
    ) {
      toast.error(
        "Start date cannot be after the due date"
      );
      return false;
    }

    const allowedPriorities = [
      "low",
      "medium",
      "high",
      "critical",
    ];

    if (!allowedPriorities.includes(formData.priority)) {
      toast.error("Invalid priority");
      return false;
    }

    const allowedStatuses = [
      "pending",
      "in-progress",
      "completed",
      "on-hold",
    ];

    if (!allowedStatuses.includes(formData.status)) {
      toast.error("Invalid task status");
      return false;
    }

    return true;
  };

  // ==========================================
  // Create / Update Task
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignedTo: formData.assignedTo,
        priority: formData.priority,
        status: formData.status,
        startDate: formData.startDate || null,
        dueDate: formData.dueDate,
        notes: formData.notes.trim(),
      };

      if (task) {
        const data = await updateTask(
          task._id,
          payload
        );

        toast.success(
          data.message || "Task updated successfully"
        );
      } else {
        const data = await createTask(payload);

        toast.success(
          data.message || "Task created successfully"
        );
      }

      // Reset Form
      setFormData(initialForm);

      // Clear Selected Task
      clearSelectedTask();

      // Refresh Task List and Close Modal
      onTaskCreated();
    } catch (error) {
      console.error("Save task error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to save task"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // Render
  // ==========================================

  return (
    <form
      className="task-form"
      onSubmit={handleSubmit}
      aria-busy={saving}
      noValidate
    >
      <div className="task-form-body">

        {/* =================================
            Task Information
        ================================= */}

        <section className="task-form-section">

          <div className="task-form-section-header">
            <div className="task-form-section-icon">
              <FaClipboardList aria-hidden="true" />
            </div>

            <div>
              <h3>Task Information</h3>

              <p>
                Provide the basic details of the task.
              </p>
            </div>
          </div>

          {/* Task Title */}
          <div className="task-form-field">

            <label htmlFor={`${formId}-title`}>
              Task Title

              <span className="task-required">
                *
              </span>
            </label>

            <input
              id={`${formId}-title`}
              className="task-form-input"
              type="text"
              name="title"
              placeholder="Enter a descriptive task title"
              value={formData.title}
              onChange={handleChange}
              maxLength={100}
              disabled={saving}
              aria-describedby={`${formId}-title-count`}
              required
            />

            <div className="task-form-field-footer">

              <small className="task-form-hint">
                Minimum 3 characters
              </small>

              <small
                id={`${formId}-title-count`}
                className="task-character-count"
              >
                {formData.title.length} / 100
              </small>

            </div>
          </div>

          {/* Description */}
          <div className="task-form-field">

            <label htmlFor={`${formId}-description`}>
              Description

              <span className="task-required">
                *
              </span>
            </label>

            <textarea
              id={`${formId}-description`}
              className="task-form-textarea"
              name="description"
              placeholder="Describe the task and expected outcome..."
              value={formData.description}
              onChange={handleChange}
              maxLength={500}
              rows={4}
              disabled={saving}
              aria-describedby={`${formId}-description-count`}
              required
            />

            <div className="task-form-field-footer">

              <small className="task-form-hint">
                Minimum 5 characters
              </small>

              <small
                id={`${formId}-description-count`}
                className="task-character-count"
              >
                {formData.description.length} / 500
              </small>

            </div>
          </div>

        </section>

        {/* =================================
            Assignment and Priority
        ================================= */}

        <section className="task-form-section">

          <div className="task-form-section-header">

            <div className="task-form-section-icon">
              <FaUsers aria-hidden="true" />
            </div>

            <div>
              <h3>Assignment &amp; Priority</h3>

              <p>
                Assign responsibility and set task priority.
              </p>
            </div>

          </div>

          {/* Assigned Employee */}
          <div className="task-form-field">

            <label htmlFor={`${formId}-employee`}>
              Assign Employee

              <span className="task-required">
                *
              </span>
            </label>

            <select
              id={`${formId}-employee`}
              className="task-form-select"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              disabled={loadingUsers || saving}
              required
            >
              <option value="">
                {loadingUsers
                  ? "Loading employees..."
                  : "Select Employee"}
              </option>

              {employees.map((employee) => (
                <option
                  key={employee._id}
                  value={employee._id}
                >
                  {employee.name}
                </option>
              ))}
            </select>

            {!loadingUsers &&
              employees.length === 0 && (
                <div className="task-form-notice">
                  <FaInfoCircle aria-hidden="true" />

                  <span>
                    No employees available.
                  </span>
                </div>
              )}

          </div>

          <div className="task-form-grid">

            {/* Priority */}
            <div className="task-form-field">

              <label htmlFor={`${formId}-priority`}>
                Priority
              </label>

              <select
                id={`${formId}-priority`}
                className="task-form-select"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={saving}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

            </div>

            {/* Status */}
            <div className="task-form-field">

              <label htmlFor={`${formId}-status`}>
                Status
              </label>

              <select
                id={`${formId}-status`}
                className="task-form-select"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={saving}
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

            </div>

          </div>
        </section>

        {/* =================================
            Task Schedule
        ================================= */}

        <section className="task-form-section">

          <div className="task-form-section-header">

            <div className="task-form-section-icon">
              <FaCalendarAlt aria-hidden="true" />
            </div>

            <div>
              <h3>Task Schedule</h3>

              <p>
                Set the task timeline and deadline.
              </p>
            </div>

          </div>

          <div className="task-form-grid">

            {/* Start Date */}
            <div className="task-form-field">

              <label htmlFor={`${formId}-start-date`}>
                Start Date

                <span className="task-optional">
                  Optional
                </span>
              </label>

              <input
                id={`${formId}-start-date`}
                className="task-form-input"
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                max={formData.dueDate || undefined}
                disabled={saving}
              />

            </div>

            {/* Due Date */}
            <div className="task-form-field">

              <label htmlFor={`${formId}-due-date`}>
                Due Date

                <span className="task-required">
                  *
                </span>
              </label>

              <input
                id={`${formId}-due-date`}
                className="task-form-input"
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                min={formData.startDate || undefined}
                disabled={saving}
                required
              />

            </div>

          </div>
        </section>

        {/* =================================
            Additional Notes
        ================================= */}

        <section className="task-form-section">

          <div className="task-form-section-header">

            <div className="task-form-section-icon">
              <FaStickyNote aria-hidden="true" />
            </div>

            <div>
              <h3>Additional Notes</h3>

              <p>
                Include any extra instructions or context.
              </p>
            </div>

          </div>

          <div className="task-form-field">

            <label htmlFor={`${formId}-notes`}>
              Notes

              <span className="task-optional">
                Optional
              </span>
            </label>

            <textarea
              id={`${formId}-notes`}
              className="task-form-textarea"
              name="notes"
              placeholder="Add any additional instructions or notes..."
              value={formData.notes}
              onChange={handleChange}
              maxLength={1000}
              rows={3}
              disabled={saving}
              aria-describedby={`${formId}-notes-count`}
            />

            <div className="task-form-field-footer">

              <small className="task-form-hint">
                Additional task information
              </small>

              <small
                id={`${formId}-notes-count`}
                className="task-character-count"
              >
                {formData.notes.length} / 1000
              </small>

            </div>

          </div>

        </section>

      </div>

      {/* =================================
          Form Footer
      ================================= */}

      <div className="task-form-footer">

        <p className="task-form-required-info">
          <span className="task-required">*</span>
          {" "}Required fields
        </p>

        <Button
          type="submit"
          variant="primary"
          className="task-form-submit-btn"
          icon={task ? <FaSave /> : <FaPlus />}
          loading={saving}
          loadingText="Saving..."
          disabled={loadingUsers}
        >
          {task ? "Update Task" : "Create Task"}
        </Button>

      </div>

    </form>
  );
}

export default TaskForm;
