
import { Link, useNavigate } from "react-router-dom";

import {
  FaClipboardCheck,
  FaArrowLeft,
  FaHome,
} from "react-icons/fa";

import "../assets/styles/notfound.css";

function NotFound() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <main className="notfound-page">

      {/* TaskFlow Branding */}
      <Link to="/" className="notfound-brand">
        <div className="notfound-brand-icon">
          <FaClipboardCheck aria-hidden="true" />
        </div>

        <div className="notfound-brand-text">
          <h2>TaskFlow</h2>
          <p>Team Workspace</p>
        </div>
      </Link>

      {/* Main Content */}
      <section
        className="notfound-content"
        aria-labelledby="notfound-title"
      >

        {/* Error Illustration */}
        <div
          className="notfound-illustration"
          aria-hidden="true"
        >
          <div className="notfound-circle circle-one" />
          <div className="notfound-circle circle-two" />

          <span className="notfound-decoration decoration-one" />
          <span className="notfound-decoration decoration-two" />
          <span className="notfound-decoration decoration-three" />
          <span className="notfound-decoration decoration-four" />

          <div className="notfound-number">
            404
          </div>
        </div>

        {/* Error Badge */}
        <span className="notfound-badge">
          ERROR 404
        </span>

        {/* Error Message */}
        <h1 id="notfound-title" className="notfound-title">
          Oops! Page not found.
        </h1>

        <p className="notfound-description">
          The page you are looking for may have been
          moved, deleted, or does not exist.
        </p>

        {/* Navigation Actions */}
        <div className="notfound-actions">

          <button type="button"  className="notfound-back-btn" onClick={handleGoBack} >
            <FaArrowLeft aria-hidden="true" />
            <span>Go Back</span>
          </button>

          <Link to="/" replace className="notfound-home-btn"  >
            <FaHome aria-hidden="true" />
            <span>Go to Home</span>
          </Link>

        </div>

      </section>

      {/* Footer */}
      <footer className="notfound-footer">
        <p>TaskFlow · Employee Task Management</p>
      </footer>

    </main>
  );
}

export default NotFound;
