import type { Response } from "express";
import type { ApiError, ApiSuccess } from "../types/api.js";

export function ok<T>(
  res: Response,
  data: T,
  status = 200,
): Response<ApiSuccess<T>> {
  return res.status(status).json({ success: true, data });
}

export function fail(
  res: Response,
  code: string,
  message: string,
  status = 400,
  details?: unknown,
): Response<ApiError> {
  return res.status(status).json({
    success: false,
    error: { code, message, ...(details === undefined ? {} : { details }) },
  });
}

/** Integer >= 1 (pagination page/limit); avoids 0/NaN reaching SQL OFFSET/LIMIT. */
export function toPositiveInt(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : parseInt(String(value), 10);
  if (!Number.isFinite(n) || n < 1) return Math.max(1, fallback);
  return Math.floor(n);
}

/** Page/limit for event lists: never NaN; limit clamped to [1, maxLimit]. */
export function sanitizePagination(
  page: unknown,
  limit: unknown,
  maxLimit = 200,
): { page: number; limit: number; offset: number } {
  let p = typeof page === "number" ? page : parseInt(String(page), 10);
  if (!Number.isFinite(p) || p < 1) p = 1;
  p = Math.floor(p);

  let l = typeof limit === "number" ? limit : parseInt(String(limit), 10);
  if (!Number.isFinite(l) || l < 1) l = 50;
  l = Math.min(maxLimit, Math.floor(l));

  const offset = (p - 1) * l;
  return {
    page: p,
    limit: l,
    offset: Number.isFinite(offset) ? offset : 0,
  };
}
