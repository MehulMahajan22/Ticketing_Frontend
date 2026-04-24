export enum TicketStatus {
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  RESOLVED = "resolved",
  CLOSED = "closed",
}

export enum TicketPriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  URGENT = "urgent",
}

export enum UserRole {
  AGENT = "agent",
  ADMIN = "admin",
}

export enum EventType {
  TICKET_CREATED = "ticket_created",
  STATUS_CHANGED = "status_changed",
  ASSIGNED = "assigned",
  REASSIGNED = "reassigned",
  REPLY_ADDED = "reply_added",
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Agent {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface Ticket {
  _id: string;
  ticketId: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  body: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedAgentId?: string | Agent | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  _id: string;
  ticketId: string;
  agentId: Agent | string;
  body: string;
  isInternal: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Event {
  _id: string;
  ticketId: string;
  agentId?: Agent | string;
  type: EventType;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  tickets: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface TicketCheckResponse {
  ticket: {
    ticketId: string;
    subject: string;
    status: TicketStatus;
    priority: TicketPriority;
    createdAt: string;
  };
  latestReply: {
    body: string;
    agentName: string;
    createdAt: string;
  } | null;
}

export interface FormError {
  field: string;
  message: string;
}
