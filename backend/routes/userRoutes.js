import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

/* ===========================
   Helpers
=========================== */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validRoles = ["admin", "employee"];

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

    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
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

      if (newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          message:
            "Password must be at least 8 characters",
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
  adminMiddleware,
  async (req, res) => {

    try {

      const users = await User.aggregate([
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
        },
      ]);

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

      if (!name || !email || !password) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required",
        });
      }

      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email",
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message:
            "Password must be at least 8 characters",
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
        await User.findOne({ email });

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
          name,
          email,
          password: hashedPassword,
          role: role || "employee",
        });

      res.status(201).json({
        success: true,
        message:
          "Employee created successfully",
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
      const {
        name,
        email,
        role,
      } = req.body;

      if (
        !mongoose.Types.ObjectId.isValid(id)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid User ID",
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
        await User.findOne({
          email,
          _id: { $ne: id },
        });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message:
            "Email already exists",
        });
      }

      const user =
        await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      user.name = name;
      user.email = email;
      user.role = role;

      await user.save();

      res.status(200).json({
        success: true,
        message:
          "Employee updated successfully",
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

// Delete User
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
          message:
            "Invalid User ID",
        });
      }

      const user =
        await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found",
        });
      }

      await User.findByIdAndDelete(id);

      res.status(200).json({
        success: true,
        message:
          "Employee deleted successfully",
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

export default router;