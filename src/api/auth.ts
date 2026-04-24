import api from "./index";
import { Agent, ApiResponse } from "../types";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  agent: Agent;
}

export const login = async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const seedAgents = async (): Promise<ApiResponse<{ message: string; count?: number }>> => {
  const response = await api.post("/auth/seed-agents");
  return response.data;
};
