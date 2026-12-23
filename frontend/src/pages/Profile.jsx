
import { useCallback, useEffect, useRef, useState, } from "react";

import {
  FaUser,
  FaUserShield,
  FaUserTie,
  FaEnvelope,
  FaExclamationCircle,
  FaRedo,
} from "react-icons/fa";

import MainLayout from "../components/layout/MainLayout";
import ProfileCard from "../components/profile/ProfileCard";
import PasswordCard from "../components/profile/PasswordCard";
import { getProfile } from "../services/userService";
import useAuth from "../hooks/useAuth";
import { toast } from "react-toastify";

// ==========================================
// ROLE CONFIGURATION
// ==========================================

const roleConfig = {
  admin: {
    label: "Administrator",
    icon: FaUserShield,
    className: "admin",
  },

  manager: {
    label: "Manager",
    icon: FaUserTie,
    className: "manager",
  },

  employee: {
    label: "Employee",
    icon: FaUser,
    className: "employee",
  },
};

// ==========================================
// PROFILE INITIALS
// ==========================================

const getInitials = (name = "") => {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
};

// ==========================================
// PROFILE PAGE
// ==========================================

function Profile() {
  const { updateUser } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  // ==========================================
  // FETCH USER PROFILE
  // ==========================================

  const fetchProfile = useCallback(async () => {
    const currentRequest = ++requestId.current;

    try {
      const data = await getProfile();

      // Ignore outdated requests

      if (currentRequest !== requestId.current) {
        return;
      }
      setError("");

      if (!data.user) {
        setUser(null);
        setError("User profile not found");
        return;
      }

      setUser(data.user);

      // Synchronize authentication context

      updateUser(data.user);

    } catch (error) {
      if (currentRequest !== requestId.current) {
        return;
      }

      const message =
        error.response?.data?.message ||
        "Failed to load profile";

      setError(message);

      toast.error(message);

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [updateUser]);

  // ==========================================
  // INITIAL PROFILE LOADING
  // ==========================================

  useEffect(() => {
    const currentRequest = ++requestId.current;

    getProfile()
      .then((data) => {
        if (currentRequest !== requestId.current) {
          return;
        }

        if (!data.user) {
          setUser(null);
          setError("User profile not found");
          return;
        }

        setError("");
        setUser(data.user);
        updateUser(data.user);
      })
      .catch((error) => {
        if (currentRequest !== requestId.current) {
          return;
        }

        const message =
          error.response?.data?.message ||
          "Failed to load profile";

        setError(message);
        toast.error(message);
      })
      .finally(() => {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      });

    return () => {
      requestId.current += 1;
    };
  }, [updateUser]);


  // ==========================================
  // RETRY PROFILE REQUEST
  // ==========================================

  const handleRetry = () => {
    setError("");
    setLoading(true);
    fetchProfile();
  };

  // ==========================================
  // PROFILE INFORMATION
  // ==========================================

  const profileName =
    user?.name || "Unknown User";

  const profileEmail =
    user?.email || "-";

  const initials = getInitials(profileName);

  const roleDetails =
    roleConfig[user?.role] || {
      label: user?.role || "User",
      icon: FaUser,
      className: "unknown",
    };

  const RoleIcon = roleDetails.icon;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <MainLayout>
      <div className="profile-page-container">

        {/* PAGE HEADER */}

        <div className="profile-page-header">

          <span className="profile-page-eyebrow">
            WORKSPACE / PROFILE
          </span>

          <h1 className="profile-page-title">
            My Profile
          </h1>

          <p className="profile-page-subtitle">
            Manage your personal information and
            account security.
          </p>

        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="profile-page-loading" role="status" aria-label="Loading profile" aria-busy="true" >

            <div className="profile-summary-skeleton" aria-hidden="true" >
              <div className="profile-skeleton-banner" />

              <div className="profile-skeleton-summary">

                <div className="profile-skeleton-avatar" />

                <div className="profile-skeleton-details">
                  <div className="profile-skeleton-line profile-skeleton-name" />

                  <div className="profile-skeleton-line profile-skeleton-email" />

                  <div className="profile-skeleton-line profile-skeleton-role" />
                </div>

              </div>
            </div>

            <div className="profile-content-grid">

              {Array.from(
                { length: 2 },
                (_, index) => (
                  <div  key={index} className="profile-card-skeleton" aria-hidden="true">

                    <div className="profile-skeleton-line profile-skeleton-heading" />

                    <div className="profile-skeleton-line profile-skeleton-input" />

                    <div className="profile-skeleton-line profile-skeleton-input" />

                    <div className="profile-skeleton-line profile-skeleton-button" />

                  </div>
                )
              )}

            </div>
          </div>

        ) : !user ? (

          /* ERROR STATE */

          <div className="profile-page-error" role="alert">

            <div className="profile-error-icon">
              <FaExclamationCircle aria-hidden="true" />
            </div>

            <h2>Unable to load profile</h2>
            <p> {error || "User profile not found."} </p>

            <button type="button" className="profile-retry-btn" onClick={handleRetry}>
              <FaRedo aria-hidden="true" />
              <span>Try Again</span>
            </button>

          </div>

        ) : (

          <>

            {/* PROFILE SUMMARY */}

            <section className="profile-summary-card" aria-label="Account overview" >

              <div className="profile-summary-banner" aria-hidden="true" />

              <div className="profile-summary-content">

                <div className="profile-summary-identity">

                  <div className="profile-summary-avatar" aria-hidden="true" >
                    {initials}
                  </div>

                  <div className="profile-summary-details">

                    <h2 className="profile-summary-name">
                      {profileName}
                    </h2>

                    <div className="profile-summary-email">
                      <FaEnvelope aria-hidden="true" />
                      <span>{profileEmail}</span>
                    </div>

                    <span className={`profile-summary-role ${roleDetails.className}`}>
                      <RoleIcon aria-hidden="true" />
                      <span>{roleDetails.label}</span>
                    </span>

                  </div>
                </div>

              </div>
            </section>

            {/* PROFILE REFRESH ERROR */}

            {error && (
              <div className="profile-refresh-error" role="alert" >
                <FaExclamationCircle aria-hidden="true" />
                <span>{error}</span>
                <button type="button" className="profile-retry-btn" onClick={handleRetry}>
                  <FaRedo aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* PROFILE AND SECURITY CARDS */}

            <div className="profile-content-grid">

              <ProfileCard user={user} refresh={fetchProfile}/>

              <PasswordCard />

            </div>

          </>
        )}

      </div>
    </MainLayout>
  );
}

export default Profile;
