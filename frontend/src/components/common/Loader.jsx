
import { memo } from "react";
import { FaClipboardCheck } from "react-icons/fa";

import "./Loader.css";

function Loader({
  message = "Loading...",
  description = "Please wait a moment.",
  fullPage = false,
}) {
  return (
    <div
      className={`page-loader taskflow-loader ${
        fullPage ? "taskflow-loader-fullpage" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Loading Animation */}
      <div
        className="taskflow-loader-animation"
        aria-hidden="true"
      >
        <div className="taskflow-loader-spinner" />

        <div className="taskflow-loader-icon">
          <FaClipboardCheck />
        </div>
      </div>

      {/* Loading Content */}
      <div className="taskflow-loader-content">
        <p className="taskflow-loader-title">
          {message}
        </p>

        {description && (
          <p className="taskflow-loader-description">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default memo(Loader);
