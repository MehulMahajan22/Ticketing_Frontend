import { TicketPriority, TicketStatus } from "../types";

interface StatusBadgeProps {
  status: TicketStatus;
}

interface PriorityBadgeProps {
  priority: TicketPriority;
}

const statusMap: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: "badge-soft danger",
  [TicketStatus.IN_PROGRESS]: "badge-soft warning",
  [TicketStatus.RESOLVED]: "badge-soft success",
  [TicketStatus.CLOSED]: "badge-soft slate",
};

const priorityMap: Record<TicketPriority, string> = {
  [TicketPriority.LOW]: "badge-soft success",
  [TicketPriority.MEDIUM]: "badge-soft info",
  [TicketPriority.HIGH]: "badge-soft warning",
  [TicketPriority.URGENT]: "badge-soft danger",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={statusMap[status]}>{status.replace("_", " ")}</span>;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return <span className={priorityMap[priority]}>{priority}</span>;
}
