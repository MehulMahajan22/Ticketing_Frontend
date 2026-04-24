import api from "./index";
import {
  Agent,
  ApiResponse,
  Event,
  PaginatedResponse,
  Reply,
  Ticket,
  TicketPriority,
  TicketStatus,
} from "../types";

export interface ListTicketsRequest {
  page?: number;
  limit?: number;
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  assignedAgentId?: string;
  search?: string;
}

export interface GetTicketDetailResponse {
  ticket: Ticket;
  timeline: {
    events: Event[];
    replies: Reply[];
  };
}

export const listTickets = async (
  filters: ListTicketsRequest
): Promise<ApiResponse<PaginatedResponse<Ticket>>> => {
  const response = await api.get("/agent/tickets", { params: filters });
  return response.data;
};

export const listAgents = async (): Promise<ApiResponse<{ agents: Agent[] }>> => {
  const response = await api.get("/agent/agents");
  return response.data;
};

export const getTicketDetail = async (
  ticketId: string
): Promise<ApiResponse<GetTicketDetailResponse>> => {
  const response = await api.get(`/agent/tickets/${ticketId}`);
  return response.data;
};

export const changeTicketStatus = async (
  ticketId: string,
  status: TicketStatus
): Promise<ApiResponse<{ ticket: Ticket }>> => {
  const response = await api.patch(`/agent/tickets/${ticketId}/status`, { status });
  return response.data;
};

export const reassignTicket = async (
  ticketId: string,
  assignedAgentId: string
): Promise<ApiResponse<{ ticket: Ticket }>> => {
  const response = await api.patch(`/agent/tickets/${ticketId}/reassign`, { assignedAgentId });
  return response.data;
};

export const addReply = async (
  ticketId: string,
  body: string
): Promise<ApiResponse<{ reply: Reply }>> => {
  const response = await api.post(`/agent/tickets/${ticketId}/replies`, { body });
  return response.data;
};

export const generateReply = async (
  ticketId: string,
  draftText?: string
): Promise<ApiResponse<{ generatedReply: string }>> => {
  const response = await api.post(`/agent/tickets/${ticketId}/ai-reply`, {
    draftText: draftText?.trim() || undefined,
  });
  return response.data;
};
