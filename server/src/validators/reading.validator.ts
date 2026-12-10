import { z } from "zod";

import { ReadingSlot } from "../../generated/prisma/enums.ts";
import { isFutureDate, isValidDateString } from "../utils/date.ts";

const readingDateSchema = z
  .string({ message: "Date is required" })
  .trim()
  .refine(isValidDateString, {
    message: "Date must be a valid calendar date in YYYY-MM-DD format",
  })
  .refine((value) => !isFutureDate(value), {
    message: "Date cannot be in the future.",
  });

const readingValueSchema = z
  .number({
    error: (issue) =>
      issue.input === undefined || issue.input === null
        ? "Please enter a glucose value."
        : "Value must be between 40 and 600 mg/dl.",
  })
  .int("Value must be between 40 and 600 mg/dl.")
  .min(40, "Value must be between 40 and 600 mg/dl.")
  .max(600, "Value must be between 40 and 600 mg/dl.");

export const createReadingSchema = z.object({
  date: readingDateSchema,
  slot: z.enum(ReadingSlot),
  value: readingValueSchema,
});

export const updateReadingSchema = createReadingSchema
  .partial()
  .refine(
    (data) =>
      data.date !== undefined ||
      data.slot !== undefined ||
      data.value !== undefined,
    {
      message: "At least one field (date, slot, or value) must be provided",
    }
  );

export const readingIdParamSchema = z.object({
  id: z.string().uuid("Invalid reading ID format"),
});

export const readingQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be a whole number")
    .min(1, "Page must be at least 1")
    .default(1),
  limit: z.coerce
    .number()
    .int("Limit must be a whole number")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(10),
});

export type CreateReadingInput = z.infer<typeof createReadingSchema>;
export type UpdateReadingInput = z.infer<typeof updateReadingSchema>;
export type ReadingQueryInput = z.infer<typeof readingQuerySchema>;
