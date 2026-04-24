interface LoadingProps {
  message?: string;
}

export default function LoadingSpinner({ message = "Loading..." }: LoadingProps) {
  return (
    <div className="loading-panel text-center py-5 my-4 rounded-4">
      <div className="spinner-border text-dark mb-3" role="status">
        <span className="visually-hidden">Loading</span>
      </div>
      <p className="text-secondary mb-0">{message}</p>
    </div>
  );
}
