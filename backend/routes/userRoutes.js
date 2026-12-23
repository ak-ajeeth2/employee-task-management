import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import Task from "../models/Task.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import taskManagerMiddleware from "../middleware/taskManagerMiddleware.js";

const router = express.Router();

/* ===========================
   Helpers
=========================== */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validRoles = ["admin", "manager", "employee"];

/* ===========================
   PROFILE
=========================== */

// Get Logged-in User Profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.error("Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// Update Profile
router.put("/profile", authMiddleware, async (req, res) => {
  try {

    const name =
    typeof req.body?.name === "string"
      ? req.body.name.trim()
      : "";

  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters",
      });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    const existingUser = await User.findOne({
      email,
      _id: { $ne: req.user.userId },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      {
        name,
        email,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {

    console.error("Update Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

/* ===========================
   CHANGE PASSWORD
=========================== */

router.patch(
  "/change-password",
  authMiddleware,
  async (req, res) => {

    try {

      const {
        currentPassword,
        newPassword,
      } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message:
            "Current password and new password are required",
        });
      }

      // Validate password format
      if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid password format",
        });
      }

      // Validate new password length
      if (
        newPassword.length < 8 ||
        newPassword.length > 50 ||
        Buffer.byteLength(newPassword, "utf8") > 72
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Password must be between 8 and 50 characters and at most 72 bytes",
        });
      }

      const user = await User.findById(
        req.user.userId
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const isMatch = await bcrypt.compare(
        currentPassword,
        user.password
      );

      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message:
            "Current password is incorrect",
        });
      }

      const samePassword = await bcrypt.compare(
        newPassword,
        user.password
      );

      if (samePassword) {
        return res.status(400).json({
          success: false,
          message:
            "New password must be different",
        });
      }

      user.password = await bcrypt.hash(
        newPassword,
        10
      );

      await user.save();

      res.status(200).json({
        success: true,
        message:
          "Password changed successfully",
      });

    } catch (error) {

      console.error(
        "Change Password Error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

/* ===========================
   USERS (ADMIN ONLY)
=========================== */

// Get All Users
router.get(
  "/",
  authMiddleware,
  taskManagerMiddleware,
  async (req, res) => {

    try {

      const pipeline = [];
      if (req.user.role === "manager") {
        pipeline.push({
          $match: { role: "employee" },
        });
      }

      pipeline.push(
        {
          $lookup: {
            from: "tasks",
            localField: "_id",
            foreignField: "assignedTo",
            as: "tasks",
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
            role: 1,
            createdAt: 1,
            taskCount: {
              $size: "$tasks",
            },
          },
        }
      );

      const users = await User.aggregate(pipeline);

      res.status(200).json({
        success: true,
        count: users.length,
        users,
      });

    } catch (error) {

      console.error(
        "Get Users Error:",
        error
      );

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

// Create User
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {

    try {

      const {
        name,
        email,
        password,
        role,
      } = req.body;

      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof email !== "string" ||
        !email.trim() ||
        typeof password !== "string" ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email",
        });
      }

      if (
        password.length < 8 ||
        password.length > 50 ||
        Buffer.byteLength(password, "utf8") > 72
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Password must be between 8 and 50 characters and at most 72 bytes",
        });
      }

      if (
        role &&
        !validRoles.includes(role)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid role",
        });
      }

      const existingUser =
        await User.findOne({ email: normalizedEmail });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message:
            "Email already exists",
        });
      }

      const hashedPassword =
        await bcrypt.hash(password, 10);

      const user =
        await User.create({
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          role: role || "employee",
        });

      res.status(201).json({
        success: true,
        message:
          "Employee created successfully",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

// Get Single User
router.get(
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
          message:
            "Invalid User ID",
        });
      }

      const user =
        await User.findById(id)
          .select("-password");

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      res.status(200).json({
        success: true,
        user,
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);

// Update User
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, role } = req.body;

      // Validate user ID
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid User ID",
        });
      }

      // Validate required fields
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof email !== "string" ||
        !email.trim() ||
        !role
      ) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      const normalizedName = name.trim();
      const normalizedEmail = email.trim().toLowerCase();

      // Validate name
      if (
        normalizedName.length < 2 ||
        normalizedName.length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 50 characters",
        });
      }

      // Validate email
      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email",
        });
      }

      // Validate role
      if (!validRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role",
        });
      }

      // Prevent admin self-demotion
      if (
        id.toLowerCase() === req.user.userId &&
        role !== "admin"
      ) {
        return res.status(403).json({
          success: false,
          message: "You cannot change your own admin role",
        });
      }

      // Find user
      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Check duplicate email
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

      // Update user
      user.name = normalizedName;
      user.email = normalizedEmail;
      user.role = role;

      await user.save();

      return res.status(200).json({
        success: true,
        message: "Employee updated successfully",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      });

    } catch (error) {
      console.error("Update User Error:", error);

      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }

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

// Delete User
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      // Validate user ID
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid User ID",
        });
      }

      // Prevent admin self-deletion
      if (id.toLowerCase() === req.user.userId) {
        return res.status(403).json({
          success: false,
          message: "You cannot delete your own account",
        });
      }

      // Find user
      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Check associated tasks and comments
      const associatedTask = await Task.exists({
        $or: [
          { assignedTo: id },
          { assignedBy: id },
          { "comments.user": id },
        ],
      });

      if (associatedTask) {
        return res.status(409).json({
          success: false,
          message:
            "Cannot delete user associated with tasks or comments",
        });
      }

      // Delete user
      await User.findByIdAndDelete(id);

      return res.status(200).json({
        success: true,
        message: "Employee deleted successfully",
      });

    } catch (error) {
      console.error("Delete User Error:", error);

      return res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  }
);


export default router;