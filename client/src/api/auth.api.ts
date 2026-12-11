import { apiClient } from "./client";
import type { ApiResponse, AuthPayload } from "../types";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export async function registerUser(
  payload: RegisterRequest
): Promise<AuthPayload> {
  const response = await apiClient.post<ApiResponse<AuthPayload>>(
    "/auth/register",
    payload
  );
  return response.data.data;
}

export async function loginUser(payload: LoginRequest): Promise<AuthPayload> {
  const response = await apiClient.post<ApiResponse<AuthPayload>>(
    "/auth/login",
    payload
  );
  return response.data.data;
}
