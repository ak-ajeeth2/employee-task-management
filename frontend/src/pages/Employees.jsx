import React, { useEffect, useMemo, useState } from "react";
import MainLayout from "../components/layout/MainLayout";

import {
  getAllUsers,
  deleteUser,
} from "../services/userService";

import EmployeeTable from "../components/employees/EmployeeTable";

import {
  FaPlus,
  FaUsers,
  FaUserShield,
  FaUserTie,
} from "react-icons/fa";

import DashboardCard from "../components/dashboard/DashboardCard";

import { toast } from "react-toastify";

import EmployeeModal from "../components/employees/EmployeeModal";
import EmployeeForm from "../components/employees/EmployeeForm";

import useAuth from "../hooks/useAuth";

import ConfirmModal from "../components/common/ConfirmModal";


function Employees() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [deleteId, setDeleteId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const usersPerPage = 5;


  // =====================================================
  // FETCH USERS
  // =====================================================

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const data = await getAllUsers();

      setUsers(data.users || []);
    } catch (error) {
      console.error("Fetch Users Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to load employees"
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
    }
  }, [user]);


  // =====================================================
  // SEARCH + ROLE FILTER
  // =====================================================

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return users.filter((employee) => {
      const matchesSearch =
        employee.name
          ?.toLowerCase()
          .includes(search) ||
        employee.email
          ?.toLowerCase()
          .includes(search);

      const matchesRole =
        roleFilter === "all" ||
        employee.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);


  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredUsers.length / usersPerPage
    )
  );

  const indexOfLast =
    currentPage * usersPerPage;

  const indexOfFirst =
    indexOfLast - usersPerPage;

  const currentUsers =
    filteredUsers.slice(
      indexOfFirst,
      indexOfLast
    );


  // Reset page when filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, roleFilter]);


  // Keep current page valid
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);


  // =====================================================
  // DASHBOARD COUNTS
  // =====================================================

  const totalEmployees = users.length;

  const totalAdmins = users.filter(
    (employee) => employee.role === "admin"
  ).length;

  const totalStaff = users.filter(
    (employee) => employee.role === "employee"
  ).length;


  // =====================================================
  // CREATE EMPLOYEE
  // =====================================================

  const handleCreate = () => {
    setSelectedUser(null);
    setShowModal(true);
  };


  // =====================================================
  // EDIT EMPLOYEE
  // =====================================================

  const handleEdit = (employee) => {
    setSelectedUser(employee);
    setShowModal(true);
  };


  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };


  // =====================================================
  // DELETE CLICK
  // =====================================================

  const handleDelete = (id) => {
    // Prevent deleting logged-in user
    if (id === user?.id || id === user?._id) {
      toast.error(
        "You cannot delete your own account."
      );

      return;
    }

    setDeleteId(id);
  };


  // =====================================================
  // CONFIRM DELETE
  // =====================================================

  const confirmDelete = async () => {
    if (!deleteId) {
      return;
    }

    try {
      const data = await deleteUser(deleteId);

      toast.success(
        data.message ||
          "Employee deleted successfully"
      );

      // Remove deleted employee immediately
      setUsers((prevUsers) =>
        prevUsers.filter(
          (employee) =>
            employee._id !== deleteId
        )
      );

      setDeleteId(null);

    } catch (error) {
      console.error(
        "Delete Employee Error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to delete employee"
      );
    }
  };


  // =====================================================
  // CLEAR FILTERS
  // =====================================================

  const handleClearFilters = () => {
    setSearchTerm("");
    setRoleFilter("all");
    setCurrentPage(1);
  };


  // =====================================================
  // RENDER
  // =====================================================

  return (
    <MainLayout>

      {/* ==========================================
          HEADER
      ========================================== */}

      <div className="task-header">

        <h1 className="page-title">
          Employee Management
        </h1>

        {user?.role === "admin" && (
          <button
            className="create-btn"
            onClick={handleCreate}
          >
            <FaPlus />

            Create Employee
          </button>
        )}

      </div>


      {/* ==========================================
          DASHBOARD CARDS
      ========================================== */}

      <div className="dashboard-grid">

        <DashboardCard
          title="Total Employees"
          value={totalEmployees}
          color="#2563eb"
          icon={<FaUsers />}
        />

        <DashboardCard
          title="Admins"
          value={totalAdmins}
          color="#9333ea"
          icon={<FaUserShield />}
        />

        <DashboardCard
          title="Employees"
          value={totalStaff}
          color="#16a34a"
          icon={<FaUserTie />}
        />

      </div>


      {/* ==========================================
          FILTERS
      ========================================== */}

      <div className="filter-container">

        <input
          className="search-input"
          type="text"
          placeholder="Search employee..."
          value={searchTerm}
          onChange={(e) =>
            setSearchTerm(e.target.value)
          }
        />


        <select
          className="filter-select"
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value)
          }
        >

          <option value="all">
            All Roles
          </option>

          <option value="admin">
            Admin
          </option>

          <option value="employee">
            Employee
          </option>

        </select>


        <button
          className="clear-btn"
          onClick={handleClearFilters}
        >
          Clear Filters
        </button>

      </div>


      {/* ==========================================
          EMPLOYEE TABLE
      ========================================== */}

      {loading ? (

        <div className="page-loader">
          Loading employees...
        </div>

      ) : filteredUsers.length === 0 ? (

        <div className="empty-state">

          <h2>
            No Employees Found
          </h2>

          <p>
            Try changing the search or
            filter options.
          </p>

        </div>

      ) : (

        <EmployeeTable
          users={currentUsers}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

      )}


      {/* ==========================================
          PAGINATION
      ========================================== */}

      {!loading &&
        filteredUsers.length > 0 && (
          <div className="pagination">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage(
                  (prev) => prev - 1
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
              disabled={
                currentPage === totalPages
              }
              onClick={() =>
                setCurrentPage(
                  (prev) => prev + 1
                )
              }
            >
              Next ▶
            </button>

          </div>
        )}


      {/* ==========================================
          CREATE / EDIT EMPLOYEE MODAL
      ========================================== */}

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
            user={selectedUser}

            onUserCreated={async () => {
              await fetchUsers();

              handleCloseModal();
            }}

            clearSelectedUser={() =>
              setSelectedUser(null)
            }
          />

        </EmployeeModal>

      )}


      {/* ==========================================
          DELETE CONFIRMATION
      ========================================== */}

      {deleteId && (

        <ConfirmModal
          title="Delete Employee"

          message="Are you sure you want to remove this employee? This action cannot be undone."

          onConfirm={confirmDelete}

          onCancel={() =>
            setDeleteId(null)
          }
        />

      )}

    </MainLayout>
  );
}

export default Employees;