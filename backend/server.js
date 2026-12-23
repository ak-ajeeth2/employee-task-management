
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/userRoutes.js";

import authMiddleware from "./middleware/authMiddleware.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// ===============================
// CORS Configuration
// ===============================

const allowedOrigins = [
  ...(process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://localhost:4173",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:4173",
      ]
    : []),
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
  })
);

// ===============================
// Middleware
// ===============================

app.use(express.json());

// ===============================
// Routes
// ===============================

app.use("/api/auth", authRoutes);

app.use("/api/task", taskRoutes);

app.use("/api/users", userRoutes);

// ===============================
// Health Check Route
// ===============================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Task Management API is running",
  });
});

// ===============================
// Protected Test Route
// ===============================

app.get("/api/protected", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You accessed a protected API",
    user: req.user,
  });
});

// ===============================
// 404 Route
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// ===============================
// Start Server
// ===============================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.name);
    process.exit(1);
  }
};

startServer();
