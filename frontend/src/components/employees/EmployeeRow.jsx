import React from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import useAuth from "../../hooks/useAuth";

function EmployeeRow({ user, onEdit, onDelete }) {
  const { user: currentUser } = useAuth();

  const isCurrentUser = currentUser?._id === user?._id;

  const employeeName = user?.name || "Unknown User";
  const employeeEmail = user?.email || "-";
  const role = user?.role || "employee";

  return (
    <tr>
      {/* Employee */}
      <td>
        <div className="employee-info">

          <div className="avatar">
            {employeeName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4>{employeeName}</h4>
            <p>{employeeEmail}</p>
          </div>

        </div>
      </td>


      {/* Role */}
      <td>
        <span
          className={
            role === "admin"
              ? "role admin"
              : "role employee"
          }
        >
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </span>
      </td>


      {/* Task Count */}
      <td>
        <span className="task-badge">
          {user?.taskCount ?? 0}
        </span>
      </td>


      {/* Joined Date */}
      <td>
        {user?.createdAt
          ? new Date(user.createdAt).toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }
            )
          : "-"}
      </td>


      {/* Actions */}
      <td>
        <div
          className="action-buttons"
          style={{ justifyContent: "center" }}
        >

          {/* Edit */}
          <button
            type="button"
            title="Edit Employee"
            aria-label={`Edit ${employeeName}`}
            className="icon-btn edit"
            onClick={() => onEdit(user)}
          >
            <FaEdit />
          </button>


          {/* Delete */}
          <button
            type="button"
            title={
              isCurrentUser
                ? "You cannot delete your own account"
                : "Delete Employee"
            }
            aria-label={
              isCurrentUser
                ? "You cannot delete your own account"
                : `Delete ${employeeName}`
            }
            className="icon-btn delete"
            disabled={isCurrentUser}
            onClick={() => onDelete(user._id)}
          >
            <FaTrash />
          </button>

        </div>
      </td>

    </tr>
  );
}

export default React.memo(EmployeeRow);