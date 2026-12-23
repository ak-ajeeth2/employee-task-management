import express from "express";
import mongoose from "mongoose";

import Task from "../models/Task.js";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import taskManagerMiddleware from "../middleware/taskManagerMiddleware.js";

const router = express.Router();

/* =========================
   Constants
========================= */

const allowedStatuses = [
  "pending",
  "in-progress",
  "completed",
  "on-hold",
];

const allowedPriorities = [
  "low",
  "medium",
  "high",
  "critical",
];

const isRequestObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

/* =========================
   Helper
========================= */

const validateAssignedUser = async (assignedTo) => {
  if (
    typeof assignedTo !== "string" ||
    !mongoose.Types.ObjectId.isValid(assignedTo)
  ) {
    return null;
  }

  const user = await User.findById(assignedTo).select(
    "_id name email role"
  );

  return user?.role === "employee" ? user : null;
};

const buildTaskQuery = async (
  query,
  { assignedTo, allowEmployeeFilter = false } = {}
) => {
  const filter = {};

  if (assignedTo) {
    filter.assignedTo = assignedTo;
  } else if (allowEmployeeFilter && query.assignedTo) {
    if (
      typeof query.assignedTo !== "string" ||
      !mongoose.Types.ObjectId.isValid(query.assignedTo)
    ) {
      return { error: "Invalid employee ID" };
    }

    const employee = await validateAssignedUser(query.assignedTo);
    if (!employee) {
      return { error: "Employee not found" };
    }

    filter.assignedTo = employee._id;
  }

  if (query.status && !allowedStatuses.includes(query.status)) {
    return { error: "Invalid task status" };
  }
  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority && !allowedPriorities.includes(query.priority)) {
    return { error: "Invalid task priority" };
  }
  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.search !== undefined) {
    if (typeof query.search !== "string" || query.search.length > 100) {
      return { error: "Search must be 100 characters or fewer" };
    }

    const search = query.search.trim();
    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );
      filter.title = { $regex: escapedSearch, $options: "i" };
    }
  }

  const sortBy = query.sortBy || "createdAt";
  if (!["createdAt", "dueDate"].includes(sortBy)) {
    return { error: "Invalid sort field" };
  }

  const sortOrder = query.sortOrder || "desc";
  if (!["asc", "desc"].includes(sortOrder)) {
    return { error: "Invalid sort order" };
  }

  return {
    filter,
    sort: { [sortBy]: sortOrder === "asc" ? 1 : -1 },
  };
};

const populateTask = (taskQuery) =>
  taskQuery
    .populate("assignedTo", "name email role")
    .populate("assignedBy", "name email role")
    .populate("comments.user", "name email role");

const validateTaskDates = (startDate, dueDate) => {
  const due = new Date(dueDate);
  if (!dueDate || Number.isNaN(due.getTime())) {
    return { error: "A valid due date is required" };
  }

  let start;
  if (startDate) {
    start = new Date(startDate);
    if (Number.isNaN(start.getTime())) {
      return { error: "Invalid start date" };
    }
    if (start > due) {
      return { error: "Start date cannot be after the due date" };
    }
  }

  return { start, due };
};

/* =========================
   GET ALL TASKS
   ADMIN ONLY
========================= */

