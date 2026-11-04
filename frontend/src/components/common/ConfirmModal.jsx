import "./ConfirmModal.css";
import { useEffect } from "react";
import { FaTrashAlt } from "react-icons/fa";

function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
}) { 

  useEffect(() => {
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      onCancel();
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () =>
    window.removeEventListener(
      "keydown",
      handleKeyDown
    );
}, [onCancel]);

  return (
    <div className="confirm-overlay"   onClick={onCancel}>
      <div className="confirm-modal" role="dialog"
    aria-modal="true" onClick={(e) => e.stopPropagation()}>

        <div className="confirm-icon">
          <FaTrashAlt />
        </div>

        <h2>{title}</h2>

        <p>{message}</p>

        <div className="confirm-actions">
          <button type="button"
            className="cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="button" className="delete-btn"
            disabled={loading} onClick={onConfirm}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default ConfirmModal;