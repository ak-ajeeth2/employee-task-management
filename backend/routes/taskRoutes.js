import express from "express";
import mongoose from "mongoose";

import Task from "../models/Task.js";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/* =========================
   Constants
========================= */

const allowedStatuses = [
  "pending",
  "in-progress",
  "completed",
];

const allowedPriorities = [
  "low",
  "medium",
  "high",
];

/* =========================
   Helper
========================= */

const validateAssignedUser = async (assignedTo) => {
  if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
    return null;
  }

  return await User.findById(assignedTo).select(
    "_id name email role"
  );
};

/* =========================
   GET ALL TASKS
   ADMIN ONLY
========================= */

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const tasks = await Task.find()
        .populate("assignedTo", "name email role")
        .sort({ createdAt: -1 });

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
      let filter = {};

      // Employee sees only their own tasks
      if (req.user.role === "employee") {
        filter.assignedTo = req.user.userId;
      }

      const totalTasks =
        await Task.countDocuments(filter);

      /*
        Total users should normally be visible only
        to admin. Employees don't need employee count.
      */
      const totalUsers =
        req.user.role === "admin"
          ? await User.countDocuments()
          : 1;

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

      return res.status(200).json({
        success: true,
        statistics: {
          totalTasks,
          totalUsers,
          pending,
          inProgress,
          completed,
          highPriority,
          mediumPriority,
          lowPriority,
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
      const tasks = await Task.find({
        assignedTo: req.user.userId,
      })
        .populate("assignedTo", "name email role")
        .sort({ createdAt: -1 });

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
  adminMiddleware,
  async (req, res) => {
    try {
      const {
        title,
        description,
        assignedTo,
        priority,
        status,
        dueDate,
      } = req.body;

      /* Required fields */

      if (
        !title?.trim() ||
        !description?.trim() ||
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

      /* Create task */

      const task = await Task.create({
        title: title.trim(),
        description: description.trim(),
        assignedTo,
        priority: priority || "medium",
        status: status || "pending",
        dueDate,
      });

      const populatedTask =
        await Task.findById(task._id)
          .populate(
            "assignedTo",
            "name email role"
          );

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

      const task = await Task.findById(id)
        .populate(
          "assignedTo",
          "name email role"
        );

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      /*
        Employee can only view their own task.
        Admin can view any task.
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
  adminMiddleware,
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

      const {
        title,
        description,
        assignedTo,
        priority,
        status,
        dueDate,
      } = req.body;

      /* Required fields */

      if (
        !title?.trim() ||
        !description?.trim() ||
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

      /* Update */

      const updatedTask =
        await Task.findByIdAndUpdate(
          id,
          {
            title: title.trim(),
            description: description.trim(),
            assignedTo,
            priority: priority || "medium",
            status: status || "pending",
            dueDate,
          },
          {
            new: true,
            runValidators: true,
          }
        ).populate(
          "assignedTo",
          "name email role"
        );

      if (!updatedTask) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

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
  adminMiddleware,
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

      if (!allowedStatuses.includes(status)) {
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
        req.user.role === "employee" &&
        task.assignedTo.toString() !==
          req.user.userId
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
        await Task.findById(task._id)
          .populate(
            "assignedTo",
            "name email role"
          );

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

export default router;