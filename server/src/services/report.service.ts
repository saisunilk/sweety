import { ReadingSlot } from "../../generated/prisma/enums.ts";
import { prisma } from "../config/db.ts";
import { AppError } from "../utils/app-error.ts";
import {
  formatUtcDateOnly,
  getLocalTodayString,
  getMonthRange,
  getMonthToDateRange,
  parseDateOnlyToUtc,
} from "../utils/date.ts";
import { formatReading, type FormattedReading } from "./reading.service.ts";

export interface ReportStatistics {
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
}

const ALL_SLOTS: ReadingSlot[] = [
  ReadingSlot.MORNING,
  ReadingSlot.AFTER_BREAKFAST,
  ReadingSlot.AFTER_LUNCH,
  ReadingSlot.AFTER_DINNER,
];

const SLOT_ORDER: Record<ReadingSlot, number> = {
  [ReadingSlot.MORNING]: 1,
  [ReadingSlot.AFTER_BREAKFAST]: 2,
  [ReadingSlot.AFTER_LUNCH]: 3,
  [ReadingSlot.AFTER_DINNER]: 4,
};

function calculateStatistics(values: number[]): ReportStatistics {
  if (values.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  let highest = values[0];
  let lowest = values[0];
  let sum = 0;

  for (const value of values) {
    if (value > highest) {
      highest = value;
    }
    if (value < lowest) {
      lowest = value;
    }
    sum += value;
  }

  return {
    highest,
    lowest,
    average: Math.round((sum / values.length) * 10) / 10,
    count: values.length,
  };
}

export async function getDailyReport(userId: string, selectedDate?: string) {
  const dateString = selectedDate ?? getLocalTodayString();
  const dateUtc = parseDateOnlyToUtc(dateString);

  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: dateUtc,
    },
  });

  readings.sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);

  const recordedSlotSet = new Set(readings.map((reading) => reading.slot));
  const availableSlots = ALL_SLOTS.filter((slot) => !recordedSlotSet.has(slot));
  const statistics = calculateStatistics(readings.map((r) => r.value));

  return {
    date: dateString,
    readings: readings.map(formatReading),
    availableSlots,
    statistics,
  };
}

async function getRangeReport(
  userId: string,
  startDate: Date,
  endDate: Date
) {
  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  readings.sort((a, b) => {
    const dateDiff = a.date.getTime() - b.date.getTime();
    return dateDiff !== 0 ? dateDiff : SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
  });

  return {
    readings: readings.map(formatReading),
    statistics: calculateStatistics(readings.map((r) => r.value)),
  };
}

export async function getMonthToDateReport(
  userId: string,
  startDateParam?: string,
  endDateParam?: string
) {
  const defaultRange = getMonthToDateRange(endDateParam);
  const startDateString = startDateParam ?? defaultRange.startDateString;
  const endDateString = endDateParam ?? defaultRange.endDateString;

  if (startDateString > endDateString) {
    throw new AppError(400, "Start date cannot be after end date.");
  }

  const startDate = parseDateOnlyToUtc(startDateString);
  const endDate = parseDateOnlyToUtc(endDateString);
  const report = await getRangeReport(userId, startDate, endDate);

  return {
    startDate: startDateString,
    endDate: endDateString,
    ...report,
  };
}

export interface MonthlyArchiveItem {
  year: number;
  month: number;
  monthKey: string;
  totalReports: number;
  totalReadings: number;
}

export async function getMonthlyReportArchive(
  userId: string
): Promise<MonthlyArchiveItem[]> {
  const dailyGroups = await prisma.reading.groupBy({
    by: ["date"],
    where: { userId },
    _count: { _all: true },
    orderBy: { date: "desc" },
  });

  const monthMap = new Map<string, MonthlyArchiveItem>();

  for (const group of dailyGroups) {
    const dateString = formatUtcDateOnly(group.date);
    const [yearStr, monthStr] = dateString.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const monthKey = `${yearStr}-${monthStr}`;

    const existing = monthMap.get(monthKey);
    if (existing) {
      existing.totalReports += 1;
      existing.totalReadings += group._count._all;
    } else {
      monthMap.set(monthKey, {
        year,
        month,
        monthKey,
        totalReports: 1,
        totalReadings: group._count._all,
      });
    }
  }

  return Array.from(monthMap.values());
}

export interface MonthlyDailyReportEntry {
  date: string;
  lastUpdatedAt: Date;
  readings: FormattedReading[];
  availableSlots: ReadingSlot[];
  statistics: ReportStatistics;
}

export async function getMonthlyReportByYearMonth(
  userId: string,
  year: number,
  month: number
) {
  const { startDate, endDate, startDateString, endDateString } = getMonthRange(
    year,
    month
  );

  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  const groupedByDate = new Map<string, typeof readings>();

  for (const reading of readings) {
    const dateKey = formatUtcDateOnly(reading.date);
    const list = groupedByDate.get(dateKey);
    if (list) {
      list.push(reading);
    } else {
      groupedByDate.set(dateKey, [reading]);
    }
  }

  const dailyReports: MonthlyDailyReportEntry[] = [];

  for (const [dateKey, dayReadings] of groupedByDate.entries()) {
    const sortedForDisplay = [...dayReadings].sort(
      (a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]
    );

    const lastUpdatedAt = dayReadings.reduce(
      (latest, current) =>
        current.updatedAt > latest ? current.updatedAt : latest,
      dayReadings[0].updatedAt
    );

    const recordedSlotSet = new Set(sortedForDisplay.map((r) => r.slot));
    const availableSlots = ALL_SLOTS.filter(
      (slot) => !recordedSlotSet.has(slot)
    );

    dailyReports.push({
      date: dateKey,
      lastUpdatedAt,
      readings: sortedForDisplay.map(formatReading),
      availableSlots,
      statistics: calculateStatistics(sortedForDisplay.map((r) => r.value)),
    });
  }

  return {
    year,
    month,
    startDate: startDateString,
    endDate: endDateString,
    totalReports: dailyReports.length,
    totalReadings: readings.length,
    statistics: calculateStatistics(readings.map((r) => r.value)),
    dailyReports,
  };
}
