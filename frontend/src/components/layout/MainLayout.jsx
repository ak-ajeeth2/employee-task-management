
import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const MainLayout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(false);

  const [isMobileMenuOpen, setIsMobileMenuOpen] =
    useState(false);

  // Toggle desktop sidebar
  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  // Toggle mobile sidebar
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  // Close mobile sidebar
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Close mobile sidebar using Escape key
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  // Close mobile sidebar when switching to desktop
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)"
    );

    const handleScreenChange = (event) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleScreenChange);

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleScreenChange
      );
    };
  }, []);

  return (
    <div
      className={`app-layout ${
        isSidebarCollapsed ? "sidebar-collapsed" : ""
      } ${isMobileMenuOpen ? "mobile-menu-open" : ""}`}
    >
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onToggleSidebar={toggleSidebar}
        onCloseMobileMenu={closeMobileMenu}
      />

      {/* Main Content */}
      <div className="content-wrapper">
        <Navbar
          isSidebarCollapsed={isSidebarCollapsed}
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleSidebar={toggleSidebar}
          onToggleMobileMenu={toggleMobileMenu}
        />

        <main
          id="main-content"
          className="page-content"
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
