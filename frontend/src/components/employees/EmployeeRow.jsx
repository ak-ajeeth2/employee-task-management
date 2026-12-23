
import { memo } from "react";

import {
  FaEdit,
  FaTrash,
  FaUser,
  FaUserShield,
  FaUserTie,
  FaClipboardList,
  FaCalendarAlt,
} from "react-icons/fa";

import useAuth from "../../hooks/useAuth";

// ==========================================
// ROLE CONFIGURATION
// ==========================================

const roleConfig = {
  admin: {
    label: "Admin",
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
// EMPLOYEE INITIALS
// ==========================================

const getInitials = (name) => {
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
// AVATAR COLORS
// ==========================================

const avatarColors = [
  { background: "#eef2ff", color: "#4f46e5" },
  { background: "#f3e8ff", color: "#7c3aed" },
  { background: "#dcfce7", color: "#15803d" },
  { background: "#fce7f3", color: "#be185d" },
  { background: "#dbeafe", color: "#1d4ed8" },
  { background: "#ccfbf1", color: "#0f766e" },
  { background: "#fef3c7", color: "#b45309" },
];

const getAvatarColor = (name) => {
  const colorIndex =
    Array.from(name).reduce(
      (total, character) =>
        total + character.charCodeAt(0),
      0
    ) % avatarColors.length;

  return avatarColors[colorIndex];
};

// ==========================================
// FORMAT JOINED DATE
// ==========================================

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ==========================================
// EMPLOYEE ROW
// ==========================================

function EmployeeRow({ user, onEdit, onDelete }) {
  const { user: currentUser } = useAuth();

  const currentUserId =
    currentUser?._id || currentUser?.id;

  const employeeId = user?._id || user?.id;

  const isCurrentUser = Boolean(
    currentUserId &&
    employeeId &&
    currentUserId === employeeId
  );

  const employeeName = user?.name || "Unknown User";
  const employeeEmail = user?.email || "-";
  const role = user?.role || "employee";

  const initials = getInitials(employeeName);
  const avatarColor = getAvatarColor(employeeName);

  const roleDetails = roleConfig[role] || {
    label: role.charAt(0).toUpperCase() + role.slice(1),
    icon: FaUser,
    className: "unknown",
  };

  const RoleIcon = roleDetails.icon;

  const formattedJoinedDate = formatDate(
    user?.createdAt
  );

  const isDeleteDisabled =
    isCurrentUser || !employeeId;

  const deleteTitle = isCurrentUser
    ? "You cannot delete your own account"
    : !employeeId
      ? "Employee ID is unavailable"
      : "Delete Employee";

  return (
    <tr className="employee-table-row">

      {/* EMPLOYEE INFORMATION */}

      <td className="employee-name-cell">
        <div className="employee-info">

          <div
            className="employee-avatar"
            style={{
              "--avatar-background":
                avatarColor.background,
              "--avatar-color":
                avatarColor.color,
            }}
            aria-hidden="true"
          >
            {initials}
          </div>

          <div className="employee-info-content">

            <div className="employee-name-wrapper">
              <span
                className="employee-name"
                title={employeeName}
              >
                {employeeName}
              </span>

              {isCurrentUser && (
                <span className="employee-current-user">
                  You
                </span>
              )}
            </div>

            <span
              className="employee-email"
              title={employeeEmail}
            >
              {employeeEmail}
            </span>

          </div>
        </div>
      </td>

      {/* ROLE */}

      <td className="employee-role-cell">
        <span
          className={`employee-role-badge ${roleDetails.className}`}
        >
          <RoleIcon aria-hidden="true" />

          <span>{roleDetails.label}</span>
        </span>
      </td>

      {/* TASK COUNT */}

      <td className="employee-tasks-cell">
        <span className="employee-task-badge">
          <FaClipboardList aria-hidden="true" />

          <span>{user?.taskCount ?? 0}</span>
        </span>
      </td>

      {/* JOINED DATE */}

      <td className="employee-joined-cell">
        <div className="employee-joined-date">
          <FaCalendarAlt aria-hidden="true" />

          <span>{formattedJoinedDate}</span>
        </div>
      </td>

      {/* ACTIONS */}

      <td className="employee-actions-cell">
        <div className="employee-action-buttons">

          {/* EDIT EMPLOYEE */}

          <button
            type="button"
            className="employee-action-btn employee-edit-btn"
            title="Edit Employee"
            aria-label={`Edit ${employeeName}`}
            onClick={() => onEdit(user)}
          >
            <FaEdit aria-hidden="true" />
          </button>

          {/* DELETE EMPLOYEE */}

          <button
            type="button"
            className="employee-action-btn employee-delete-btn"
            title={deleteTitle}
            aria-label={
              isDeleteDisabled
                ? deleteTitle
                : `Delete ${employeeName}`
            }
            disabled={isDeleteDisabled}
            onClick={() => {
              if (!isDeleteDisabled) {
                onDelete(employeeId);
              }
            }}
          >
            <FaTrash aria-hidden="true" />
          </button>

        </div>
      </td>

    </tr>
  );
}

export default memo(EmployeeRow);
