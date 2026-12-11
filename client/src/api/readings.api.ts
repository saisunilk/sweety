import { apiClient } from "./client";
import type {
  ApiResponse,
  PaginatedReadings,
  Reading,
  ReadingSlot,
} from "../types";

export interface CreateReadingPayload {
  date: string;
  slot: ReadingSlot;
  value: number;
}

export interface UpdateReadingPayload {
  date?: string;
  slot?: ReadingSlot;
  value?: number;
}

export async function createReading(
  payload: CreateReadingPayload
): Promise<Reading> {
  const response = await apiClient.post<ApiResponse<Reading>>(
    "/readings",
    payload
  );
  return response.data.data;
}

export async function getReadings(
  page = 1,
  limit = 10
): Promise<PaginatedReadings> {
  const response = await apiClient.get<ApiResponse<PaginatedReadings>>(
    "/readings",
    { params: { page, limit } }
  );
  return response.data.data;
}

export async function getReadingById(id: string): Promise<Reading> {
  const response = await apiClient.get<ApiResponse<Reading>>(`/readings/${id}`);
  return response.data.data;
}

export async function updateReading(
  id: string,
  payload: UpdateReadingPayload
): Promise<Reading> {
  const response = await apiClient.patch<ApiResponse<Reading>>(
    `/readings/${id}`,
    payload
  );
  return response.data.data;
}

export async function deleteReading(id: string): Promise<void> {
  await apiClient.delete(`/readings/${id}`);
}
