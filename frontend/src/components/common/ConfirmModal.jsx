
import { useEffect, useId, useRef } from "react";
import {
  FaTrashAlt,
  FaTimes,
  FaExclamationTriangle,
} from "react-icons/fa";

import Button from "./Button";
import "./ConfirmModal.css";

function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
}) {
  const titleId = useId();
  const messageId = useId();

  const modalRef = useRef(null);
  const cancelButtonRef = useRef(null);

  // Manage initial focus and restore previous focus
  useEffect(() => {
    const previousActiveElement = document.activeElement;

    cancelButtonRef.current?.focus();

    return () => {
      if (previousActiveElement?.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Close modal using Escape
      if (e.key === "Escape") {
        e.preventDefault();

        if (!loading) {
          onCancel();
        }

        return;
      }

      // Keep keyboard focus inside the modal
      if (e.key === "Tab") {
        const focusableElements =
          modalRef.current?.querySelectorAll(
            "button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']"
          );

        if (!focusableElements?.length) {
          e.preventDefault();
          modalRef.current?.focus();
          return;
        }

        const firstElement = focusableElements[0];

        const lastElement =
          focusableElements[focusableElements.length - 1];

        if (
          !modalRef.current?.contains(document.activeElement)
        ) {
          e.preventDefault();
          firstElement.focus();
          return;
        }

        if (
          e.shiftKey &&
          (
            document.activeElement === firstElement ||
            document.activeElement === modalRef.current
          )
        ) {
          e.preventDefault();
          lastElement.focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === lastElement
        ) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onCancel, loading]);

  // Maintain focus while buttons are disabled
  useEffect(() => {
    if (loading) {
      modalRef.current?.focus();
    }
  }, [loading]);

  // Prevent cancellation during deletion
  const handleCancel = () => {
    if (!loading) {
      onCancel();
    }
  };

  // Prevent confirmation during deletion
  const handleConfirm = () => {
    if (!loading) {
      onConfirm();
    }
  };

  return (
    <div
      className="confirm-overlay"
      onClick={handleCancel}
    >
      <div
        ref={modalRef}
        className="confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        aria-busy={loading}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="confirm-modal-header">

          <div className="confirm-icon">
            <FaTrashAlt aria-hidden="true" />
          </div>

          <button
            type="button"
            className="confirm-close-btn"
            onClick={handleCancel}
            disabled={loading}
            aria-label="Close confirmation dialog"
            title="Close"
          >
            <FaTimes aria-hidden="true" />
          </button>

        </div>

        {/* Modal Content */}
        <div className="confirm-modal-body">

          <h2 id={titleId} className="confirm-title" >
            {title}
          </h2>

          <p  id={messageId} className="confirm-message" >
            {message}
          </p>

          {/* Warning Message */}
          <div className="confirm-warning">

            <FaExclamationTriangle aria-hidden="true"/>

            <span>
              Please confirm before proceeding.
            </span>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="confirm-actions">

          <button
            ref={cancelButtonRef}
            type="button"
            className="confirm-cancel-btn"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>

          <Button
            type="button"
            variant="danger"
            className="confirm-delete-btn"
            icon={<FaTrashAlt />}
            loading={loading}
            loadingText="Deleting..."
            onClick={handleConfirm}
          >
            Delete
          </Button>

        </div>

      </div>
    </div>
  );
}

export default ConfirmModal;
