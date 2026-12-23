import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ToastContainer, Slide } from "react-toastify";

// ==========================================
// GLOBAL STYLES
// ==========================================

import "react-toastify/dist/ReactToastify.css";

import "./index.css";
import "./App.css";

import "./assets/styles/layout.css";
import "./assets/styles/dashboard.css";
import "./assets/styles/task.css";
import "./assets/styles/auth.css";
import "./assets/styles/employee.css";
import "./assets/styles/profile.css";
import "./assets/styles/toast.css";

// ==========================================
// APPLICATION
// ==========================================

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

// ==========================================
// ROOT RENDER
// ==========================================

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
    <App />

    <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        pauseOnFocusLoss
        draggable
        theme="light"
        transition={Slide}
        limit={3}
        className="taskflow-toast-container"
        toastClassName="taskflow-toast"
      />
    </AuthProvider>
  </StrictMode>
);