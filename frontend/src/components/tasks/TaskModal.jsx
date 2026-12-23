
import {
  useEffect,
  useId,
  useRef,
} from "react";

import {
  FaTimes,
  FaClipboardList,
  FaEdit,
} from "react-icons/fa";

import "./TaskModal.css";

function TaskModal({
  children,
  onClose,
  task,
  title,
  subtitle,
}) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  const modalId = useId();

  const isDetailsMode = title === "Task Details";

  const isEditMode = Boolean(task) && !isDetailsMode;

  const modalTitle =
    title || (isEditMode ? "Edit Task" : "Create Task");

  const modalSubtitle =
    subtitle ??
    (
      isDetailsMode
        ? "View task information and track progress."
        : isEditMode
          ? "Update task information and assignment details."
          : "Create and assign a new task to your team."
    );

  // Keep the latest close callback
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // ==========================================
  // Modal Lifecycle and Keyboard Accessibility
  // ==========================================

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    const previouslyFocusedElement =
      document.activeElement;

    const pageContent =
      document.querySelector(".page-content");

    const previousPageOverflow =
      pageContent?.style.overflow;

    // Prevent background scrolling
    document.body.style.overflow = "hidden";

    if (pageContent) {
      pageContent.style.overflow = "hidden";
    }

    // Set initial keyboard focus
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      // Close using Escape
      if (event.key === "Escape") {
        event.preventDefault();

        onCloseRef.current?.();

        return;
      }

      // Keep keyboard focus inside the modal
      if (event.key !== "Tab") {
        return;
      }

      const modal = modalRef.current;

      if (!modal) {
        return;
      }

      const focusableElements = Array.from(
        modal.querySelectorAll(
          [
            "button:not([disabled])",
            "input:not([disabled]):not([type='hidden'])",
            "select:not([disabled])",
            "textarea:not([disabled])",
            "a[href]",
            "[tabindex]:not([tabindex='-1'])",
          ].join(",")
        )
      ).filter(
        (element) =>
          element.tabIndex >= 0 &&
          element.getClientRects().length > 0
      );

      if (focusableElements.length === 0) {
        event.preventDefault();

        modal.focus();

        return;
      }

      const firstElement = focusableElements[0];

      const lastElement =
        focusableElements[
          focusableElements.length - 1
        ];

      const activeElement =
        document.activeElement;

      if (
        event.shiftKey &&
        (
          activeElement === firstElement ||
          !modal.contains(activeElement)
        )
      ) {
        event.preventDefault();

        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (
          activeElement === lastElement ||
          !modal.contains(activeElement)
        )
      ) {
        event.preventDefault();

        firstElement.focus();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    // Cleanup
    return () => {
      document.body.style.overflow =
        previousOverflow;

      if (pageContent) {
        pageContent.style.overflow =
          previousPageOverflow || "";
      }

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

      // Restore previous keyboard focus
      if (
        previouslyFocusedElement?.isConnected &&
        typeof previouslyFocusedElement.focus ===
          "function"
      ) {
        previouslyFocusedElement.focus();
      }
    };
  }, []);

  // ==========================================
  // Backdrop Click
  // ==========================================

  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  // ==========================================
  // Render
  // ==========================================

  return (
    <div
      className="task-modal-overlay"
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        className="task-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${modalId}-title`}
        aria-describedby={`${modalId}-description`}
        tabIndex={-1}
      >

        {/* Modal Header */}
        <header className="task-modal-header">

          <div className="task-modal-heading">

            <div
              className="task-modal-header-icon"
              aria-hidden="true"
            >
              {isEditMode ? (
                <FaEdit />
              ) : (
                <FaClipboardList />
              )}
            </div>

            <div className="task-modal-heading-text">

              <h2
                id={`${modalId}-title`}
                className="task-modal-title"
              >
                {modalTitle}
              </h2>

              <p
                id={`${modalId}-description`}
                className="task-modal-subtitle"
              >
                {modalSubtitle}
              </p>

            </div>

          </div>

          {/* Close Button */}
          <button
            ref={closeButtonRef}
            type="button"
            className="task-modal-close-btn"
            onClick={onClose}
            title="Close"
            aria-label={`Close ${modalTitle}`}
          >
            <FaTimes aria-hidden="true" />
          </button>

        </header>

        {/* Modal Body */}
        <div className="task-modal-body">
          {children}
        </div>

      </div>
    </div>
  );
}

export default TaskModal;
