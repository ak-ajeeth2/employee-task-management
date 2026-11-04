import { useEffect, useState } from "react";
import { getAllUsers } from "../../services/userService";
import { createTask, updateTask } from "../../services/taskService";
import { toast } from "react-toastify";

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "medium",
  status: "pending",
  dueDate: "",
};

const TaskForm = ({
  task,
  onTaskCreated,
  clearSelectedTask,
}) => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  // Populate form when editing / reset when creating
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        assignedTo: task.assignedTo?._id || "",
        priority: task.priority || "medium",
        status: task.status || "pending",
        dueDate: task.dueDate
          ? task.dueDate.split("T")[0]
          : "",
      });
    } else {
      setFormData(initialForm);
    }
  }, [task]);

  // Fetch employees
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);

    try {
      const data = await getAllUsers();
      setUsers(data.users || []);
    } catch (error) {
      console.error("Fetch users error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load employees"
      );
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const title = formData.title.trim();
    const description = formData.description.trim();

    // Title validation
    if (!title) {
      toast.error("Task title is required");
      return false;
    }

    if (title.length < 3) {
      toast.error("Task title must be at least 3 characters");
      return false;
    }

    // Description validation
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

    // Employee validation
    if (!formData.assignedTo) {
      toast.error("Please select an employee");
      return false;
    }

    // Due date validation
    if (!formData.dueDate) {
      toast.error("Please select a due date");
      return false;
    }

    // Prevent past due date
    const selectedDate = new Date(formData.dueDate);
    const today = new Date();

    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      toast.error("Due date cannot be in the past");
      return false;
    }

    // Priority validation
    const allowedPriorities = [
      "low",
      "medium",
      "high",
    ];

    if (!allowedPriorities.includes(formData.priority)) {
      toast.error("Invalid priority");
      return false;
    }

    // Status validation
    const allowedStatuses = [
      "pending",
      "in-progress",
      "completed",
    ];

    if (!allowedStatuses.includes(formData.status)) {
      toast.error("Invalid task status");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submission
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
        dueDate: formData.dueDate,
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

      // Reset form
      setFormData(initialForm);

      // Clear selected task
      clearSelectedTask();

      // Refresh task list and close modal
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

  const employees = users.filter(
    (user) => user.role === "employee"
  );

  return (
    <form
      className="task-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Task Title */}
      <div className="form-group">
        <label htmlFor="task-title">
          Task Title
        </label>

        <input
          id="task-title"
          type="text"
          name="title"
          placeholder="Enter task title"
          value={formData.title}
          onChange={handleChange}
          disabled={saving}
          required
        />
      </div>

      {/* Description */}
      <div className="form-group">
        <label htmlFor="task-description">
          Description
        </label>

        <textarea
          id="task-description"
          name="description"
          placeholder="Enter task description"
          value={formData.description}
          onChange={handleChange}
          disabled={saving}
          required
        />
      </div>

      <div className="form-row">

        {/* Assigned Employee */}
        <div className="form-group">
          <label htmlFor="assignedTo">
            Assign Employee
          </label>

          <select
            id="assignedTo"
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
              <small>
                No employees available.
              </small>
            )}
        </div>

        {/* Priority */}
        <div className="form-group">
          <label htmlFor="priority">
            Priority
          </label>

          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            disabled={saving}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Status */}
        <div className="form-group">
          <label htmlFor="status">
            Status
          </label>

          <select
            id="status"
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
          </select>
        </div>

        {/* Due Date */}
        <div className="form-group">
          <label htmlFor="dueDate">
            Due Date
          </label>

          <input
            id="dueDate"
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            disabled={saving}
            min={
              new Date().toISOString().split("T")[0]
            }
            required
          />
        </div>
      </div>

      {/* Submit */}
      <div className="form-btn-container">
        <button
          type="submit"
          className="submit-btn"
          disabled={saving || loadingUsers}
        >
          {saving
            ? "Saving..."
            : task
            ? "Update Task"
            : "Create Task"}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;