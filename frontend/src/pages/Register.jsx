
import { useState } from "react";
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
  FaClipboardCheck,
  FaUserPlus,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle,
  FaRegCircle,
} from "react-icons/fa";

import { registerUser } from "../services/authService";
import { toast } from "react-toastify";
import Button from "../components/common/Button";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  name: "",
  email: "",
  password: "",
};

// ==========================================
// WORKSPACE FEATURES
// ==========================================

const workspaceFeatures = [
  {
    icon: FaTasks,
    title: "Task Management",
    description:
      "Organize, assign and track work effortlessly.",
  },
  {
    icon: FaUsers,
    title: "Employee Management",
    description:
      "Manage your team members in one place.",
  },
  {
    icon: FaChartLine,
    title: "Analytics Dashboard",
    description:
      "Monitor progress and team performance.",
  },
];

// ==========================================
// REGISTER PAGE
// ==========================================

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ...initialForm,
  });

  // ==========================================
  // PASSWORD REQUIREMENTS
  // ==========================================

  const passwordLength = formData.password.length;

  const passwordBytes = new TextEncoder().encode(
    formData.password
  ).length;

  const passwordRequirements = [
    {
      label: "Between 8 and 50 characters",
      valid:
        passwordLength >= 8 &&
        passwordLength <= 50,
    },
    {
      label: "Maximum of 72 bytes",
      valid:
        passwordLength > 0 &&
        passwordBytes <= 72,
    },
  ];

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // FORM VALIDATION
  // ==========================================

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
      toast.error(
        "Name must be at least 2 characters"
      );
      return false;
    }

    if (name.length > 50) {
      toast.error(
        "Name cannot exceed 50 characters"
      );
      return false;
    }

    // Email validation

    if (!email) {
      toast.error("Please enter your email");
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      toast.error(
        "Please enter a valid email address"
      );
      return false;
    }

    // Password validation

    if (!password) {
      toast.error("Please enter a password");
      return false;
    }

    if (
      password.length < 8 ||
      password.length > 50 ||
      new TextEncoder().encode(password).length > 72
    ) {
      toast.error(
        "Password must be between 8 and 50 characters and at most 72 bytes"
      );

      return false;
    }

    return true;
  };

  // ==========================================
  // REGISTRATION SUBMISSION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!validateForm()) return;

    try {
      setLoading(true);

      const registerData = {
        name: formData.name.trim(),
        email: formData.email
          .trim()
          .toLowerCase(),
        password: formData.password,
      };

      const data = await registerUser(
        registerData
      );

      toast.success(
        data.message || "Registration successful"
      );

      // Reset form

      setFormData({ ...initialForm });

      setShowPassword(false);

      // Redirect to login

      navigate("/login");

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER REGISTER PAGE
  // ==========================================

  return (
    <main className="auth-page auth-register-page">

      {/* =====================================
          LEFT SIDE - BRANDING
      ===================================== */}

      <aside className="auth-brand-panel" aria-label="About TaskFlow" >

        {/* BACKGROUND DECORATIONS */}

        <div
          className="auth-brand-decoration auth-decoration-one"
          aria-hidden="true"
        />

        <div
          className="auth-brand-decoration auth-decoration-two"
          aria-hidden="true"
        />

        <div className="auth-brand-content">

          {/* BRAND LOGO */}

          <div className="auth-brand-logo">

            <div className="auth-brand-logo-icon">
              <FaClipboardCheck aria-hidden="true" />
            </div>

            <div className="auth-brand-logo-text">

              <span className="auth-brand-name">
                TaskFlow
              </span>

              <span className="auth-brand-tagline">
                Team Workspace
              </span>

            </div>

          </div>

          {/* BRAND INTRODUCTION */}

          <div className="auth-brand-main">

            <span className="auth-brand-eyebrow">
              GET STARTED WITH TASKFLOW
            </span>

            <h2 className="auth-brand-title">
              Better teamwork
              <span>starts here.</span>
            </h2>

            <p className="auth-brand-description">
              Join your workspace and simplify
              the way you organize tasks,
              collaborate and track progress.
            </p>

            {/* WORKSPACE FEATURES */}

            <div className="auth-feature-list">

              {workspaceFeatures.map((feature) => {
                const FeatureIcon = feature.icon;

                return (
                  <div
                    className="auth-feature-item"
                    key={feature.title}
                  >

                    <div className="auth-feature-icon">
                      <FeatureIcon aria-hidden="true" />
                    </div>

                    <div className="auth-feature-details">

                      <h3>{feature.title}</h3>

                      <p>{feature.description}</p>

                    </div>

                  </div>
                );
              })}

            </div>

          </div>

          {/* BRAND FOOTER */}

          <footer className="auth-brand-footer">

            <p>
              © {new Date().getFullYear()} TaskFlow.
              All rights reserved.
            </p>

          </footer>

        </div>

      </aside>

      {/* =====================================
          RIGHT SIDE - REGISTRATION FORM
      ===================================== */}

      <section className="auth-form-panel" aria-labelledby="register-title" >

        <div className="auth-form-container">

          {/* MOBILE BRAND LOGO */}

          <div className="auth-mobile-brand">

            <div className="auth-brand-logo-icon">
              <FaClipboardCheck aria-hidden="true" />
            </div>

            <div className="auth-mobile-brand-text">

              <span>TaskFlow</span>

              <small>Team Workspace</small>

            </div>

          </div>

          {/* REGISTRATION CARD */}

          <div className="auth-form-card">

            {/* CARD HEADER */}

            <header className="auth-form-header">

              <div className="auth-form-header-icon">
                <FaUserPlus aria-hidden="true" />
              </div>

              <span className="auth-form-eyebrow">
                GET STARTED
              </span>

              <h1 id="register-title">
                Create your account
              </h1>

              <p>
                Join TaskFlow and start managing
                your work.
              </p>

            </header>

            {/* REGISTRATION FORM */}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
              aria-busy={loading}
            >

              {/* FULL NAME */}

              <div className="auth-form-group">

                <div className="auth-form-label-row">

                  <label htmlFor="register-name">

                    Full Name

                    <span className="auth-required">
                      *
                    </span>

                  </label>

                  <span className="auth-character-count">
                    {formData.name.length}/50
                  </span>

                </div>

                <div className="auth-input-wrapper">

                  <FaUser className="auth-input-icon" aria-hidden="true" />

                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    className="auth-form-input"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    maxLength={50}
                    disabled={loading}
                    required
                  />

                </div>

              </div>

              {/* EMAIL ADDRESS */}

              <div className="auth-form-group">

                <label htmlFor="register-email">

                  Email Address

                  <span className="auth-required">
                    *
                  </span>

                </label>

                <div className="auth-input-wrapper">

                  <FaEnvelope className="auth-input-icon" aria-hidden="true" />

                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    className="auth-form-input"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    disabled={loading}
                    required
                  />

                </div>

              </div>

              {/* PASSWORD */}

              <div className="auth-form-group">

                <label htmlFor="register-password">

                  Password

                  <span className="auth-required">
                    *
                  </span>

                </label>

                <div className="auth-input-wrapper">

                  <FaLock className="auth-input-icon" aria-hidden="true"/>

                  <input
                    id="register-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    className="auth-form-input auth-password-input"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={50}
                    aria-describedby="register-password-requirements"
                    disabled={loading}
                    required
                  />

                  {/* PASSWORD VISIBILITY */}

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    title={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={loading}
                  >

                    {showPassword ? (
                      <FaEyeSlash aria-hidden="true" />
                    ) : (
                      <FaEye aria-hidden="true" />
                    )}

                  </button>

                </div>

              </div>

              {/* PASSWORD REQUIREMENTS */}

              <div className="auth-password-requirements" id="register-password-requirements">

                <h3>Password Requirements</h3>

                <ul className="auth-password-checklist">

                  {passwordRequirements.map((rule) => (
                    <li
                      key={rule.label}
                      className={`auth-password-rule ${
                        rule.valid ? "valid" : "pending"
                      }`}
                    >

                      {rule.valid ? (
                        <FaCheckCircle aria-hidden="true" />
                      ) : (
                        <FaRegCircle aria-hidden="true" />
                      )}

                      <span>{rule.label}</span>

                      <span className="tf-sr-only">
                        {rule.valid
                          ? " — Requirement met"
                          : " — Requirement not met"}
                      </span>

                    </li>
                  ))}

                </ul>

              </div>

              {/* REGISTER BUTTON */}

                <Button
                  type="submit"
                  variant="primary"
                  className="auth-submit-btn"
                  loading={loading}
                  loadingText="Creating account..."
                >
                  <span className="auth-button-content">
                    Create Account
                    <FaArrowRight aria-hidden="true" />
                  </span>
                </Button>

            </form>

            {/* LOGIN LINK */}

            <div className="auth-form-footer">

              <p className="auth-switch-text">

                Already have an account?

                <Link to="/login" className="auth-switch-link" >
                  Sign in
                </Link>

              </p>

            </div>

          </div>

          {/* SECURITY INFORMATION */}

          <div className="auth-security-note">

            <FaShieldAlt aria-hidden="true" />

            <span>Secure account registration</span>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Register;
