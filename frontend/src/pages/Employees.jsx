
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  FaPlus,
  FaUsers,
  FaUserShield,
  FaUserTie,
  FaUser,
  FaSearch,
  FaFilter,
  FaUndo,
  FaTimes,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import { toast } from "react-toastify";
import MainLayout from "../components/layout/MainLayout";
import DashboardCard from "../components/dashboard/DashboardCard";
import EmployeeTable from "../components/employees/EmployeeTable";
import EmployeeModal from "../components/employees/EmployeeModal";
import EmployeeForm from "../components/employees/EmployeeForm";
import ConfirmModal from "../components/common/ConfirmModal";
import Button from "../components/common/Button";

import {
  getAllUsers,
  deleteUser,
} from "../services/userService";

import useAuth from "../hooks/useAuth";

function Employees() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const usersPerPage = 5;

  // ==========================================
  // FETCH USERS
  // ==========================================

  const fetchUsers = useCallback(() => getAllUsers(), []);

  const refreshUsers = async () => {
    try {
      const data = await fetchUsers();

      setUsers(data.users || []);
    } catch (error) {
      console.error("Fetch Users Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load employees"
      );
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    if (user?.role !== "admin") {
      return undefined;
    }

    let active = true;

    fetchUsers()
      .then((data) => {
        if (active) {
          setUsers(data.users || []);
        }
      })
      .catch((error) => {
        if (active) {
          console.error("Fetch Users Error:", error);

          toast.error(
            error.response?.data?.message ||
              "Failed to load employees"
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user, fetchUsers]);

  // ==========================================
  // SEARCH AND ROLE FILTER
  // ==========================================

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return users.filter((employee) => {
      const matchesSearch =
        employee.name?.toLowerCase().includes(search) ||
        employee.email?.toLowerCase().includes(search);

      const matchesRole =
        roleFilter === "all" ||
        employee.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) || roleFilter !== "all";

  // ==========================================
  // PAGINATION
  // ==========================================


  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / usersPerPage)
  );

  const visiblePage = Math.min(
    Math.max(currentPage, 1),
    totalPages
  );

  if (currentPage !== visiblePage) {
    setCurrentPage(visiblePage);
  }

  const indexOfLast = visiblePage * usersPerPage;
  const indexOfFirst = indexOfLast - usersPerPage;

  const currentUsers = filteredUsers.slice(
    indexOfFirst,
    indexOfLast
  );


  // ==========================================
  // EMPLOYEE STATISTICS
  // ==========================================

  const employeeStats = useMemo(
    () => ({
      total: users.length,

      admins: users.filter(
    (employee) => employee.role === "admin"
      ).length,

      managers: users.filter(
    (employee) => employee.role === "manager"
      ).length,

      employees: users.filter(
    (employee) => employee.role === "employee"
      ).length,
    }),
    [users]
  );

  // ==========================================
  // CREATE EMPLOYEE
  // ==========================================

  const handleCreate = () => {
    setSelectedUser(null);
    setShowModal(true);
  };

  // ==========================================
  // EDIT EMPLOYEE
  // ==========================================

  const handleEdit = (employee) => {
    setSelectedUser(employee);
    setShowModal(true);
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  // ==========================================
  // DELETE EMPLOYEE
  // ==========================================

    const handleDelete = (id) => {
      if (!id || isDeleting) return;

      const currentUserId = user?._id || user?.id;

      if (id === currentUserId) {
        toast.error("You cannot delete your own account.");
        return;
      }

      setDeleteId(id);
    };

  const confirmDelete = async () => {
    if (!deleteId || isDeleting) return;

    const currentUserId = user?._id || user?.id;

    if (deleteId === currentUserId) {
      toast.error("You cannot delete your own account.");
      setDeleteId(null);
      return;
    }

    setIsDeleting(true);

    try {
      const data = await deleteUser(deleteId);

      toast.success(
        data.message || "Employee deleted successfully"
      );

      setUsers((prev) =>
        prev.filter(
          (employee) => employee._id !== deleteId
        )
      );

      setDeleteId(null);
    } catch (error) {
      console.error("Delete Employee Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to delete employee"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const handleClearFilters = () => {
    setSearchTerm("");
    setRoleFilter("all");
    setCurrentPage(1);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <MainLayout>
      <div className="employee-management-container">

        {/* PAGE HEADER */}

        <div className="employee-page-header">
          <div className="employee-page-heading">
            <span className="employee-page-eyebrow">
              WORKSPACE / EMPLOYEES
            </span>

            <h1 className="employee-page-title">
          Employee Management
        </h1>

            <p className="employee-page-subtitle">
              Manage your team members and their roles.
            </p>
          </div>

        {user?.role === "admin" && (
          <Button
            variant="primary"
            className="employee-create-btn"
            icon={<FaPlus />}
            onClick={handleCreate}
          >
            Create Employee
          </Button>
        )}
      </div>

        {/* EMPLOYEE STATISTICS */}

        <div className="employee-statistics-header">
          <h2>Team Overview</h2>
          <span>Employee statistics</span>
        </div>

        <div className="employee-statistics-grid">
          {loading ? (
            Array.from({ length: 4 }, (_, index) => (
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
          title="Total Users"
                value={employeeStats.total}
                color="#4f46e5"
          icon={<FaUsers />}
        />

        <DashboardCard
          title="Admins"
                value={employeeStats.admins}
          color="#9333ea"
          icon={<FaUserShield />}
        />

        <DashboardCard
          title="Managers"
                value={employeeStats.managers}
          color="#ea580c"
          icon={<FaUserTie />}
        />

        <DashboardCard
          title="Employees"
                value={employeeStats.employees}
          color="#16a34a"
                icon={<FaUser />}
        />
            </>
          )}
        </div>

        {/* EMPLOYEE LIST */}

        <section className="employee-list-section">

          <div className="employee-list-header">
            <div className="employee-list-heading">
              <h2>
                {hasActiveFilters
                  ? "Filtered Employees"
                  : "All Employees"}
              </h2>

              <p>
                View and manage your team members.
              </p>
      </div>

            {!loading && (
              <span className="employee-list-count">
                {filteredUsers.length}{" "}
                {filteredUsers.length === 1
                  ? "User"
                  : "Users"}
              </span>
            )}
          </div>

          {/* SEARCH AND FILTERS */}

          <div className="employee-filters">

            <div className="employee-filter-header">
              <div className="employee-filter-heading">
                <FaFilter aria-hidden="true" />
                <h3>Search & Filters</h3>
              </div>

              <Button
                variant="secondary"
                className="employee-clear-filters-btn"
                icon={<FaUndo />}
                onClick={handleClearFilters}
                disabled={!searchTerm && roleFilter === "all"}
              >
                Clear Filters
              </Button>
            </div>

            <div className="employee-filter-grid">

              {/* SEARCH */}

              <div className="employee-filter-field">
                <label
                  htmlFor="employee-search"
                  className="employee-filter-label"
                >
                  Search Employees
                </label>

                <div className="employee-search-wrapper">
                  <FaSearch
                    className="employee-search-icon"
                    aria-hidden="true"
                  />

        <input
                    id="employee-search"
                    className="employee-search-input"
                    type="search"
                    placeholder="Search by name or email..."
          value={searchTerm}
                    onChange={(event) => {
                      setSearchTerm(event.target.value);
            setCurrentPage(1);
          }}
        />

                  {searchTerm && (
                    <button
                      type="button"
                      className="employee-search-clear"
                      aria-label="Clear employee search"
                      onClick={() => {
                        setSearchTerm("");
                        setCurrentPage(1);
                      }}
                    >
                      <FaTimes aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* ROLE FILTER */}

              <div className="employee-filter-field">
                <label
                  htmlFor="employee-role-filter"
                  className="employee-filter-label"
                >
                  Role
                </label>

                <div className="employee-select-wrapper">
                  <FaUsers
                    className="employee-filter-icon"
                    aria-hidden="true"
                  />

        <select
                    id="employee-role-filter"
                    className="employee-filter-select"
          value={roleFilter}
                    onChange={(event) => {
                      setRoleFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="employee">Employee</option>
        </select>

                  <FaChevronDown
                    className="employee-select-chevron"
                    aria-hidden="true"
                  />
                </div>
      </div>

            </div>
          </div>

          {/* LOADING STATE */}

      {loading ? (
            <div
              className="employee-list-loading"
              role="status"
              aria-label="Loading employees"
              aria-busy="true"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  className="employee-skeleton-row"
                  key={index}
                  aria-hidden="true"
                >
                  <div className="skeleton employee-skeleton-avatar" />
                  <div className="skeleton employee-skeleton-name" />
                  <div className="skeleton employee-skeleton-email" />
                  <div className="skeleton employee-skeleton-role" />
                  <div className="skeleton employee-skeleton-actions" />
                </div>
              ))}
        </div>

      ) : filteredUsers.length === 0 ? (

            /* EMPTY STATE */

            <div className="employee-list-empty">
              <div className="employee-empty-icon">
                {hasActiveFilters ? (
                  <FaSearch aria-hidden="true" />
                ) : (
                  <FaUsers aria-hidden="true" />
                )}
              </div>

              <h3>
                {hasActiveFilters
                  ? "No matching employees"
                  : "No employees found"}
              </h3>

              <p>
                {hasActiveFilters
                  ? "Try adjusting your search or role filter."
                  : "Add team members to start managing your workspace."}
              </p>

              {hasActiveFilters ? (
                <Button
                  variant="secondary"
                  className="employee-secondary-btn"
                  onClick={handleClearFilters}
                >
                  Clear Filters
                </Button>
              ) : (
                user?.role === "admin" && (
                  <Button
                    variant="primary"
                    className="employee-create-btn"
                    icon={<FaPlus />}
                    onClick={handleCreate}
                  >
                    Create Employee
                  </Button>
                )
              )}
        </div>

      ) : (

            /* EMPLOYEE TABLE */

            <div className="employee-list-table-wrapper">
        <EmployeeTable
          users={currentUsers}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
            </div>
          )}

          {/* PAGINATION */}

          {!loading && filteredUsers.length > 0 && (
            <div className="employee-pagination-footer">

              <p className="employee-pagination-info">
                Showing{" "}
                <strong>{indexOfFirst + 1}</strong>
                {" – "}
                <strong>
                  {Math.min(indexOfLast, filteredUsers.length)}
                </strong>
                {" of "}
                <strong>{filteredUsers.length}</strong>
                {" users"}
              </p>

              <nav
                className="employee-pagination"
                aria-label="Employee pagination"
              >
            <button
                  type="button"
                  className="employee-pagination-nav"
                  disabled={visiblePage === 1}
                  aria-label="Previous page"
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
                  className="employee-pagination-nav"
                  disabled={visiblePage === totalPages}
                  aria-label="Next page"
              onClick={() =>
                setCurrentPage(
                      Math.min(totalPages, visiblePage + 1)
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

      {/* CREATE / EDIT EMPLOYEE MODAL */}

      {showModal && (
        <EmployeeModal
          title={
            selectedUser
              ? "Edit Employee"
              : "Create Employee"
          }
          user={selectedUser}
          onClose={handleCloseModal}
        >
         <EmployeeForm
          key={selectedUser?._id || "new"}
          user={selectedUser}
          onUserCreated={async () => {
            await refreshUsers();
            handleCloseModal();
          }}
        />
        </EmployeeModal>
      )}

      {/* DELETE CONFIRMATION */}

      {deleteId && (
        <ConfirmModal
          title="Delete Employee"
          message="Are you sure you want to remove this employee? This action cannot be undone."
          onConfirm={confirmDelete}
          onCancel={() => {
            if (!isDeleting) {
              setDeleteId(null);
            }
          }}
          loading={isDeleting}
        />
      )}
    </MainLayout>
  );
}

export default Employees;
