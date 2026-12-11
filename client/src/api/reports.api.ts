import { apiClient } from "./client";
import type {
  ApiResponse,
  DailyReport,
  MonthToDateReport,
  MonthlyArchiveItem,
  MonthlyDetailReport,
} from "../types";

export async function getDailyReport(date?: string): Promise<DailyReport> {
  const response = await apiClient.get<ApiResponse<DailyReport>>(
    "/reports/daily",
    { params: date ? { date } : undefined }
  );
  return response.data.data;
}

export async function getMonthToDateReport(
  startDate?: string,
  endDate?: string
): Promise<MonthToDateReport> {
  const params: Record<string, string> = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const response = await apiClient.get<ApiResponse<MonthToDateReport>>(
    "/reports/month-to-date",
    { params: Object.keys(params).length > 0 ? params : undefined }
  );
  return response.data.data;
}

export async function getMonthlyReportArchive(): Promise<MonthlyArchiveItem[]> {
  const response = await apiClient.get<
    ApiResponse<{ months: MonthlyArchiveItem[] }>
  >("/reports/monthly");
  return response.data.data.months;
}

export async function getMonthlyReportByYearMonth(
  year: number,
  month: number
): Promise<MonthlyDetailReport> {
  const response = await apiClient.get<ApiResponse<MonthlyDetailReport>>(
    `/reports/monthly/${year}/${month}`
  );
  return response.data.data;
}
