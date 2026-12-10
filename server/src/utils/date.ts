const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Checks whether a string is a valid calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(value: string): boolean {
  if (!DATE_ONLY_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() + 1 === month &&
    utcDate.getUTCDate() === day
  );
}

/**
 * Parses a YYYY-MM-DD string into a UTC-midnight Date so PostgreSQL DATE columns never shift days.
 */
export function parseDateOnlyToUtc(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Formats a UTC Date returned by Prisma DATE columns back to YYYY-MM-DD.
 */
export function formatUtcDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns today's calendar date in YYYY-MM-DD using the local timezone.
 */
export function getLocalTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = padTwo(now.getMonth() + 1);
  const day = padTwo(now.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Returns true if the given YYYY-MM-DD date is after today's local date.
 */
export function isFutureDate(dateString: string): boolean {
  return dateString > getLocalTodayString();
}

/**
 * Returns inclusive UTC-midnight bounds from the 1st of the reference date's month through the reference date.
 */
export function getMonthToDateRange(referenceDate?: string) {
  const endDateString = referenceDate ?? getLocalTodayString();
  const [year, month] = endDateString.split("-").map(Number);
  const startDateString = `${year}-${padTwo(month)}-01`;

  return {
    startDate: new Date(Date.UTC(year, month - 1, 1)),
    endDate: parseDateOnlyToUtc(endDateString),
    startDateString,
    endDateString,
  };
}

/**
 * Returns inclusive UTC-midnight bounds for a specific 1-based calendar month and year.
 */
export function getMonthRange(year: number, month: number) {
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 0));

  return {
    startDate,
    endDate,
    startDateString: formatUtcDateOnly(startDate),
    endDateString: formatUtcDateOnly(endDate),
  };
}
