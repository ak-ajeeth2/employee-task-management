
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization format",
      });
    }

    // Verify JWT token
    let decoded;

    try {
      decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    // Validate user ID
    if (
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid user token",
      });
    }

    // Verify user and retrieve current role
    const user = await User.findById(decoded.userId)
      .select("_id role")
      .lean();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists",
      });
    }

    // Preserve existing token structure
    // Use the latest role from the database
    req.user = {
      ...decoded,
      userId: user._id.toString(),
      role: user.role,
    };

    next();

  } catch (error) {
    console.error(
      "Auth middleware error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Authentication server error",
    });
  }
};

export default authMiddleware;
