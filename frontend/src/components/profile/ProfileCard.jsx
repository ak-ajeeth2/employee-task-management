
import { useState } from "react";

import {
  FaUser,
  FaEnvelope,
  FaUserShield,
  FaCalendarAlt,
  FaLock,
  FaSave,
  FaInfoCircle,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

import { updateProfile } from "../../services/userService";
import { toast } from "react-toastify";
import useAuth from "../../hooks/useAuth";
import Button from "../common/Button";

// ==========================================
// ROLE LABELS
// ==========================================

const roleLabels = {
  admin: "Administrator",
  manager: "Manager",
  employee: "Employee",
};

// ==========================================
// PROFILE CARD
// ==========================================


function ProfileCard({ user, refresh }) {
  const { updateUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const userId = user?._id || user?.id || "";
  const userName = user?.name || "";
  const userEmail = user?.email || "";

  const [form, setForm] = useState({
    name: userName,
    email: userEmail,
  });

  // ==========================================
  // SYNCHRONIZE FORM WITH USER PROFILE
  // ==========================================

  const [previousProfile, setPreviousProfile] = useState({
    id: userId,
    name: userName,
    email: userEmail,
  });

  if (
    previousProfile.id !== userId ||
    previousProfile.name !== userName ||
    previousProfile.email !== userEmail
  ) {
    setPreviousProfile({
      id: userId,
      name: userName,
      email: userEmail,
    });

    setForm({
      name: userName,
      email: userEmail,
    });
  }

  // ==========================================
  // CHECK UNSAVED CHANGES
  // ==========================================

  const hasChanges =
    form.name.trim() !== (user?.name || "").trim() ||
    form.email.trim().toLowerCase() !==
      (user?.email || "").trim().toLowerCase();

  // ==========================================
  // ACCOUNT INFORMATION
  // ==========================================

  const roleLabel = roleLabels[user?.role] || user?.role || "-";

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : "-";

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
  // UPDATE PROFILE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    // Required fields validation

    if (!name || !email) {
      return toast.error(
        "All fields are required"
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

    // Prevent unnecessary API requests

    if (!hasChanges) {
      return toast.info("No changes to save");
    }

    setLoading(true);

    try {
      const data = await updateProfile({
        name,
        email,
      });

      // Synchronize authentication context

      updateUser(
        data.user || {
          id: user._id || user.id,
          name,
          email,
        }
      );

      setForm({ name, email });

      toast.success(
        data.message ||
          "Profile updated successfully"
      );

      // Refresh profile details

      await refresh();

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER PROFILE CARD
  // ==========================================

  return (
    <section
      className="profile-card profile-information-card"
      aria-labelledby="profile-information-title"
    >

      {/* CARD HEADER */}

      <header className="profile-card-header">

        <div className="profile-card-header-icon">
          <FaUser aria-hidden="true" />
        </div>

        <div className="profile-card-heading">

          <h2 id="profile-information-title">
            Personal Information
          </h2>

          <p>
            Manage your personal details.
          </p>

        </div>

      </header>

      {/* PROFILE FORM */}

      <form
        className="profile-form"
        onSubmit={handleSubmit}
        aria-busy={loading}
      >

        <div className="profile-form-body">

          {/* PERSONAL DETAILS */}

          <section className="profile-form-section">

            {/* FULL NAME */}

            <div className="profile-form-group">

              <div className="profile-form-label-row">

                <label htmlFor="profile-name">
                  Full Name
                  <span className="profile-required">
                    *
                  </span>
                </label>

                <span className="profile-character-count">
                  {form.name.length}/50
                </span>

              </div>

              <div className="profile-input-wrapper">

                <FaUser
                  className="profile-input-icon"
                  aria-hidden="true"
                />

                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  className="profile-form-input"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  minLength={2}
                  maxLength={50}
                  disabled={loading}
                  required
                />

              </div>
            </div>

            {/* EMAIL ADDRESS */}

            <div className="profile-form-group">

              <label htmlFor="profile-email">
                Email Address
                <span className="profile-required">
                  *
                </span>
              </label>

              <div className="profile-input-wrapper">

                <FaEnvelope
                  className="profile-input-icon"
                  aria-hidden="true"
                />

                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  className="profile-form-input"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={loading}
                  required
                />

              </div>
            </div>

          </section>

          {/* ACCOUNT INFORMATION */}

          <section className="profile-form-section">

            <div className="profile-section-heading">

              <FaUserShield aria-hidden="true" />

              <h3>Account Information</h3>

            </div>

            {/* ACCOUNT ROLE */}

            <div className="profile-form-group">

              <label htmlFor="profile-role">
                Account Role
              </label>

              <div className="profile-input-wrapper">

                <FaUserShield
                  className="profile-input-icon"
                  aria-hidden="true"
                />

                <input
                  id="profile-role"
                  type="text"
                  className="profile-form-input profile-readonly-input"
                  value={roleLabel}
                  readOnly
                />

                <FaLock
                  className="profile-readonly-icon"
                  aria-hidden="true"
                />

              </div>
            </div>

            {/* JOINED DATE */}

            <div className="profile-form-group">

              <label htmlFor="profile-joined">
                Member Since
              </label>

              <div className="profile-input-wrapper">

                <FaCalendarAlt
                  className="profile-input-icon"
                  aria-hidden="true"
                />

                <input
                  id="profile-joined"
                  type="text"
                  className="profile-form-input profile-readonly-input"
                  value={joinedDate}
                  readOnly
                />

                <FaLock
                  className="profile-readonly-icon"
                  aria-hidden="true"
                />

              </div>
            </div>

            {/* ACCOUNT INFORMATION MESSAGE */}

            <div className="profile-information-note">

              <FaInfoCircle aria-hidden="true" />

              <p>
                Account role and joining date
                cannot be modified here.
              </p>

            </div>

          </section>

        </div>

        {/* FORM FOOTER */}

        <footer className="profile-form-footer">

          {/* UNSAVED CHANGES INDICATOR */}

          <div
            className={`profile-change-indicator ${
              hasChanges ? "unsaved" : "saved"
            }`}
            role="status"
          >

            {hasChanges ? (
              <FaExclamationCircle aria-hidden="true" />
            ) : (
              <FaCheckCircle aria-hidden="true" />
            )}

            <span>
              {hasChanges
                ? "Unsaved changes"
                : "No unsaved changes"}
            </span>

          </div>

          {/* SAVE BUTTON */}

            <Button
              type="submit"
              variant="primary"
              className="profile-submit-btn"
              icon={<FaSave />}
              loading={loading}
              loadingText="Saving..."
              disabled={!hasChanges}
            >
              Save Changes
            </Button>

        </footer>

      </form>

    </section>
  );
}

export default ProfileCard;
