interface EmptyStateProps {
  title: string;
  message: string;
  icon?: string;
}

export default function EmptyState({ title, message, icon = "Inbox" }: EmptyStateProps) {
  return (
    <div className="empty-state text-center">
      <div className="empty-icon">{icon}</div>
      <h3 className="h5 mb-2">{title}</h3>
      <p className="text-secondary mb-0">{message}</p>
    </div>
  );
}
