import api from "./index";
import { ApiResponse, TicketCheckResponse, TicketPriority } from "../types";

export interface SubmitTicketRequest {
  name: string;
  email: string;
  subject: string;
  body: string;
  priority: TicketPriority;
}

export const submitTicket = async (
  data: SubmitTicketRequest
): Promise<ApiResponse<{ ticketId: string; ticketObjectId: string }>> => {
  const response = await api.post("/public/tickets", data);
  return response.data;
};

export const checkTicketStatus = async (
  ticketId: string,
  email: string
): Promise<ApiResponse<TicketCheckResponse>> => {
  const response = await api.get("/public/tickets/check", {
    params: { ticketId, email },
  });
  return response.data;
};
