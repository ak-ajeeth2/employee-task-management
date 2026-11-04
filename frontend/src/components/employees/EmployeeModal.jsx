import React, { useEffect } from "react";
import "../tasks/TaskModal.css";
import { FaTimes } from "react-icons/fa";

function EmployeeModal({ children, onClose, user }) {
  useEffect(() => {
    // Prevent background scrolling
    document.body.style.overflow = "hidden";

    const handleEsc = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Modal Header */}
        <div className="modal-header">

          <h2
            id="employee-modal-title"
            className="modal-title"
          >
            {user ? "Update Employee" : "Create Employee"}
          </h2>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            title="Close"
            aria-label="Close employee modal"
          >
            <FaTimes />
          </button>

        </div>

        {/* Modal Body */}
        {children}

      </div>
    </div>
  );
}

export default EmployeeModal;