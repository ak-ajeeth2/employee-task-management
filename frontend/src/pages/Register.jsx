import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaTasks,
  FaUsers,
  FaChartLine,
} from "react-icons/fa";
import { registerUser } from "../services/authService";
import { toast } from "react-toastify";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validateForm = () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const password = formData.password;

    // Name validation
    if (!name) {
      toast.error("Please enter your name");
      return false;
    }

    if (name.length < 2) {
      toast.error("Name must be at least 2 characters");
      return false;
    }

    if (name.length > 50) {
      toast.error("Name cannot exceed 50 characters");
      return false;
    }

    // Email validation
    if (!email) {
      toast.error("Please enter your email");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    // Password validation
    if (!password) {
      toast.error("Please enter a password");
      return false;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return false;
    }

    if (password.length > 50) {
      toast.error("Password cannot exceed 50 characters");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const registerData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      const data = await registerUser(registerData);

      toast.success(data.message || "Registration successful");

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      navigate("/login");
    } catch (error) {
      console.error("Registration Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* Left Side */}
      <div className="auth-left">

        <div className="background-circle circle1"></div>
        <div className="background-circle circle2"></div>

        <div className="brand">
          <h1>Employee Task Manager</h1>

          <p>
            Join the platform and manage your employees,
            tasks and productivity with ease.
          </p>
        </div>

        <div className="feature-list">

          <div className="feature-item">
            <FaTasks />
            <span>Task Management</span>
          </div>

          <div className="feature-item">
            <FaUsers />
            <span>Employee Management</span>
          </div>

          <div className="feature-item">
            <FaChartLine />
            <span>Analytics Dashboard</span>
          </div>

        </div>
      </div>

      {/* Right Side */}
      <div className="auth-right">

        <div className="auth-card">

          <h2>Create Account 🚀</h2>

          <p>Create your account to get started</p>

          <form onSubmit={handleSubmit}>

            {/* Name */}
            <div className="input-group">

              <FaUser className="input-icon" />

              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />

            </div>

            {/* Email */}
            <div className="input-group">

              <FaEnvelope className="input-icon" />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>

            {/* Password */}
            <div className="input-group">

              <FaLock className="input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>

            </div>

            {/* Submit */}
            <button
              className="login-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Register"}
            </button>

          </form>

          <p className="auth-link">
            Already have an account?

            <Link to="/login">
              Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;