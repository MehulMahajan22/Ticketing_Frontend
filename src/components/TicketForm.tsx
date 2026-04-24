import { FormEvent, useMemo, useState } from "react";
import { submitTicket } from "../api/public";
import { TicketPriority } from "../types";
import { isValidEmail, validateField } from "../utils/validation";
import Alert from "./Alert";

const priorities = Object.values(TicketPriority);

const initialForm = {
  name: "",
  email: "",
  subject: "",
  body: "",
  priority: TicketPriority.MEDIUM,
};

export default function TicketForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [message, setMessage] = useState("");

  const bodyCount = useMemo(() => form.body.trim().length, [form.body]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = {
      name: validateField(form.name, { required: true, minLength: 2 }) || "",
      email:
        validateField(form.email, {
          required: true,
          custom: (value) => (isValidEmail(value) ? null : "Enter a valid email address"),
        }) || "",
      subject: validateField(form.subject, { required: true, minLength: 5, maxLength: 200 }) || "",
      body: validateField(form.body, { required: true, minLength: 10, maxLength: 5000 }) || "",
    };

    setErrors(nextErrors);
    setMessage("");

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitTicket(form);
      if (response.success && response.data) {
        setTicketId(response.data.ticketId);
        setMessage("Ticket submitted successfully. Save your tracking ID before you leave.");
        setForm(initialForm);
        setErrors({});
      } else {
        setMessage(response.error?.message || "Unable to submit the ticket right now.");
      }
    } catch (error: any) {
      setMessage(error.response?.data?.error?.message || "Unable to submit the ticket right now.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card border-0 shadow-sm rounded-5 overflow-hidden portal-surface">
      <div className="card-body p-4 p-lg-5">
        <div className="row g-4 align-items-start">
          <div className="col-lg-4">
            <div className="sticky-lg-top form-intro">
              <p className="eyebrow mb-2">Public Intake</p>
              <h2 className="h2 mb-3">Submit a support ticket</h2>
              <p className="text-secondary mb-4">
                Share the issue, set the priority, and receive a tracking ID immediately for follow-up.
              </p>
              <div className="info-stack d-grid gap-3">
                <div className="info-card">
                  <small>Estimated flow</small>
                  <strong>Fill the form, submit, and keep your ticket ID handy.</strong>
                </div>
                <div className="info-card">
                  <small>Best results</small>
                  <strong>Include what happened, what you expected, and anything already tried.</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            {message ? (
              <Alert
                type={ticketId ? "success" : "error"}
                message={ticketId ? `${message} Ticket ID: ${ticketId}` : message}
                onClose={() => setMessage("")}
              />
            ) : null}

            <form className="row g-4" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label">Full name</label>
                <input
                  className={`form-control form-control-lg ${errors.name ? "is-invalid" : ""}`}
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Alicia Reed"
                />
                {errors.name ? <div className="invalid-feedback">{errors.name}</div> : null}
              </div>

              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input
                  className={`form-control form-control-lg ${errors.email ? "is-invalid" : ""}`}
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  placeholder="alicia@company.com"
                />
                {errors.email ? <div className="invalid-feedback">{errors.email}</div> : null}
              </div>

              <div className="col-12">
                <label className="form-label">Subject</label>
                <input
                  className={`form-control form-control-lg ${errors.subject ? "is-invalid" : ""}`}
                  value={form.subject}
                  onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                  placeholder="Login issue after password reset"
                />
                {errors.subject ? <div className="invalid-feedback">{errors.subject}</div> : null}
              </div>

              <div className="col-12">
                <label className="form-label d-block mb-3">Priority</label>
                <div className="priority-grid">
                  {priorities.map((priority) => (
                    <button
                      key={priority}
                      type="button"
                      className={`priority-chip ${form.priority === priority ? "active" : ""}`}
                      onClick={() => setForm((current) => ({ ...current, priority }))}
                    >
                      <span className="text-uppercase small">{priority}</span>
                      <strong>{priority === TicketPriority.URGENT ? "Immediate attention" : `${priority} priority request`}</strong>
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-12">
                <label className="form-label">Describe the problem</label>
                <textarea
                  rows={7}
                  className={`form-control ${errors.body ? "is-invalid" : ""}`}
                  value={form.body}
                  onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                  placeholder="Share what happened, what you expected, and any steps already tried."
                />
                <div className="d-flex justify-content-between mt-2 form-hint">
                  <span>{errors.body || "The backend requires at least 10 characters."}</span>
                  <span>{bodyCount}/5000</span>
                </div>
              </div>

              <div className="col-12">
                <div className="submit-band d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                  <div>
                    <strong className="d-block mb-1">Need to follow up later?</strong>
                    <span className="text-secondary">
                      Use your ticket ID and email address in the status checker below.
                    </span>
                  </div>
                  <button type="submit" className="btn btn-dark btn-lg rounded-pill px-4" disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit Ticket"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
