import { AppError } from "../middleware/errors.js";

export function parseISODate(dateStr: string): Date {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) {
    throw new AppError("VALIDATION_ERROR", "Invalid date", 400, { date: dateStr });
  }
  return d;
}

export function assertDateRange(startDate: string, endDate: string, maxDays = 366) {
  const start = parseISODate(startDate);
  const end = parseISODate(endDate);
  if (end < start) {
    throw new AppError("VALIDATION_ERROR", "Invalid date range", 400, {
      message: "endDate must be on or after startDate",
    });
  }
  const diffDays = Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays > maxDays) {
    throw new AppError("VALIDATION_ERROR", "Date range too large", 400, {
      maxDays,
    });
  }
}

