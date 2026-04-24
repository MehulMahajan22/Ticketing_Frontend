import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth";

export default function Layout() {
  const { isAuthenticated, logout, user } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="portal-header sticky-top">
        <div className="container py-3">
          <nav className="navbar navbar-expand-lg navbar-light public-navbar rounded-4 px-3 px-lg-4 py-2">
            <Link to="/" className="navbar-brand d-flex align-items-center gap-3 brand-mark" onClick={closeMenu}>
              <span className="brand-badge">XR</span>
              <span>
                <span className="d-block fw-semibold lh-1">XriseAI Helpdesk</span>
                <small className="text-secondary">Customer support portal</small>
              </span>
            </Link>
            <button
              className="navbar-toggler border-0 shadow-none"
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
              <div className="navbar-nav ms-auto align-items-lg-center gap-2 mt-3 mt-lg-0">
                {!isAuthenticated ? (
                  <Link
                    to="/"
                    className={`nav-link nav-pill ${location.pathname === "/" ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    Customer Portal
                  </Link>
                ) : null}
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className={`nav-link nav-pill ${location.pathname.startsWith("/dashboard") || location.pathname.startsWith("/tickets/") ? "active" : ""}`}
                      onClick={closeMenu}
                    >
                      Dashboard
                    </Link>
                    <div className="user-pill ms-lg-3">
                      <span>{user?.name}</span>
                      <small>{user?.role}</small>
                    </div>
                    <button className="btn btn-dark rounded-pill px-4 ms-lg-2" onClick={handleLogout}>
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className={`btn btn-dark rounded-pill px-4 ms-lg-3 ${location.pathname === "/login" ? "active" : ""}`}
                    onClick={closeMenu}
                  >
                    Agent Login
                  </Link>
                )}
              </div>
            </div>
          </nav>
        </div>
      </header>

      <main className="container py-4 py-lg-5">
        <Outlet />
      </main>

      <footer className="portal-footer">
        <div className="container">
          <div className="footer-strip d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 rounded-4 px-4 py-3">
            <span>Built for the XriseAI helpdesk workflow.</span>
            <span>Public ticketing, status checks, and internal ops in one app.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
