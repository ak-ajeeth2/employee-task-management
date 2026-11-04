import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import MainLayout from "../components/layout/MainLayout";

import { getDashboardStatus } from "../services/taskService";

import DashboardCard from "../components/dashboard/DashboardCard";

import {
  FaTasks,
  FaCheckCircle,
  FaUsers,
  FaSpinner,
} from "react-icons/fa";

import { MdPendingActions } from "react-icons/md";

import StatusChart from "../components/dashboard/StatusChart.jsx";
import PriorityChart from "../components/dashboard/PriorityChart.jsx";

import useAuth from "../hooks/useAuth";


const initialStats = {
  totalTasks: 0,
  totalUsers: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  highPriority: 0,
  mediumPriority: 0,
  lowPriority: 0,
};


function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // ==========================================
  // Fetch Dashboard Statistics
  // ==========================================

  useEffect(() => {
    fetchDashboard();
  }, []);


  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardStatus();

      setStats(data.statistics);

    } catch (error) {
      console.error("Dashboard Error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // Status Chart Data
  // ==========================================

  const statusData = useMemo(
    () => [
      {
        name: "Pending",
        value: stats.pending,
      },
      {
        name: "In Progress",
        value: stats.inProgress,
      },
      {
        name: "Completed",
        value: stats.completed,
      },
    ],
    [stats]
  );


  // ==========================================
  // Priority Chart Data
  // ==========================================

  const priorityData = useMemo(
    () => [
      {
        name: "High",
        value: stats.highPriority,
      },
      {
        name: "Medium",
        value: stats.mediumPriority,
      },
      {
        name: "Low",
        value: stats.lowPriority,
      },
    ],
    [stats]
  );


  // ==========================================
  // Loading State
  // ==========================================

  if (loading) {
    return (
      <MainLayout>
        <div className="page-loader">
          Loading dashboard...
        </div>
      </MainLayout>
    );
  }


  return (
    <MainLayout>

      <div className="dashboard-container">

        {/* ==================================
            Header
        ================================== */}

        <h1 className="page-title">
          Dashboard
        </h1>


        {/* ==================================
            Error Message
        ================================== */}

        {error && (
          <div className="error-message">
            <p>{error}</p>

            <button onClick={fetchDashboard}>
              Try Again
            </button>
          </div>
        )}


        {/* ==================================
            Dashboard Cards
        ================================== */}

        <div className="dashboard-grid">

          <DashboardCard
            title="Total Tasks"
            value={stats.totalTasks}
            color="#2563eb"
            icon={<FaTasks />}
          />


          <DashboardCard
            title="Pending"
            value={stats.pending}
            color="#f59e0b"
            icon={<MdPendingActions />}
          />


          <DashboardCard
            title="In-Progress"
            value={stats.inProgress}
            color="#3b82f6"
            icon={<FaSpinner />}
          />


          <DashboardCard
            title="Completed"
            value={stats.completed}
            color="#16a34a"
            icon={<FaCheckCircle />}
          />


          {/* Admin Only */}

          {user?.role === "admin" && (
            <DashboardCard
              title="Employees"
              value={stats.totalUsers}
              color="#9333ea"
              icon={<FaUsers />}
            />
          )}

        </div>


        {/* ==================================
            Charts
        ================================== */}

        <div className="chart-container">

          <StatusChart
            data={statusData}
          />

          <PriorityChart
            data={priorityData}
          />

        </div>

      </div>

    </MainLayout>
  );
}

export default Dashboard;