
import { memo } from "react";
import { FaSpinner } from "react-icons/fa";

function Button({
  children,
  type = "button",
  variant = "primary",
  icon,
  loading = false,
  loadingText = "Please wait...",
  disabled = false,
  className = "",
  onClick,
  ...props
}) {
  const validVariants = [
    "primary",
    "secondary",
    "danger",
  ];

  const buttonVariant = validVariants.includes(variant)
    ? variant
    : "primary";

  const isDisabled = disabled || loading;

  return (
    <button
      {...props}
      type={type}
      className={`tf-btn tf-btn-${buttonVariant} ${className}`.trim()}
      disabled={isDisabled}
      aria-busy={loading}
      onClick={onClick}
    >
      {loading ? (
        <>
          <FaSpinner
            className="tf-button-spinner"
            aria-hidden="true"
          />

          <span>{loadingText}</span>
        </>
      ) : (
        <>
          {icon && (
            <span
              className="tf-button-icon"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}

          <span>{children}</span>
        </>
      )}
    </button>
  );
}

export default memo(Button);
