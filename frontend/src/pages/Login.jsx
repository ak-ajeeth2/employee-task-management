
import { useState } from "react";

import { useNavigate, Link } from "react-router-dom";

import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaTasks,
  FaUsers,
  FaChartLine,
  FaClipboardCheck,
  FaSignInAlt,
  FaArrowRight,
  FaShieldAlt,
} from "react-icons/fa";

import { loginUser } from "../services/authService";
import useAuth from "../hooks/useAuth";
import { toast } from "react-toastify";
import Button from "../components/common/Button";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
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
// LOGIN PAGE
// ==========================================

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ...initialForm,
  });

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
  // LOGIN SUBMISSION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const email = formData.email
      .trim()
      .toLowerCase();

    const password = formData.password;

    // Required fields validation

    if (!email || !password) {
      return toast.error(
        "Please fill all fields"
      );
    }

    try {
      setLoading(true);

      const data = await loginUser({
        email,
        password,
      });

      // Synchronize authentication context

      login(data.token, data.user);

      toast.success(
        data.message || "Login successful"
      );

      // Reset form

      setFormData({ ...initialForm });

      setShowPassword(false);

      // Redirect to dashboard

      navigate("/", { replace: true });

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Login failed. Something went wrong!"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER LOGIN PAGE
  // ==========================================

  return (
    <main className="auth-page auth-login-page">

      {/* =====================================
          LEFT SIDE - BRANDING
      ===================================== */}

      <aside
        className="auth-brand-panel"
        aria-label="About TaskFlow"
      >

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
              SIMPLIFY YOUR WORKFLOW
            </span>

            <h2 className="auth-brand-title">
              Manage tasks.
              <span>Empower your team.</span>
            </h2>

            <p className="auth-brand-description">
              Everything your team needs to stay
              organized, collaborate and achieve
              more — all in one powerful workspace.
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
          RIGHT SIDE - LOGIN FORM
      ===================================== */}

      <section className="auth-form-panel" aria-labelledby="login-title" >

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

          {/* LOGIN CARD */}

          <div className="auth-form-card">

            {/* CARD HEADER */}

            <header className="auth-form-header">

              <div className="auth-form-header-icon">
                <FaSignInAlt aria-hidden="true" />
              </div>

              <span className="auth-form-eyebrow">
                ACCOUNT ACCESS
              </span>

              <h1 id="login-title">
                Welcome back!
              </h1>

              <p>
                Sign in to your TaskFlow workspace.
              </p>

            </header>

            {/* LOGIN FORM */}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
              aria-busy={loading}
            >

              {/* EMAIL ADDRESS */}

              <div className="auth-form-group">

                <label htmlFor="login-email">

                  Email Address

                  <span className="auth-required">
                    *
                  </span>

                </label>

                <div className="auth-input-wrapper">

                  <FaEnvelope className="auth-input-icon" aria-hidden="true" />

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    className="auth-form-input"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="username"
                    disabled={loading}
                    required
                  />

                </div>

              </div>

              {/* PASSWORD */}

              <div className="auth-form-group">

                <label htmlFor="login-password">

                  Password

                  <span className="auth-required">
                    *
                  </span>

                </label>

                <div className="auth-input-wrapper">

                  <FaLock className="auth-input-icon" aria-hidden="true" />

                  <input
                    id="login-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    className="auth-form-input auth-password-input"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    disabled={loading}
                    required
                  />

                  {/* PASSWORD VISIBILITY */}

                  <button type="button" className="auth-password-toggle"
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

              {/* LOGIN BUTTON */}
                <Button
                  type="submit"
                  variant="primary"
                  className="auth-submit-btn"
                  loading={loading}
                  loadingText="Signing in..."
                >
                  <span className="auth-button-content">
                    Sign In
                    <FaArrowRight aria-hidden="true" />
                  </span>
                </Button>

            </form>

            {/* REGISTRATION LINK */}

            <div className="auth-form-footer">

              <p className="auth-switch-text">

                Don't have an account?

                <Link to="/register" className="auth-switch-link">
                  Create account
                </Link>

              </p>

            </div>

          </div>

          {/* SECURITY INFORMATION */}

          <div className="auth-security-note">

            <FaShieldAlt aria-hidden="true" />

            <span>Secure account access</span>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Login;
