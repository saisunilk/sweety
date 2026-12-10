import {
  Prisma,
  ReadingSlot,
  type Reading,
} from "../../generated/prisma/client.ts";
import { prisma } from "../config/db.ts";
import { AppError } from "../utils/app-error.ts";
import { formatUtcDateOnly, parseDateOnlyToUtc } from "../utils/date.ts";
import type {
  CreateReadingInput,
  ReadingQueryInput,
  UpdateReadingInput,
} from "../validators/reading.validator.ts";

const MAX_READINGS_PER_DAY = 4;

const SLOT_WITH_ARTICLE: Record<ReadingSlot, string> = {
  [ReadingSlot.MORNING]: "a Morning (fasting)",
  [ReadingSlot.AFTER_BREAKFAST]: "an After breakfast",
  [ReadingSlot.AFTER_LUNCH]: "an After lunch",
  [ReadingSlot.AFTER_DINNER]: "an After dinner",
};

export interface FormattedReading {
  id: string;
  userId: string;
  date: string;
  slot: Reading["slot"];
  value: number;
  createdAt: Date;
  updatedAt: Date;
}

export function formatReading(reading: Reading): FormattedReading {
  return {
    id: reading.id,
    userId: reading.userId,
    date: formatUtcDateOnly(reading.date),
    slot: reading.slot,
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
}

function handleReadingConstraintError(
  error: unknown,
  slot?: ReadingSlot
): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw new AppError(
      409,
      slot
        ? `You already have ${SLOT_WITH_ARTICLE[slot]} reading for this date.`
        : "A reading for this date and slot already exists."
    );
  }

  throw error;
}

async function assertDaySlotAvailable(
  userId: string,
  dateUtc: Date,
  slot: ReadingSlot,
  excludeReadingId?: string
): Promise<void> {
  const readingsOnDate = await prisma.reading.findMany({
    where: {
      userId,
      date: dateUtc,
      ...(excludeReadingId ? { id: { not: excludeReadingId } } : {}),
    },
    select: {
      slot: true,
    },
  });

  if (readingsOnDate.length >= MAX_READINGS_PER_DAY) {
    throw new AppError(409, "You can add only 4 readings per day.");
  }

  if (readingsOnDate.some((item) => item.slot === slot)) {
    throw new AppError(
      409,
      `You already have ${SLOT_WITH_ARTICLE[slot]} reading for this date.`
    );
  }
}

export async function createReading(
  userId: string,
  data: CreateReadingInput
): Promise<FormattedReading> {
  const dateUtc = parseDateOnlyToUtc(data.date);
  await assertDaySlotAvailable(userId, dateUtc, data.slot);

  try {
    const reading = await prisma.reading.create({
      data: {
        userId,
        date: dateUtc,
        slot: data.slot,
        value: data.value,
      },
    });

    return formatReading(reading);
  } catch (error) {
    handleReadingConstraintError(error, data.slot);
  }
}

export async function getReadings(userId: string, query: ReadingQueryInput) {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [readings, total] = await Promise.all([
    prisma.reading.findMany({
      where: { userId },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.reading.count({
      where: { userId },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    readings: readings.map(formatReading),
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getReadingById(
  userId: string,
  readingId: string
): Promise<FormattedReading> {
  const reading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!reading) {
    throw new AppError(404, "Reading not found");
  }

  return formatReading(reading);
}

export async function updateReading(
  userId: string,
  readingId: string,
  data: UpdateReadingInput
): Promise<FormattedReading> {
  const existingReading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!existingReading) {
    throw new AppError(404, "Reading not found");
  }

  const targetDateUtc =
    data.date !== undefined
      ? parseDateOnlyToUtc(data.date)
      : existingReading.date;
  const targetSlot = data.slot ?? existingReading.slot;

  if (
    targetDateUtc.getTime() !== existingReading.date.getTime() ||
    targetSlot !== existingReading.slot
  ) {
    await assertDaySlotAvailable(
      userId,
      targetDateUtc,
      targetSlot,
      existingReading.id
    );
  }

  try {
    const updatedReading = await prisma.reading.update({
      where: { id: existingReading.id },
      data: {
        date: data.date !== undefined ? targetDateUtc : undefined,
        slot: data.slot,
        value: data.value,
      },
    });

    return formatReading(updatedReading);
  } catch (error) {
    handleReadingConstraintError(error, targetSlot);
  }
}

export async function deleteReading(
  userId: string,
  readingId: string
): Promise<void> {
  const existingReading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!existingReading) {
    throw new AppError(404, "Reading not found");
  }

  await prisma.reading.delete({
    where: { id: existingReading.id },
  });
}
