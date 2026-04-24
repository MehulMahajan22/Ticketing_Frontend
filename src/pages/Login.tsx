import { Navigate } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import { useAuthStore } from "../stores/auth";

export default function Login() {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="login-shell">
      <div className="row g-4 g-xl-5 align-items-stretch">
        <div className="col-lg-5">
          <div className="login-showcase h-100 rounded-5">
            <div>
              <p className="eyebrow">Internal Console</p>
              <h1 className="display-6 fw-semibold text-white mb-3">
                Manage tickets with the same polished experience behind the scenes.
              </h1>
              <p className="login-copy mb-4">
                Agents and admins can sign in to review queues, update ticket status, send replies,
                and coordinate support work from one modern interface.
              </p>
            </div>

            <div className="d-grid gap-3">
              <div className="metric-tile">
                <strong>Agent workflow</strong>
                <span>Open tickets, reply to customers, and keep resolution moving.</span>
              </div>
              <div className="metric-tile">
                <strong>Admin visibility</strong>
                <span>Oversee assignments, escalations, and internal operations.</span>
              </div>
              <div className="metric-tile">
                <strong>Demo ready</strong>
                <span>Quick-fill accounts and seeded users for fast testing.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <LoginForm />
        </div>
      </div>
    </section>
  );
}
