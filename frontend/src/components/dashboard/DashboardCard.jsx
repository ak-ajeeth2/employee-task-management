
import { memo } from "react";
import { FaArrowUp } from "react-icons/fa";

function DashboardCard({
  title,
  value,
  color = "#4f46e5",
  icon,
  description,
  progress,
  onClick,
}) {
  const isClickable = typeof onClick === "function";

  const isPercentage =
    typeof value === "string" &&
    value.endsWith("%");

  const progressValue = Number(
    progress ??
      (isPercentage ? parseFloat(value) : NaN)
  );

  const hasProgress =
    Number.isFinite(progressValue);

  const normalizedProgress = hasProgress
    ? Math.min(100, Math.max(0, progressValue))
    : 0;

  return (
    <article
      className={`dashboard-card ${
        isClickable
          ? "dashboard-card-clickable"
          : ""
      }`}
      style={{
        "--card-accent": color,
      }}
    >
      {/* Card Header */}
      <div className="dashboard-card-header">

        <div
          className="dashboard-card-icon"
          aria-hidden="true"
        >
          {icon}
        </div>

        {isClickable && (
          <span
            className="dashboard-card-arrow"
            aria-hidden="true"
          >
            <FaArrowUp />
          </span>
        )}

      </div>

      {/* Card Content */}
      <div className="dashboard-card-content">

        <p className="dashboard-card-label">
          {title}
        </p>

        <p className="dashboard-card-value">
          {value ?? 0}
        </p>

        {description && (
          <p className="dashboard-card-description">
            {description}
          </p>
        )}

    </div>
    
      {/* Optional Progress Bar */}
      {hasProgress && (
        <div className="dashboard-card-progress">

          <div
            className="dashboard-progress-track"
            role="progressbar"
            aria-label={`${title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={normalizedProgress}
          >
            <div
              className="dashboard-progress-fill"
              style={{
                width: `${normalizedProgress}%`,
              }}
            />
          </div>

        </div>
      )}

      {/* Optional Click Action */}
      {isClickable && (
        <>
          <span
            className="dashboard-card-action"
            aria-hidden="true"
          >
            View details
          </span>

          <button
            type="button"
            className="dashboard-card-click-target"
            onClick={onClick}
            aria-label={`View ${title} details, ${value ?? 0}`}
            aria-haspopup="dialog"
          />
        </>
      )}

    </article>
  );
}

export default memo(DashboardCard);