import type { ReadingSlot } from "../types";

export const SLOT_LABELS: Record<ReadingSlot, string> = {
  MORNING: "Morning (fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

export const SLOT_OPTIONS: { value: ReadingSlot; label: string }[] = [
  { value: "MORNING", label: "Morning (fasting)" },
  { value: "AFTER_BREAKFAST", label: "After breakfast" },
  { value: "AFTER_LUNCH", label: "After lunch" },
  { value: "AFTER_DINNER", label: "After dinner" },
];

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMonthStartDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function formatDisplayDate(dateString: string): string {
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) {
    return dateString;
  }

  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatMonthLabel(monthString: string): string {
  const [year, month] = monthString.split("-").map(Number);
  if (!year || !month) {
    return monthString;
  }

  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function formatYearMonthLabel(year: number, month: number): string {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function formatDisplayTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export interface GlucoseStatus {
  label: string;
  badgeClass: string;
  dotClass: string;
}

export function getGlucoseStatus(value: number): GlucoseStatus {
  if (value < 70) {
    return {
      label: "Low",
      badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
      dotClass: "bg-sky-500",
    };
  }
  if (value <= 140) {
    return {
      label: "In Range",
      badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
      dotClass: "bg-emerald-500",
    };
  }
  if (value <= 180) {
    return {
      label: "Elevated",
      badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
      dotClass: "bg-amber-500",
    };
  }
  return {
    label: "High",
    badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dotClass: "bg-rose-500",
  };
}
