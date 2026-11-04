import React, { memo } from "react";
import EmployeeRow from "./EmployeeRow";

function EmployeeTable({ users = [], onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="employee-table">
        <caption className="sr-only">
          Employee List
        </caption>

        <thead>
          <tr>
            <th>Employee</th>
            <th>Role</th>
            <th>Tasks</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.length > 0 ? (
            users.map((user) => (
              <EmployeeRow
                key={user._id}
                user={user}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          ) : (
            <tr>
              <td colSpan="5" className="empty-table">
                No employees found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default memo(EmployeeTable);