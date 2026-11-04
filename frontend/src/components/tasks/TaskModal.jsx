import React, { useEffect } from "react";
import "./TaskModal.css";
import { FaTimes } from "react-icons/fa";

function TaskModal({ children, onClose, task }) {
  useEffect(() => {
    // Prevent background page scrolling
    document.body.style.overflow = "hidden";

    const handleEsc = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    // Listen for Escape key
    window.addEventListener("keydown", handleEsc);

    // Cleanup
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
    >
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-header">
          <h2
            id="task-modal-title"
            className="modal-title"
          >
            {task ? "Edit Task" : "Create Task"}
          </h2>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            title="Close"
            aria-label="Close modal"
          >
            <FaTimes />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

export default TaskModal;