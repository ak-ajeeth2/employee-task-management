
import { useState } from "react";

import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaUsers,
  FaUserPlus,
  FaUserShield,
  FaChevronDown,
  FaInfoCircle,
  FaSave,
} from "react-icons/fa";

import { createUser, updateUser, } from "../../services/userService";
import { toast } from "react-toastify";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "employee",
};

// ==========================================
// ROLE DESCRIPTIONS
// ==========================================

const roleDescriptions = {
  employee:
    "Employees can view assigned tasks, update task status and add progress comments.",

  manager:
    "Managers can create, assign and manage team tasks.",

  admin:
    "Admins can manage employees, roles and workspace tasks.",
};

// ==========================================
// GET EMPLOYEE FORM
// ==========================================

const getEmployeeForm = (user) => {
  if (!user) return { ...initialForm };

  return {
        name: user.name || "",
        email: user.email || "",
        password: "",
        role: user.role || "employee",
  };
};

// ==========================================
// EMPLOYEE FORM
// ==========================================

function EmployeeForm({
  user,
  onUserCreated,
  clearSelectedUser,
}) {
  const { user: currentUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [formData, setFormData] = useState(() =>
    getEmployeeForm(user)
  );

  const currentUserId =
    currentUser?._id || currentUser?.id;

  const employeeId = user?._id || user?.id;

  const isCurrentUser = Boolean(
    currentUserId &&
    employeeId &&
    currentUserId === employeeId
  );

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
  // HANDLE FORM SUBMISSION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const name = formData.name.trim();

    const email =
      formData.email.trim().toLowerCase();

    const password = formData.password;

    const role = isCurrentUser
      ? user.role
      : formData.role;

    // Required fields validation

    if (!name || !email) {
      return toast.error(
        "Name and email are required"
      );
    }

    // Name validation

    if (name.length < 2 || name.length > 50) {
      return toast.error(
        "Name must be between 2 and 50 characters"
      );
    }

    // Email validation

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return toast.error(
        "Enter a valid email address"
      );
    }

    // Role validation

    const validRoles = [
      "admin",
      "manager",
      "employee",
    ];

    if (!validRoles.includes(role)) {
      return toast.error("Invalid user role");
    }

    // Password validation

    if (!user) {
      if (!password) {
        return toast.error("Password is required");
      }

      if (
        password.length < 8 ||
        password.length > 50 ||
        new TextEncoder().encode(password).length > 72
      ) {
        return toast.error(
          "Password must be between 8 and 50 characters and at most 72 bytes"
        );
      }
    }

    // Employee ID validation

    if (user && !employeeId) {
      return toast.error("Invalid employee ID");
    }

    setLoading(true);

    try {
      if (user) {
        const data = await updateUser(employeeId, {
          name,
          email,
          role,
        });

        toast.success(
          data.message ||
            "Employee updated successfully"
        );
      } else {
        const data = await createUser({
          name,
          email,
          password,
          role,
        });

        toast.success(
          data.message ||
            "Employee created successfully"
        );
      }

      await onUserCreated();

      setFormData({ ...initialForm });

      setShowPassword(false);

      clearSelectedUser?.();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to save employee"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER FORM
  // ==========================================

  return (
    <form
      className="employee-form"
      onSubmit={handleSubmit}
      autoComplete="off"
      aria-busy={loading}
    >
      <div className="employee-form-body">

        {/* PERSONAL INFORMATION */}

        <section className="employee-form-section">

          <div className="employee-form-section-header">

            <div className="employee-form-section-icon">
              <FaUser aria-hidden="true" />
            </div>

            <div>
              <h3>Personal Information</h3>

              <p>
                Enter the employee's basic details.
              </p>
            </div>

          </div>

          {/* FULL NAME */}

          <div className="employee-form-group">

            <div className="employee-form-label-row">
              <label htmlFor="employee-name">
                Full Name
                <span className="employee-required">
                  *
                </span>
              </label>

              <span className="employee-character-count">
                {formData.name.length}/50
              </span>
            </div>

            <div className="employee-form-input-wrapper">

              <FaUser
                className="employee-form-input-icon"
                aria-hidden="true"
              />

        <input
          id="employee-name"
          type="text"
          name="name"
                className="employee-form-input"
        placeholder="Enter employee name"
          value={formData.name}
          onChange={handleChange}
        autoComplete="off"
                minLength={2}
                maxLength={50}
        autoFocus
          disabled={loading}
          required
        />

            </div>
          </div>

          {/* EMAIL ADDRESS */}

          <div className="employee-form-group">

            <label htmlFor="employee-email">
              Email Address
              <span className="employee-required">
                *
              </span>
            </label>

            <div className="employee-form-input-wrapper">

              <FaEnvelope
                className="employee-form-input-icon"
                aria-hidden="true"
              />

        <input
          id="employee-email"
          type="email"
          name="email"
                className="employee-form-input"
        placeholder="Enter employee email"
          value={formData.email}
          onChange={handleChange}
        autoComplete="off"
          disabled={loading}
          required
        />

            </div>
          </div>

        </section>

        {/* ACCOUNT AND PERMISSIONS */}

        <section className="employee-form-section">

          <div className="employee-form-section-header">

            <div className="employee-form-section-icon">
              <FaUserShield aria-hidden="true" />
            </div>

            <div>
              <h3>Account & Permissions</h3>

              <p>
                Configure account access and role.
              </p>
            </div>

          </div>

          {/* PASSWORD - CREATE MODE ONLY */}

      {!user && (
            <div className="employee-form-group">

          <label htmlFor="employee-password">
            Password
                <span className="employee-required">
                  *
                </span>
          </label>

              <div className="employee-form-input-wrapper">

                <FaLock
                  className="employee-form-input-icon"
                  aria-hidden="true"
                />

          <input
            id="employee-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
            name="password"
                  className="employee-form-input employee-password-input"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            maxLength={50}
                  aria-describedby="employee-password-help"
            disabled={loading}
            required
          />

                <button
                  type="button"
                  className="employee-password-toggle"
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

              <p
                id="employee-password-help"
                className="employee-form-help"
              >
                Use 8–50 characters, with a maximum
                of 72 bytes.
              </p>

            </div>
          )}

          {/* EMPLOYEE ROLE */}

          <div className="employee-form-group">

            <label htmlFor="employee-role">
              Employee Role
              <span className="employee-required">
                *
              </span>
            </label>

            <div className="employee-form-input-wrapper">

              <FaUsers
                className="employee-form-input-icon"
                aria-hidden="true"
              />

        <select
          id="employee-role"
          name="role"
                className="employee-form-select"
          value={formData.role}
          onChange={handleChange}
                aria-describedby="employee-role-help"
        disabled={loading || isCurrentUser}
                required
              >
                <option value="employee">
                  Employee
                </option>

                <option value="manager">
                  Manager
                </option>

                <option value="admin">
                  Admin
                </option>
        </select>

              <FaChevronDown
                className="employee-form-select-chevron"
                aria-hidden="true"
              />

            </div>

            {/* ROLE INFORMATION */}

            <div
              id="employee-role-help"
              className="employee-role-information"
            >
              <FaInfoCircle aria-hidden="true" />

              <div>
                {isCurrentUser ? (
                  <p>
                    You cannot change your own
                    account role.
                  </p>
                ) : (
                  <p>
                    {roleDescriptions[formData.role] ||
                      "Select the appropriate account role."}
                  </p>
                )}
              </div>
            </div>

          </div>

        </section>

      </div>

      {/* FORM FOOTER */}

        <div className="employee-form-footer">

          <Button
            type="submit"
            variant="primary"
            className="employee-form-submit-btn"
            icon={user ? <FaSave /> : <FaUserPlus />}
            loading={loading}
            loadingText="Saving..."
          >
            {user ? "Update Employee" : "Create Employee"}
          </Button>

        </div>
    </form>
  );
}

export default EmployeeForm;