router.get(
  "/",
  authMiddleware,
  taskManagerMiddleware,
  async (req, res) => {
    try {
      const query = await buildTaskQuery(req.query, {
        allowEmployeeFilter: true,
      });
      if (query.error) {
        return res.status(400).json({
          success: false,
          message: query.error,
        });
      }

      const tasks = await populateTask(
        Task.find(query.filter).sort(query.sort)
      );

      return res.status(200).json({
        success: true,
        count: tasks.length,
        tasks,
      });

    } catch (error) {
      console.error("Get All Tasks Error:", error);

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   DASHBOARD STATISTICS
========================= */

router.get(
  "/dashboard",
  authMiddleware,
  async (req, res) => {
    try {
      if (!["admin", "manager", "employee"].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      let filter = {};

      // Employee sees only their own tasks
      if (req.user.role === "employee") {
        filter.assignedTo = req.user.userId;
      }

      const totalTasks =
        await Task.countDocuments(filter);

      const pending =
        await Task.countDocuments({
          ...filter,
          status: "pending",
        });

      const inProgress =
        await Task.countDocuments({
          ...filter,
          status: "in-progress",
        });

      const completed =
        await Task.countDocuments({
          ...filter,
          status: "completed",
        });

      const highPriority =
        await Task.countDocuments({
          ...filter,
          priority: "high",
        });

      const mediumPriority =
        await Task.countDocuments({
          ...filter,
          priority: "medium",
        });

      const lowPriority =
        await Task.countDocuments({
          ...filter,
          priority: "low",
        });

      const criticalPriority =
        await Task.countDocuments({
          ...filter,
          priority: "critical",
        });

      const overdueBefore = new Date();
      overdueBefore.setUTCHours(0, 0, 0, 0);
      const overdue = await Task.countDocuments({
        ...filter,
        dueDate: { $lt: overdueBefore },
        status: { $ne: "completed" },
      });

      return res.status(200).json({
        success: true,
        statistics: {
          totalTasks,
          totalUsers:
            req.user.role === "employee"
              ? 1
              : await User.countDocuments({ role: "employee" }),
          pending,
          inProgress,
          completed,
          overdue,
          highPriority,
          mediumPriority,
          lowPriority,
          criticalPriority,
        },
      });

    } catch (error) {
      console.error("Dashboard Error:", error);

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   MY TASKS
   EMPLOYEE
========================= */

router.get(
  "/my-tasks",
  authMiddleware,
  async (req, res) => {
    try {
      const query = await buildTaskQuery(req.query, {
        assignedTo: req.user.userId,
      });
      if (query.error) {
        return res.status(400).json({
          success: false,
          message: query.error,
        });
      }

      const tasks = await populateTask(
        Task.find(query.filter).sort(query.sort)
      );

      return res.status(200).json({
        success: true,
        count: tasks.length,
        tasks,
      });

    } catch (error) {
      console.error("My Tasks Error:", error);

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   CREATE TASK
   ADMIN ONLY
========================= */

router.post(
  "/",
  authMiddleware,
  taskManagerMiddleware,
  async (req, res) => {
    try {
      if (!isRequestObject(req.body)) {
        return res.status(400).json({
          success: false,
          message: "Task details must be provided as an object",
        });
      }

      const {
        title,
        description,
        assignedTo,
        priority,
        status,
        startDate,
        dueDate,
        notes = "",
      } = req.body;

      /* Required fields */

      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !assignedTo ||
        !dueDate
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Title, description, assignedTo and dueDate are required",
        });
      }

      /* Priority validation */

      if (
        priority &&
        !allowedPriorities.includes(priority)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority",
        });
      }

      /* Status validation */

      if (
        status &&
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      /* Assigned user validation */

      const assignedUser =
        await validateAssignedUser(assignedTo);

      if (!assignedUser) {
        return res.status(404).json({
          success: false,
          message: "Assigned employee not found",
        });
      }

      if (
        typeof notes !== "string" ||
        notes.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Notes must be 1000 characters or fewer",
        });
      }

      const dates = validateTaskDates(startDate, dueDate);
      if (dates.error) {
        return res.status(400).json({
          success: false,
          message: dates.error,
        });
      }

      /* Create task */

      const task = await Task.create({
        title: title.trim(),
        description: description.trim(),
        assignedTo,
        assignedBy: req.user.userId,
        priority: priority || "medium",
        status: status || "pending",
        startDate: dates.start,
        dueDate: dates.due,
        notes: notes.trim(),
      });

      const populatedTask =
        await populateTask(Task.findById(task._id));

      return res.status(201).json({
        success: true,
        message: "Task created successfully",
        task: populatedTask,
      });

    } catch (error) {
      console.error(
        "Create Task Error:",
        error
      );

      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   GET TASK BY ID
========================= */

router.get(
  "/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      /* Validate ID */

      if (
        !mongoose.Types.ObjectId.isValid(id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID",
        });
      }

      const task = await populateTask(Task.findById(id));

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      /*
        Employee can only view their own task.
        Admins and managers can view any task.
      */

      if (
        req.user.role === "employee" &&
        task.assignedTo?._id.toString() !==
          req.user.userId
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You are not allowed to view this task",
        });
      }

      if (!["admin", "manager", "employee"].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      return res.status(200).json({
        success: true,
        task,
      });

    } catch (error) {
      console.error(
        "Get Task By ID Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   UPDATE TASK
   ADMIN ONLY
========================= */

router.put(
  "/:id",
  authMiddleware,
  taskManagerMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (
        !mongoose.Types.ObjectId.isValid(id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID",
        });
      }

      if (!isRequestObject(req.body)) {
        return res.status(400).json({
          success: false,
          message: "Task details must be provided as an object",
        });
      }

      const {
        title,
        description,
        assignedTo,
        priority,
        status,
        startDate,
        dueDate,
        notes = "",
      } = req.body;

      /* Required fields */

      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof description !== "string" ||
        !description.trim() ||
        !assignedTo ||
        !dueDate
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Title, description, assignedTo and dueDate are required",
        });
      }

      /* Priority */

      if (
        priority &&
        !allowedPriorities.includes(priority)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority",
        });
      }

      /* Status */

      if (
        status &&
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      /* Assigned user */

      const assignedUser =
        await validateAssignedUser(assignedTo);

      if (!assignedUser) {
        return res.status(404).json({
          success: false,
          message: "Assigned employee not found",
        });
      }

      if (
        typeof notes !== "string" ||
        notes.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Notes must be 1000 characters or fewer",
        });
      }

      const dates = validateTaskDates(startDate, dueDate);
      if (dates.error) {
        return res.status(400).json({
          success: false,
          message: dates.error,
        });
      }

      const task = await Task.findById(id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      if (task.assignedTo.toString() !== assignedTo) {
        task.assignedBy = req.user.userId;
      }

      task.title = title.trim();
      task.description = description.trim();
      task.assignedTo = assignedUser._id;
      task.priority = priority || "medium";
      task.status = status || "pending";
      task.startDate = dates.start;
      task.dueDate = dates.due;
      task.notes = notes.trim();

      await task.save();

      const updatedTask = await populateTask(
        Task.findById(task._id)
      );

      return res.status(200).json({
        success: true,
        message:
          "Task updated successfully",
        task: updatedTask,
      });

    } catch (error) {
      console.error(
        "Update Task Error:",
        error
      );

      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   DELETE TASK
   ADMIN ONLY
========================= */

router.delete(
  "/:id",
  authMiddleware,
  taskManagerMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (
        !mongoose.Types.ObjectId.isValid(id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID",
        });
      }

      const task =
        await Task.findById(id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      await Task.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message:
          "Task deleted successfully",
      });

    } catch (error) {
      console.error(
        "Delete Task Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* =========================
   UPDATE TASK STATUS
   ADMIN + ASSIGNED EMPLOYEE
========================= */

router.patch(
  "/:id/status",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      if (!isRequestObject(req.body)) {
        return res.status(400).json({
          success: false,
          message: "Task status must be provided as an object",
        });
      }
      const { status } = req.body;

      /* Validate ID */

      if (
        !mongoose.Types.ObjectId.isValid(id)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID",
        });
      }

      /* Validate status */

      if (
        typeof status !== "string" ||
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status",
        });
      }

      /* Find task */

      const task =
        await Task.findById(id);

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      /*
        Employee can update only
        their assigned task.
      */

      if (
        !["admin", "manager"].includes(req.user.role) &&
        (
          req.user.role !== "employee" ||
          task.assignedTo.toString() !== req.user.userId
        )
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You are not allowed to update this task",
        });
      }

      /* Update status */

      task.status = status;

      await task.save();

      const updatedTask =
        await populateTask(Task.findById(task._id));

      return res.status(200).json({
        success: true,
        message:
          "Task status updated successfully",
        task: updatedTask,
      });

    } catch (error) {
      console.error(
        "Patch Status Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

router.post(
  "/:id/comments",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      if (!isRequestObject(req.body)) {
        return res.status(400).json({
          success: false,
          message: "Comment must be provided as an object",
        });
      }
      const { text } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID",
        });
      }

      if (
        typeof text !== "string" ||
        !text.trim() ||
        text.trim().length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Comment must contain 1 to 1000 characters",
        });
      }

      const task = await Task.findById(id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      const isTaskManager = ["admin", "manager"].includes(req.user.role);
      const isAssignee =
        req.user.role === "employee" &&
        task.assignedTo.toString() === req.user.userId;
      if (!isTaskManager && !isAssignee) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to comment on this task",
        });
      }

      task.comments.push({
        user: req.user.userId,
        text: text.trim(),
      });
      await task.save();

      const updatedTask = await populateTask(
        Task.findById(task._id)
      );

      return res.status(201).json({
        success: true,
        message: "Comment added successfully",
        task: updatedTask,
      });
    } catch (error) {
      console.error("Add Task Comment Error:", error);

      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

export default router;