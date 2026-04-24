import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth";
import TicketForm from "../components/TicketForm";
import TicketStatusCheck from "../components/TicketStatusCheck";

export default function Home() {
  const { isAuthenticated } = useAuthStore();
  const [tab, setTab] = useState<"submit" | "check">("submit");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="d-grid gap-4 gap-lg-5">
      <section className="hero-panel rounded-5 overflow-hidden">
        <div className="row g-4 align-items-center">
          <div className="col-xl-12">
            <span className="eyebrow">Customer Support Portal</span>
            <h1 className="display-5 fw-semibold text-white mb-3">
              Support that feels clear, fast, and easy to trust.
            </h1>
            <p className="hero-copy mb-4">
              Submit a ticket in minutes, track its progress instantly, and keep every update in one
              polished customer experience.
            </p>
            <div className="row g-3 hero-metrics">
              <div className="col-md-4">
                <div className="metric-tile h-100">
                  <strong>Customer Friendly</strong>
                  <span>Have an issue? <br/> Leave it here for us to resolve</span>
                </div>
              </div>
              <div className="col-md-4">
                <div className="metric-tile h-100">
                  <strong>Easy tracking</strong>
                  <span>Check status anytime with ticket ID and email</span>
                </div>
              </div>
              <div className="col-md-4">
                <div className="metric-tile h-100">
                  <strong>Agent-ready</strong>
                  <span>Structured intake for smoother internal handoff</span>
                </div>
              </div>
              <div className="col-md-4">
                <div className="metric-tile h-100">
                  <strong>Fast Resolution</strong>
                  <span>Quick investigation and resolution by our top tier agents</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section className="portal-tabs card border-0 shadow-sm rounded-5">
        <div className="card-body p-3 p-lg-4">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-3">
            <div>
              <p className="eyebrow mb-2">Customer Actions</p>
              <h2 className="h3 mb-1">Choose what you want to do</h2>
              <p className="text-secondary mb-0">Start a new request or check the progress of an existing one.</p>
            </div>
            <div className="nav nav-pills modern-pills">
              <button
                className={`nav-link ${tab === "submit" ? "active" : ""}`}
                onClick={() => setTab("submit")}
                type="button"
              >
                Submit ticket
              </button>
              <button
                className={`nav-link ${tab === "check" ? "active" : ""}`}
                onClick={() => setTab("check")}
                type="button"
              >
                Check status
              </button>
            </div>
          </div>
        </div>
      </section>

      {tab === "submit" ? <TicketForm /> : <TicketStatusCheck />}
    </div>
  );
}
