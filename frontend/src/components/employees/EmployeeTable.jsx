
import { memo } from "react";
import EmployeeRow from "./EmployeeRow";

function EmployeeTable({ users = [], onEdit, onDelete }) {
  return (
      <table className="employee-table">
      <caption className="tf-sr-only">
          Employee List
        </caption>

      <thead className="employee-table-head">
        <tr>
          <th
            scope="col"
            className="employee-name-column"
          >
            Employee
          </th>

          <th
            scope="col"
            className="employee-role-column"
          >
            Role
          </th>

          <th
            scope="col"
            className="employee-tasks-column"
          >
            Tasks
          </th>

          <th
            scope="col"
            className="employee-joined-column"
          >
            Joined
          </th>

          <th
            scope="col"
            className="employee-actions-column"
          >
            Actions
          </th>
          </tr>
        </thead>

      <tbody className="employee-table-body">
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
            <td
              colSpan={5}
              className="employee-table-empty"
            >
                No employees found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
  );
}

export default memo(EmployeeTable);
