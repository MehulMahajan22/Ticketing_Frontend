import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { login, seedAgents } from "../api/auth";
import { useAuthStore } from "../stores/auth";
import { isValidEmail, validateField } from "../utils/validation";
import Alert from "./Alert";

const demoCredentials = {
  agent: { email: "agent1@xriseai.com", password: "password123" },
  admin: { email: "admin@xriseai.com", password: "password123" },
};

export default function LoginForm() {
  const [form, setForm] = useState(demoCredentials.agent);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { login: storeLogin } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const destination = (location.state as { from?: string } | null)?.from || "/dashboard";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setInfo("");

    const emailError = validateField(form.email, {
      required: true,
      custom: (value) => (isValidEmail(value) ? null : "Enter a valid company email"),
    });
    const passwordError = validateField(form.password, { required: true, minLength: 6 });

    if (emailError || passwordError) {
      setError(emailError || passwordError || "Please review your credentials.");
      return;
    }

    setLoading(true);
    try {
      const response = await login(form);
      if (response.success && response.data) {
        storeLogin(response.data.token, response.data.agent);
        navigate(destination, { replace: true });
      } else {
        setError(response.error?.message || "Login failed.");
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setError("");
    setInfo("");

    try {
      const response = await seedAgents();
      if (response.success) {
        setInfo(response.data?.message || "Demo agents are ready.");
      } else {
        setError(response.error?.message || "Unable to seed demo users.");
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Unable to seed demo users.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="card border-0 shadow-sm rounded-5 overflow-hidden portal-surface h-100">
      <div className="card-body p-4 p-lg-5">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-start gap-3 mb-4">
          <div>
            <p className="eyebrow mb-2">Secure Sign In</p>
            <h2 className="h2 mb-2">Agent and admin login</h2>
            <p className="text-secondary mb-0">
              Sign in to manage tickets, update status, reply to customers, and reassign work.
            </p>
          </div>
          {/* <div className="login-badge">
            <small>Redirect</small>
            <strong>{destination}</strong>
          </div> */}
        </div>

        {error ? <Alert type="error" message={error} onClose={() => setError("")} /> : null}
        {info ? <Alert type="success" message={info} onClose={() => setInfo("")} /> : null}

        <div className="row g-4">
          <div className="col-xl-12">
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-12">
                <label className="form-label">Email</label>
                <input
                  className="form-control form-control-lg"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="agent1@xriseai.com"
                />
              </div>
              <div className="col-12">
                <label className="form-label">Password</label>
                <input
                  className="form-control form-control-lg"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder="Enter your password"
                />
              </div>
              <div className="col-12 d-grid gap-2">
                <button type="submit" className="btn btn-dark btn-lg rounded-pill" disabled={loading}>
                  {loading ? "Signing in..." : "Sign in"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-dark rounded-pill"
                  onClick={handleSeed}
                  disabled={seeding}
                >
                  {seeding ? "Preparing demo agents..." : "Seed Demo Agents"}
                </button>
              </div>
            </form>
          </div>

          {/* <div className="col-xl-5">
            <div className="demo-panel h-100">
              <div className="mb-3">
                <small className="d-block text-uppercase fw-semibold text-secondary mb-2">Quick fill</small>
                <h3 className="h5 mb-2">Demo credentials</h3>
                <p className="text-secondary mb-0">
                  Tap a role to prefill the form for walkthroughs and testing.
                </p>
              </div>

              <div className="demo-grid">
                <button
                  type="button"
                  className="demo-card"
                  onClick={() => setForm(demoCredentials.agent)}
                >
                  <span>Agent</span>
                  <strong>{demoCredentials.agent.email}</strong>
                  <small>{demoCredentials.agent.password}</small>
                </button>
                <button
                  type="button"
                  className="demo-card"
                  onClick={() => setForm(demoCredentials.admin)}
                >
                  <span>Admin</span>
                  <strong>{demoCredentials.admin.email}</strong>
                  <small>{demoCredentials.admin.password}</small>
                </button>
              </div>
            </div>
          </div> */}
        </div>
      </div>
    </section>
  );
}
