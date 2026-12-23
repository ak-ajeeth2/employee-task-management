
import { useEffect, useRef } from "react";

import {
  FaTimes,
  FaUserPlus,
  FaUserEdit,
} from "react-icons/fa";

function EmployeeModal({
  children,
  onClose,
  user,
}) {
  const modalRef = useRef(null);

  const isEditMode = Boolean(user);

  const ModalIcon = isEditMode
    ? FaUserEdit
    : FaUserPlus;

  const modalTitle = isEditMode
    ? "Update Employee"
    : "Create Employee";

  const modalDescription = isEditMode
    ? "Update employee information and account permissions."
    : "Add a new team member to your workspace.";

  // ==========================================
  // MODAL SCROLL AND KEYBOARD HANDLING
  // ==========================================


  useEffect(() => {
    const modalElement = modalRef.current;

    const previousOverflow =
      document.body.style.overflow;

    const previouslyFocusedElement =
      document.activeElement;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      // Close modal using Escape
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      // Keep keyboard focus inside the modal
      if (
        event.key !== "Tab" ||
        !modalElement
      ) {
        return;
      }

      const focusableElements = Array.from(
        modalElement.querySelectorAll(
          'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0
      );

      if (!focusableElements.length) {
        event.preventDefault();
        modalElement.focus();
        return;
      }

      const firstElement =
        focusableElements[0];

      const lastElement =
        focusableElements[
          focusableElements.length - 1
        ];

      const activeElement =
        document.activeElement;

      if (
        !modalElement.contains(activeElement) ||
        activeElement === modalElement
      ) {
        event.preventDefault();

        if (event.shiftKey) {
          lastElement.focus();
        } else {
          firstElement.focus();
        }

        return;
      }

      if (
        event.shiftKey &&
        activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      if (
        previouslyFocusedElement instanceof HTMLElement &&
        previouslyFocusedElement.isConnected &&
        !modalElement?.contains(
          previouslyFocusedElement
        )
      ) {
        previouslyFocusedElement.focus();
      }
    };
  }, [onClose]);


  // ==========================================
  // OVERLAY CLICK
  // ==========================================

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  // ==========================================
  // RENDER MODAL
  // ==========================================

  return (
    <div
      className="employee-modal-overlay"
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        className="employee-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
        aria-describedby="employee-modal-description"
        tabIndex={-1}
      >

        {/* MODAL HEADER */}

        <header className="employee-modal-header">

          <div className="employee-modal-heading">

            <div
              className="employee-modal-icon"
              aria-hidden="true"
            >
              <ModalIcon />
            </div>

            <div className="employee-modal-heading-content">

          <h2
            id="employee-modal-title"
                className="employee-modal-title"
          >
                {modalTitle}
          </h2>

              <p
                id="employee-modal-description"
                className="employee-modal-description"
              >
                {modalDescription}
              </p>

            </div>
          </div>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            className="employee-modal-close-btn"
            onClick={onClose}
            title="Close"
            aria-label="Close employee modal"
          >
            <FaTimes aria-hidden="true" />
          </button>

        </header>

        {/* MODAL BODY */}

        <div className="employee-modal-body">
          {children}
        </div>

      </div>
    </div>
  );
}

export default EmployeeModal;
