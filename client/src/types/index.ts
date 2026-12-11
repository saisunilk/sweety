export type ReadingSlot =
  | "MORNING"
  | "AFTER_BREAKFAST"
  | "AFTER_LUNCH"
  | "AFTER_DINNER";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface Reading {
  id: string;
  userId: string;
  date: string;
  slot: ReadingSlot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedReadings {
  readings: Reading[];
  pagination: PaginationMeta;
}

export interface ReportStatistics {
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
}

export interface DailyReport {
  date: string;
  readings: Reading[];
  availableSlots: ReadingSlot[];
  statistics: ReportStatistics;
}

export interface MonthToDateReport {
  startDate: string;
  endDate: string;
  readings: Reading[];
  statistics: ReportStatistics;
}

export interface MonthlyArchiveItem {
  year: number;
  month: number;
  monthKey: string;
  totalReports: number;
  totalReadings: number;
}

export interface MonthlyDailyReportEntry {
  date: string;
  lastUpdatedAt: string;
  readings: Reading[];
  availableSlots: ReadingSlot[];
  statistics: ReportStatistics;
}

export interface MonthlyDetailReport {
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  totalReports: number;
  totalReadings: number;
  statistics: ReportStatistics;
  dailyReports: MonthlyDailyReportEntry[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}
