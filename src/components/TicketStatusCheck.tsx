import { FormEvent, useState } from "react";
import { checkTicketStatus } from "../api/public";
import { TicketCheckResponse } from "../types";
import { isValidEmail, validateField } from "../utils/validation";
import Alert from "./Alert";
import { PriorityBadge, StatusBadge } from "./Badges";
import LoadingSpinner from "./LoadingSpinner";

export default function TicketStatusCheck() {
  const [ticketId, setTicketId] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<TicketCheckResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setResult(null);

    const ticketIdError = validateField(ticketId, { required: true, minLength: 3 });
    const emailError = validateField(email, {
      required: true,
      custom: (value) => (isValidEmail(value) ? null : "Enter a valid email address"),
    });

    if (ticketIdError || emailError) {
      setError(ticketIdError || emailError || "Please review your details and try again.");
      return;
    }

    setLoading(true);
    try {
      const response = await checkTicketStatus(ticketId.trim(), email.trim());
      if (response.success && response.data) {
        setResult(response.data);
      } else {
        setError(response.error?.message || "Ticket not found.");
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Ticket not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card border-0 shadow-sm rounded-5 overflow-hidden portal-surface">
      <div className="card-body p-4 p-lg-5">
        <div className="row g-4 align-items-start">
          <div className="col-lg-4">
            <p className="eyebrow mb-2">Status Lookup</p>
            <h2 className="h2 mb-3">Track your existing ticket</h2>
            <p className="text-secondary mb-4">
              Check the latest status and most recent response without logging in.
            </p>
            <div className="info-stack d-grid gap-3">
              <div className="info-card">
                <small>What you need</small>
                <strong>Your ticket ID and the email used during submission.</strong>
              </div>
              <div className="info-card">
                <small>What you get</small>
                <strong>Current status, priority, creation time, and latest agent reply.</strong>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <form className="row g-3 align-items-end" onSubmit={handleSubmit}>
              <div className="col-md-5">
                <label className="form-label">Ticket ID</label>
                <input
                  className="form-control form-control-lg"
                  value={ticketId}
                  onChange={(event) => setTicketId(event.target.value)}
                  placeholder="Paste the ID you received after submission"
                />
              </div>
              <div className="col-md-5">
                <label className="form-label">Email</label>
                <input
                  className="form-control form-control-lg"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                />
              </div>
              <div className="col-md-2 d-grid">
                <button type="submit" className="btn btn-outline-dark btn-lg rounded-pill" disabled={loading}>
                  {loading ? "Checking..." : "Check"}
                </button>
              </div>
            </form>

            {error ? <Alert type="error" message={error} onClose={() => setError("")} /> : null}
            {loading ? <LoadingSpinner message="Looking up your ticket..." /> : null}

            {result ? (
              <div className="result-card mt-4">
                <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
                  <div>
                    <p className="eyebrow mb-2">Ticket</p>
                    <h3 className="h4 mb-1">{result.ticket.subject}</h3>
                    <code>{result.ticket.ticketId}</code>
                  </div>
                  <div className="d-flex gap-2 flex-wrap align-items-start">
                    <StatusBadge status={result.ticket.status} />
                    <PriorityBadge priority={result.ticket.priority} />
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="metric-card h-100">
                      <span>Created</span>
                      <strong>{new Date(result.ticket.createdAt).toLocaleString()}</strong>
                    </div>
                  </div>
                  <div className="col-md-8">
                    <div className="metric-card h-100">
                      <span>Latest update</span>
                      {result.latestReply ? (
                        <>
                          <strong>{result.latestReply.agentName}</strong>
                          <p className="mb-1">{result.latestReply.body}</p>
                          <small>{new Date(result.latestReply.createdAt).toLocaleString()}</small>
                        </>
                      ) : (
                        <p className="mb-0">No agent reply yet. Your request is still in queue.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
