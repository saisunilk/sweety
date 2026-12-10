import { z } from "zod";

import { isValidDateString } from "../utils/date.ts";

export const dailyReportQuerySchema = z.object({
  date: z
    .string()
    .trim()
    .refine(isValidDateString, {
      message: "Date must be a valid calendar date in YYYY-MM-DD format",
    })
    .optional(),
});

export const monthToDateQuerySchema = z
  .object({
    startDate: z
      .string()
      .trim()
      .refine(isValidDateString, {
        message:
          "Start date must be a valid calendar date in YYYY-MM-DD format",
      })
      .optional(),
    endDate: z
      .string()
      .trim()
      .refine(isValidDateString, {
        message: "End date must be a valid calendar date in YYYY-MM-DD format",
      })
      .optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: "Start date cannot be after end date.",
    }
  );

export const monthlyReportParamsSchema = z.object({
  year: z.coerce
    .number()
    .int("Year must be a whole number")
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year cannot exceed 2100"),
  month: z.coerce
    .number()
    .int("Month must be a whole number")
    .min(1, "Month must be between 1 and 12")
    .max(12, "Month must be between 1 and 12"),
});

export type DailyReportQueryInput = z.infer<typeof dailyReportQuerySchema>;
export type MonthToDateQueryInput = z.infer<typeof monthToDateQuerySchema>;
export type MonthlyReportParamsInput = z.infer<
  typeof monthlyReportParamsSchema
>;
