import React, { useEffect, useState } from "react";
import MainLayout from "../components/layout/MainLayout";
import {
  getAllTasks,
  deleteTask,
  getMyTasks,
} from "../services/taskService";
import TaskTable from "../components/tasks/TaskTable";
import TaskForm from "../components/tasks/TaskForm";
import TaskModal from "../components/tasks/TaskModal";
import ConfirmModal from "../components/common/ConfirmModal";
import useAuth from "../hooks/useAuth";
import { toast } from "react-toastify";

function Tasks() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTask, setSelectedTask] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [deleteId, setDeleteId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const tasksPerPage = 5;

  // --------------------------------------------------
  // Fetch Tasks
  // --------------------------------------------------

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const data =
        user?.role === "admin"
          ? await getAllTasks()
          : await getMyTasks();

      setTasks(data.tasks || []);
    } catch (error) {
      console.error("Task Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load tasks"
      );

      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  // --------------------------------------------------
  // Search + Filters
  // --------------------------------------------------

  const filteredTasks = tasks.filter((task) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      task.title?.toLowerCase().includes(search) ||
      task.description?.toLowerCase().includes(search) ||
      task.assignedTo?.name?.toLowerCase().includes(search) ||
      task.assignedTo?.email?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" ||
      task.priority === priorityFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority
    );
  });

  // --------------------------------------------------
  // Reset page when filters change
  // --------------------------------------------------

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    statusFilter,
    priorityFilter,
  ]);

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredTasks.length / tasksPerPage
    )
  );

  // Make sure current page is always valid
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const indexOfLastTask =
    currentPage * tasksPerPage;

  const indexOfFirstTask =
    indexOfLastTask - tasksPerPage;

  const currentTasks = filteredTasks.slice(
    indexOfFirstTask,
    indexOfLastTask
  );

  // --------------------------------------------------
  // Create / Edit
  // --------------------------------------------------

  const handleCreate = () => {
    setSelectedTask(null);
    setShowModal(true);
  };

  const handleEdit = (task) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTask(null);
  };

  // --------------------------------------------------
  // Delete
  // --------------------------------------------------

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      const data = await deleteTask(deleteId);

      toast.success(data.message);

      /*
       * Check whether the deleted task is the
       * only task currently displayed on this page.
       */
      const isLastItemOnPage =
        currentTasks.length === 1 &&
        currentPage > 1;

      await fetchTasks();

      if (isLastItemOnPage) {
        setCurrentPage((prev) =>
          Math.max(1, prev - 1)
        );
      }
    } catch (error) {
      console.error("Delete Task Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to delete task"
      );
    } finally {
      setDeleteId(null);
    }
  };

  // --------------------------------------------------
  // Clear Filters
  // --------------------------------------------------

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <MainLayout>
      <div className="task-header">
        <h1 className="page-title">
          {user?.role === "admin"
            ? "Task Management"
            : "My Tasks"}
        </h1>

        {user?.role === "admin" && (
          <button
            className="create-btn"
            onClick={handleCreate}
          >
            + Create Task
          </button>
        )}
      </div>

      {/* Filters */}

      <div className="filter-container">
        <input
          className="search-input"
          type="text"
          placeholder="Search by title, employee..."
          value={searchTerm}
          onChange={(e) =>
            setSearchTerm(e.target.value)
          }
        />

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
        >
          <option value="all">
            All Status
          </option>

          <option value="pending">
            Pending
          </option>

          <option value="in-progress">
            In Progress
          </option>

          <option value="completed">
            Completed
          </option>
        </select>

        <select
          className="filter-select"
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(e.target.value)
          }
        >
          <option value="all">
            All Priority
          </option>

          <option value="low">
            Low
          </option>

          <option value="medium">
            Medium
          </option>

          <option value="high">
            High
          </option>
        </select>

        <button
          className="clear-btn"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>

      {/* Task Table */}

      {loading ? (
        <div className="loading-state">
          <h3>Loading tasks...</h3>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty-state">
          <h2>No Tasks Found</h2>

          <p>
            Try changing the search or filter
            options.
          </p>
        </div>
      ) : (
        <TaskTable
          tasks={currentTasks}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Pagination */}

      {!loading && filteredTasks.length > 0 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() =>
              setCurrentPage((prev) =>
                Math.max(1, prev - 1)
              )
            }
          >
            ◀ Previous
          </button>

          {Array.from(
            { length: totalPages },
            (_, index) => (
              <button
                key={index}
                className={
                  currentPage === index + 1
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setCurrentPage(index + 1)
                }
              >
                {index + 1}
              </button>
            )
          )}

          <button
            disabled={currentPage === totalPages}
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(
                  totalPages,
                  prev + 1
                )
              )
            }
          >
            Next ▶
          </button>
        </div>
      )}

      {/* Create / Edit Task Modal */}

      {showModal && (
        <TaskModal
          title={
            selectedTask
              ? "Update Task"
              : "Create Task"
          }
          task={selectedTask}
          onClose={closeModal}
        >
          <TaskForm
            task={selectedTask}
            onTaskCreated={async () => {
              await fetchTasks();
              closeModal();
            }}
            clearSelectedTask={() =>
              setSelectedTask(null)
            }
          />
        </TaskModal>
      )}

      {/* Delete Confirmation */}

      {deleteId && (
        <ConfirmModal
          title="Delete Task"
          message="Are you sure you want to delete this task? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </MainLayout>
  );
}

export default Tasks;