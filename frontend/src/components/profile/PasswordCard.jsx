
import { useState } from "react";

import {
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaCheckCircle,
  FaRegCircle,
} from "react-icons/fa";

import { changePassword } from "../../services/userService";
import { toast } from "react-toastify";
import Button from "../common/Button";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialVisibility = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

// ==========================================
// PASSWORD FIELD CONFIGURATION
// ==========================================

const passwordFields = [
  {
    id: "current-password",
    name: "currentPassword",
    label: "Current Password",
    placeholder: "Enter current password",
    autoComplete: "current-password",
  },
  {
    id: "new-password",
    name: "newPassword",
    label: "New Password",
    placeholder: "Enter new password",
    autoComplete: "new-password",
    minLength: 8,
    maxLength: 50,
  },
  {
    id: "confirm-password",
    name: "confirmPassword",
    label: "Confirm Password",
    placeholder: "Confirm new password",
    autoComplete: "new-password",
    minLength: 8,
    maxLength: 50,
  },
];

// ==========================================
// PASSWORD CARD
// ==========================================

function PasswordCard() {
  const [form, setForm] = useState({
    ...initialForm,
  });

  const [showPassword, setShowPassword] = useState({
    ...initialVisibility,
  });

  const [loading, setLoading] = useState(false);

  // ==========================================
  // LIVE PASSWORD VALIDATION
  // ==========================================

  const hasValidLength =
    form.newPassword.length >= 8 &&
    form.newPassword.length <= 50;

  const hasValidByteLength =
    new TextEncoder().encode(form.newPassword)
      .length <= 72;

  const isDifferentPassword = Boolean(
    form.currentPassword &&
    form.newPassword &&
    form.currentPassword !== form.newPassword
  );

  const passwordsMatch = Boolean(
    form.newPassword &&
    form.confirmPassword &&
    form.newPassword === form.confirmPassword
  );

  const canSubmit = Boolean(
    form.currentPassword &&
    hasValidLength &&
    hasValidByteLength &&
    isDifferentPassword &&
    passwordsMatch
  );

  const passwordRequirements = [
    {
      label: "Between 8 and 50 characters",
      valid: hasValidLength,
    },
    {
      label: "Maximum of 72 bytes",
      valid: Boolean(
        form.newPassword && hasValidByteLength
      ),
    },
    {
      label: "Different from current password",
      valid: isDifferentPassword,
    },
    {
      label: "New and confirm passwords match",
      valid: passwordsMatch,
    },
  ];

  // ==========================================
  // HANDLE INPUT CHANGES
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // TOGGLE PASSWORD VISIBILITY
  // ==========================================

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    // Required fields validation

    if (
      !form.currentPassword ||
      !form.newPassword ||
      !form.confirmPassword
    ) {
      return toast.error("Please fill all fields");
    }

    // Confirm password validation

    if (!passwordsMatch) {
      return toast.error("Passwords do not match");
    }

    // Password length validation

    if (!hasValidLength || !hasValidByteLength) {
      return toast.error(
        "Password must be between 8 and 50 characters and at most 72 bytes"
      );
    }

    // Prevent using the same password

    if (!isDifferentPassword) {
      return toast.error(
        "New password must be different from current password"
      );
    }

    setLoading(true);

    try {
      const data = await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      toast.success(
        data.message ||
          "Password changed successfully"
      );

      // Reset form after successful update

      setForm({ ...initialForm });

      setShowPassword({
        ...initialVisibility,
      });

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to change password"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER PASSWORD CARD
  // ==========================================

  return (
    <section
      className="profile-card profile-password-card"
      aria-labelledby="profile-password-title"
    >

      {/* CARD HEADER */}

      <header className="profile-card-header">

        <div className="profile-card-header-icon">
          <FaLock aria-hidden="true" />
        </div>

        <div className="profile-card-heading">

          <h2 id="profile-password-title">
            Change Password
          </h2>

          <p>
            Manage your password and account security.
          </p>

        </div>

      </header>

      {/* PASSWORD FORM */}

      <form
        className="profile-form"
        onSubmit={handleSubmit}
        aria-busy={loading}
      >

        <div className="profile-form-body">

          {/* PASSWORD FIELDS */}

          <section className="profile-form-section">

            {passwordFields.map((field) => (
              <div
                className="profile-form-group"
                key={field.name}
              >

                <label htmlFor={field.id}>
                  {field.label}

                  <span className="profile-required">
                    *
                  </span>
                </label>

                <div className="profile-input-wrapper">

                  <FaLock
                    className="profile-input-icon"
                    aria-hidden="true"
                  />

                  <input
                    id={field.id}
                    type={
                      showPassword[field.name]
                        ? "text"
                        : "password"
                    }
                    name={field.name}
                    className="profile-form-input profile-password-input"
                    placeholder={field.placeholder}
                    value={form[field.name]}
                    onChange={handleChange}
                    autoComplete={field.autoComplete}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    aria-describedby={
                      field.name === "currentPassword"
                        ? undefined
                        : "profile-password-requirements"
                    }
                    disabled={loading}
                    required
                  />

                  {/* PASSWORD VISIBILITY */}

                  <button
                    type="button"
                    className="profile-password-toggle"
                    onClick={() =>
                      togglePassword(field.name)
                    }
                    aria-label={`${
                      showPassword[field.name]
                        ? "Hide"
                        : "Show"
                    } ${field.label.toLowerCase()}`}
                    title={
                      showPassword[field.name]
                        ? "Hide password"
                        : "Show password"
                    }
                    disabled={loading}
                  >

                    {showPassword[field.name] ? (
                      <FaEyeSlash aria-hidden="true" />
                    ) : (
                      <FaEye aria-hidden="true" />
                    )}

                  </button>

                </div>

              </div>
            ))}

          </section>

          {/* PASSWORD REQUIREMENTS */}

          <section
            id="profile-password-requirements"
            className="profile-password-requirements"
            aria-labelledby="password-requirements-title"
          >

            <h3 id="password-requirements-title">
              Password Requirements
            </h3>

            <ul className="profile-password-checklist">

              {passwordRequirements.map((requirement) => (
                <li
                  key={requirement.label}
                  className={`profile-password-rule ${
                    requirement.valid
                      ? "valid"
                      : "pending"
                  }`}
                >

                  {requirement.valid ? (
                    <FaCheckCircle aria-hidden="true" />
                  ) : (
                    <FaRegCircle aria-hidden="true" />
                  )}

                  <span>{requirement.label}</span>

                  <span className="tf-sr-only">
                    {requirement.valid
                      ? " — Met"
                      : " — Not met"}
                  </span>

                </li>
              ))}

            </ul>

          </section>

          {/* SECURITY INFORMATION */}

          <div className="profile-security-note">

            <FaShieldAlt aria-hidden="true" />

            <div>

              <h4>Keep your account secure</h4>

              <p>
                Use a unique password and avoid
                sharing it with others.
              </p>

            </div>

          </div>

        </div>

       {/* FORM FOOTER */}

        <footer className="profile-form-footer profile-password-footer">

          <Button
            type="submit"
            variant="primary"
            className="profile-submit-btn"
            icon={<FaShieldAlt />}
            loading={loading}
            loadingText="Updating..."
            disabled={!canSubmit}
          >
            Update Password
          </Button>

        </footer>

      </form>

    </section>
  );
}

export default PasswordCard;
