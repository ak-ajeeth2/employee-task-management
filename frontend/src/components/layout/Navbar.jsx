
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

import {
  FaBars,
  FaChevronDown,
  FaUserCircle,
  FaSignOutAlt,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
} from "react-icons/fa";

function Navbar({
  isSidebarCollapsed,
  isMobileMenuOpen,
  onToggleSidebar,
  onToggleMobileMenu,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] =
    useState(false);

  const dropdownRef = useRef(null);
  const profileButtonRef = useRef(null);

  // Generate initials from user name
  const userInitials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0).toUpperCase())
      .join("") || "U";

  // Format user role
  const userRole =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "manager"
        ? "Manager"
        : user?.role === "employee"
          ? "Employee"
          : "User";

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        profileButtonRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isDropdownOpen]);

  // Navigate to profile
  const handleProfile = () => {
    setIsDropdownOpen(false);
    navigate("/profile");
  };

  // Logout
  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
      <header className="navbar">

      {/* Navbar Left */}
      <div className="navbar-left">

        {/* Desktop Sidebar Toggle */}
        <button
          type="button"
          className="sidebar-toggle desktop-toggle"
          onClick={onToggleSidebar}
          aria-label={
            isSidebarCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          aria-expanded={!isSidebarCollapsed}
          aria-controls="app-sidebar"
          title={
            isSidebarCollapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
        >
          {isSidebarCollapsed ? (
            <FaAngleDoubleRight aria-hidden="true" />
          ) : (
            <FaAngleDoubleLeft aria-hidden="true" />
          )}
        </button>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="sidebar-toggle mobile-toggle"
          onClick={onToggleMobileMenu}
          aria-label={
            isMobileMenuOpen
              ? "Close navigation"
              : "Open navigation"
          }
          aria-expanded={isMobileMenuOpen}
          aria-controls="app-sidebar"
        >
          <FaBars aria-hidden="true" />
        </button>

        {/* Workspace Title */}
        <div className="navbar-heading">
          <div className="navbar-title">
            Workspace
          </div>

          <p>Employee Task Management</p>
        </div>
      </div>

      {/* Navbar Right */}
      <div className="navbar-right">
        <div
          className="profile-dropdown"
          ref={dropdownRef}
        >
          {/* Profile Button */}
          <button
            type="button"
            ref={profileButtonRef}
            className={`profile-trigger ${
              isDropdownOpen ? "active" : ""
            }`}
            onClick={() =>
              setIsDropdownOpen((prev) => !prev)
            }
            aria-label="User profile options"
            aria-expanded={isDropdownOpen}
            aria-controls={
              isDropdownOpen
                ? "navbar-profile-dropdown"
                : undefined
            }
          >
            <span
              className="navbar-avatar"
              aria-hidden="true"
            >
              {userInitials}
            </span>

            <span className="navbar-user-details">
              <span className="navbar-user-name">
                {user?.name || "User"}
              </span>

              <span className="navbar-user-role">
                {userRole}
              </span>
            </span>

            <FaChevronDown
              className={`profile-chevron ${
                isDropdownOpen ? "rotated" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Profile Dropdown */}
          {isDropdownOpen && (
            <div
              id="navbar-profile-dropdown"
              className="profile-dropdown-menu"
            >
              <div className="dropdown-user-info">

                <div
                  className="dropdown-avatar"
                  aria-hidden="true"
                >
                  {userInitials}
                </div>

                <div className="dropdown-user-details">

                  <div className="dropdown-user-name">
                    {user?.name || "User"}
                  </div>

                  <p>{user?.email}</p>

                  <span className="dropdown-role">
                    {userRole}
                  </span>

          </div>
        </div>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-item"
                onClick={handleProfile}
              >
                <FaUserCircle aria-hidden="true" />
                <span>My Profile</span>
              </button>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-item dropdown-logout"
                onClick={handleLogout}
              >
                <FaSignOutAlt aria-hidden="true" />
                <span>Sign Out</span>
        </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;