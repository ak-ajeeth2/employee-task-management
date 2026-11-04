import React from "react";
import TaskRow from "./TaskRow";

function TaskTable({ tasks, onEdit, onDelete }) {
  return (
    <table className="task-table">
      <caption className="sr-only">
        Task List
      </caption>

      <thead>
        <tr>
          <th>Title</th>
          <th>Assigned To</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Due Date</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        {tasks.map((task) => (
          <TaskRow
            key={task._id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

export default React.memo(TaskTable);