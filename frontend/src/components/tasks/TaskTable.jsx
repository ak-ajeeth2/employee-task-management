
import { memo } from "react";
import TaskRow from "./TaskRow";

function TaskTable({
  tasks = [],
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <table className="task-table">
      <caption className="sr-only">
        Task List
      </caption>

      {/* Table Header */}
      <thead className="task-table-head">
        <tr>
          <th scope="col" className="task-title-column">
            Task Title
          </th>

          <th scope="col" className="task-assignee-column">
            Assigned To
          </th>

          <th scope="col" className="task-priority-column">
            Priority
          </th>

          <th scope="col" className="task-status-column">
            Status
          </th>

          <th scope="col" className="task-date-column">
            Due Date
          </th>

          <th scope="col" className="task-actions-column">
            Actions
          </th>
        </tr>
      </thead>

      {/* Table Body */}
      <tbody className="task-table-body">
        {tasks.map((task) => (
          <TaskRow
            key={task._id}
            task={task}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

export default memo(TaskTable);
