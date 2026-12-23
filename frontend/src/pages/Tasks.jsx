
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  FaPlus,
  FaTasks,
  FaClock,
  FaCheckCircle,
  FaPauseCircle,
  FaExclamationTriangle,
  FaClipboardList,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";
import { toast } from "react-toastify";

import MainLayout from "../components/layout/MainLayout";
import DashboardCard from "../components/dashboard/DashboardCard";

import TaskTable from "../components/tasks/TaskTable";
import TaskForm from "../components/tasks/TaskForm";
import TaskModal from "../components/tasks/TaskModal";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskDetails from "../components/tasks/TaskDetails";
import ConfirmModal from "../components/common/ConfirmModal";
import Button from "../components/common/Button";

import {
  getAllTasks,
  deleteTask,
} from "../services/taskService";

import { getAllUsers } from "../services/userService";
import useAuth from "../hooks/useAuth";

const initialFilters = {
  search: "",
  assignedTo: "",
  status: "",
  priority: "",
  sortBy: "dueDate",
  sortOrder: "asc",
};

function Tasks() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTask, setSelectedTask] = useState(null);
  const [taskDetails, setTaskDetails] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [employees, setEmployees] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);


  const tasksPerPage = 5;

  // ==========================================
  // Fetch Tasks
  // ==========================================

  const fetchTasks = useCallback(
    (signal) =>
      getAllTasks(
        {
    ...filters,
    assignedTo: filters.assignedTo || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    search: filters.search || undefined,
        },
        signal
      ),
    [filters]
  );

  const refreshTasks = useCallback(async () => {
    try {
      const data = await fetchTasks();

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
  }, [fetchTasks]);

  useEffect(() => {
    if (!["admin", "manager"].includes(user?.role)) {
      return undefined;
    }

    let active = true;

    const controller = new AbortController();

    fetchTasks(controller.signal)
      .then((data) => {
        if (active) {
          setTasks(data.tasks || []);
        }
      })
      .catch((error) => {
        if (active && error.code !== "ERR_CANCELED") {
          console.error("Task Error:", error);

          toast.error(
            error.response?.data?.message ||
              "Failed to load tasks"
          );

          setTasks([]);
        }
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, fetchTasks]);

  // ==========================================
  // Fetch Employees
  // ==========================================

  useEffect(() => {
    if (!["admin", "manager"].includes(user?.role)) {
      return undefined;
    }

    let active = true;

    getAllUsers()
      .then((data) => {
        if (active) {
          setEmployees(
            (data.users || []).filter(
              (employee) => employee.role === "employee"
            )
          );
        }
      })
      .catch((error) => {
        toast.error(
          error.response?.data?.message ||
            "Failed to load employees"
        );
      });

    return () => {
      active = false;
    };
  }, [user]);

  // ==========================================
  // Task Statistics
  // ==========================================

  const taskStats = useMemo(
    () => ({
      total: tasks.length,

      pending: tasks.filter(
        (task) => task.status === "pending"
      ).length,

      inProgress: tasks.filter(
        (task) => task.status === "in-progress"
      ).length,

      completed: tasks.filter(
        (task) => task.status === "completed"
      ).length,

      onHold: tasks.filter(
        (task) => task.status === "on-hold"
      ).length,

      critical: tasks.filter(
        (task) => task.priority === "critical"
      ).length,
    }),
    [tasks]
  );

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.assignedTo ||
      filters.status ||
      filters.priority
  );

  // ==========================================
  // Pagination
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(tasks.length / tasksPerPage)
  );

  const visiblePage = Math.min(
    currentPage,
    totalPages
  );

  const indexOfLastTask =
    visiblePage * tasksPerPage;

  const indexOfFirstTask =
    indexOfLastTask - tasksPerPage;

  const currentTasks = tasks.slice(
    indexOfFirstTask,
    indexOfLastTask
  );

  // ==========================================
  // Create / Edit
  // ==========================================

  const handleCreate = () => {
    setSelectedTask(null);
    setShowModal(true);
  };

  const handleEdit = (task) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTaskDetails(updatedTask);

    setTasks((current) =>
      current.map((task) =>
        task._id === updatedTask._id
          ? updatedTask
          : task
      )
    );
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTask(null);
  };

    // ==========================================
    // Delete Task
    // ==========================================

    const handleDelete = (id) => {
      if (isDeleting) return;

      setDeleteId(id);
    };

    const confirmDelete = async () => {
      if (!deleteId || isDeleting) return;

      try {
        setIsDeleting(true);

        const data = await deleteTask(deleteId);

        toast.success(
          data.message || "Task deleted successfully"
        );

        const isLastItemOnPage =
          currentTasks.length === 1 &&
          visiblePage > 1;

        await refreshTasks();

        if (isLastItemOnPage) {
          setCurrentPage(
            Math.max(1, visiblePage - 1)
          );
        }

        setDeleteId(null);

      } catch (error) {
        console.error("Delete Task Error:", error);

        toast.error(
          error.response?.data?.message ||
            "Failed to delete task"
        );

      } finally {
        setIsDeleting(false);
      }
    };

  // ==========================================
  // Task Filters
  // ==========================================

  const clearFilters = () => {
    setFilters(initialFilters);
    setCurrentPage(1);
  };

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    setCurrentPage(1);
  };

  // ==========================================
  // Render
  // ==========================================

  return (
    <MainLayout>
      <div className="task-management-container">

        {/* Page Header */}
        <div className="task-page-header">
          <div className="task-page-heading">
            <span className="task-page-eyebrow">
              WORKSPACE / TASKS
            </span>

            <h1 className="task-page-title">
          Task Management
        </h1>

            <p className="task-page-subtitle">
              Organize, assign and track your team's tasks.
            </p>
          </div>

        <Button
          variant="primary"
          className="task-create-btn"
          icon={<FaPlus />}
          onClick={handleCreate}
        >
          Create Task
        </Button>
      </div>

        {/* Task Statistics */}
        <div className="task-statistics-header">
          <h2>Task Overview</h2>

          <span>
            {hasActiveFilters
              ? "Filtered task statistics"
              : "Task statistics"}
          </span>
        </div>

        <div className="task-statistics-grid">
          {loading ? (
            Array.from({ length: 6 }, (_, index) => (
              <div
                className="dashboard-card-skeleton"
                key={index}
                aria-hidden="true"
              >
                <div className="skeleton skeleton-icon" />
                <div className="skeleton skeleton-label" />
                <div className="skeleton skeleton-value" />
              </div>
            ))
          ) : (
            <>
              <DashboardCard
                title="Total Tasks"
                value={taskStats.total}
                color="#4f46e5"
                icon={<FaTasks />}
              />

              <DashboardCard
                title="Pending"
                value={taskStats.pending}
                color="#d97706"
                icon={<MdPendingActions />}
              />

              <DashboardCard
                title="In Progress"
                value={taskStats.inProgress}
                color="#2563eb"
                icon={<FaClock />}
              />

              <DashboardCard
                title="Completed"
                value={taskStats.completed}
                color="#16a34a"
                icon={<FaCheckCircle />}
              />

              <DashboardCard
                title="On Hold"
                value={taskStats.onHold}
                color="#64748b"
                icon={<FaPauseCircle />}
              />

              <DashboardCard
                title="Critical"
                value={taskStats.critical}
                color="#9333ea"
                icon={<FaExclamationTriangle />}
              />
            </>
          )}
        </div>

        {/* Task List Section */}
        <section className="task-list-section">

          <div className="task-list-header">
            <div className="task-list-heading">
              <h2>
                {hasActiveFilters
                  ? "Filtered Tasks"
                  : "All Tasks"}
              </h2>

              <p>
                Manage and monitor your team's work.
              </p>
            </div>

            {!loading && (
              <span className="task-list-count">
                {tasks.length}{" "}
                {tasks.length === 1 ? "Task" : "Tasks"}
              </span>
            )}
          </div>

          {/* Filters */}
          <div className="task-list-filters">
      <TaskFilters
        filters={filters}
        employees={employees}
        showEmployeeFilter
        onChange={handleFiltersChange}
        onClear={clearFilters}
      />
          </div>

          {/* Loading State */}
      {loading ? (
            <div
              className="task-list-loading"
              role="status"
              aria-label="Loading tasks"
              aria-busy="true"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  className="task-skeleton-row"
                  key={index}
                  aria-hidden="true"
                >
                  <div className="skeleton task-skeleton-name" />
                  <div className="skeleton task-skeleton-user" />
                  <div className="skeleton task-skeleton-status" />
                  <div className="skeleton task-skeleton-actions" />
                </div>
              ))}
        </div>
      ) : tasks.length === 0 ? (

            /* Empty State */
            <div className="task-list-empty">
              <div className="task-empty-icon">
                {hasActiveFilters ? (
                  <FaSearch />
                ) : (
                  <FaClipboardList />
                )}
              </div>

              <h3>
                {hasActiveFilters
                  ? "No matching tasks"
                  : "No tasks found"}
              </h3>

              <p>
                {hasActiveFilters
                  ? "Try adjusting your search or filters."
                  : "Create a task to start managing your team's work."}
              </p>

              {hasActiveFilters ? (
                <Button
                  variant="secondary"
                  className="task-secondary-btn"
                  onClick={clearFilters}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button
                  variant="primary"
                  className="task-create-btn"
                  icon={<FaPlus />}
                  onClick={handleCreate}
                >
                  Create Task
                </Button>
              )}
        </div>
      ) : (

            /* Task Table */
        <div className="task-table-container">
          <TaskTable
            tasks={currentTasks}
            onView={setTaskDetails}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}

      {/* Pagination */}
      {!loading && tasks.length > 0 && (
            <div className="task-pagination-footer">

              <p className="task-pagination-info">
                Showing{" "}
                <strong>{indexOfFirstTask + 1}</strong>
                {" – "}
                <strong>
                  {Math.min(
                    indexOfLastTask,
                    tasks.length
                  )}
                </strong>
                {" of "}
                <strong>{tasks.length}</strong>
                {" tasks"}
              </p>

              <nav
                className="task-pagination"
                aria-label="Task pagination"
              >
          <button
                  type="button"
                  className="task-pagination-nav"
                  aria-label="Previous page"
            disabled={visiblePage === 1}
            onClick={() =>
                    setCurrentPage(
                      Math.max(1, visiblePage - 1)
              )
            }
          >
                  <FaChevronLeft aria-hidden="true" />
                  <span>Previous</span>
          </button>

          {Array.from(
            { length: totalPages },
            (_, index) => (
              <button
                      type="button"
                key={index}
                className={
                  visiblePage === index + 1
                    ? "active"
                    : ""
                }
                      aria-label={`Page ${index + 1}`}
                      aria-current={
                        visiblePage === index + 1
                          ? "page"
                          : undefined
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
                  type="button"
                  className="task-pagination-nav"
                  aria-label="Next page"
            disabled={visiblePage === totalPages}
            onClick={() =>
                    setCurrentPage(
                Math.min(
                  totalPages,
                        visiblePage + 1
                )
              )
            }
          >
                  <span>Next</span>
                  <FaChevronRight aria-hidden="true" />
          </button>
              </nav>
        </div>
      )}
        </section>
      </div>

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
            key={selectedTask?._id || "new"}
            task={selectedTask}
            onTaskCreated={async () => {
              await refreshTasks();
              closeModal();
            }}
            clearSelectedTask={() =>
              setSelectedTask(null)
            }
          />
        </TaskModal>
      )}

      {/* Task Details Modal */}
      {taskDetails && (
        <TaskDetails
          task={taskDetails}
          onClose={() => setTaskDetails(null)}
          onTaskUpdated={handleTaskUpdated}
        />
      )}

      {/* Delete Confirmation */}
        {deleteId && (
          <ConfirmModal
            title="Delete Task"
            message="Are you sure you want to delete this task? This action cannot be undone."
            loading={isDeleting}
            onConfirm={confirmDelete}
            onCancel={() => {
              if (!isDeleting) {
                setDeleteId(null);
              }
            }}
          />
        )}
    </MainLayout>
  );
}

export default Tasks;
