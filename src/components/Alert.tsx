export type AlertType = "success" | "error" | "warning" | "info";

interface AlertProps {
  type: AlertType;
  message: string;
  onClose?: () => void;
  dismissible?: boolean;
}

const toneClass: Record<AlertType, string> = {
  success: "alert-success",
  error: "alert-danger",
  warning: "alert-warning",
  info: "alert-info",
};

export default function Alert({ type, message, onClose, dismissible = true }: AlertProps) {
  return (
    <div
      className={`alert ${toneClass[type]} ${dismissible ? "alert-dismissible fade show" : ""}`}
      role="alert"
    >
      <div className="d-flex align-items-start gap-2">
        <span className="fw-semibold text-capitalize">{type}</span>
        <span>{message}</span>
      </div>
      {dismissible ? (
        <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
      ) : null}
    </div>
  );
}
