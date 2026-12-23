
import useAuth from "../../hooks/useAuth";
import { NavLink } from "react-router-dom";

import {
  FaHome,
  FaUsers,
  FaTasks,
  FaUser,
  FaClipboardList,
  FaClipboardCheck,
  FaTimes,
  FaLayerGroup,
} from "react-icons/fa";

function Sidebar({
  isCollapsed,
  isMobileOpen,
  onCloseMobileMenu,
}) {
  const { user } = useAuth();

  // Role-based navigation
  const menuItems = [
    {
      label: "Dashboard",
      path: "/",
      icon: FaHome,
      roles: ["admin", "manager", "employee"],
    },
    {
      label: "Tasks",
      path: "/tasks",
      icon: FaTasks,
      roles: ["admin", "manager"],
    },
    {
      label: "Employees",
      path: "/employees",
      icon: FaUsers,
      roles: ["admin"],
    },
    {
      label: "My Tasks",
      path: "/my-tasks",
      icon: FaClipboardList,
      roles: ["employee"],
    },
    {
      label: "Profile",
      path: "/profile",
      icon: FaUser,
      roles: ["admin", "manager", "employee"],
    },
  ];

  const visibleMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside
      id="app-sidebar"
      className={`sidebar ${
        isCollapsed ? "collapsed" : ""
      } ${isMobileOpen ? "mobile-open" : ""}`}
    >
      {/* Sidebar Brand */}
      <div className="sidebar-header">
        <NavLink
          to="/"
          className="sidebar-brand"
          onClick={onCloseMobileMenu}
          aria-label="TaskFlow Dashboard"
        >
          <div className="sidebar-logo-icon">
            <FaClipboardCheck aria-hidden="true" />
          </div>

          <div className="sidebar-brand-text">
            <p className="sidebar-brand-title">
              TaskFlow
            </p>

            <span>Team Workspace</span>
          </div>
        </NavLink>

        {/* Mobile Close Button */}
        <button
          type="button"
          className="sidebar-mobile-close"
          onClick={onCloseMobileMenu}
          aria-label="Close navigation"
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>

      {/* Navigation */}
      <div className="sidebar-navigation">
        <p className="sidebar-section-label">
          WORKSPACE
        </p>

        <nav
          className="sidebar-menu"
          aria-label="Sidebar Navigation"
        >
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `sidebar-link ${
                    isActive ? "active" : ""
                  }`
                }
                onClick={onCloseMobileMenu}
                title={
                  isCollapsed
                    ? item.label
                    : undefined
                }
                aria-label={item.label}
              >
                <Icon
                  className="sidebar-link-icon"
                  aria-hidden="true"
                />

                <span className="sidebar-link-text">
                  {item.label}
                </span>
        </NavLink>
            );
          })}
      </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">
          <FaLayerGroup aria-hidden="true" />
        </div>

        <div className="sidebar-footer-text">
          <div className="sidebar-footer-title">
            TaskFlow Workspace
          </div>

          <p>Employee Management</p>
    </div>
      </div>
    </aside>
  );
}

export default Sidebar;