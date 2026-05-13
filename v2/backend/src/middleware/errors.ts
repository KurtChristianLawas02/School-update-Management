import type { NextFunction, Request, Response } from "express";
import pg from "pg";
import { ZodError } from "zod";
import { fail } from "../utils/http.js";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(code: string, message: string, status = 400, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function notFound(req: Request, res: Response): Response {
  return fail(res, "NOT_FOUND", `Not Found - ${req.originalUrl}`, 404);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, err.status, err.details);
  }
  if (err instanceof ZodError) {
    return fail(res, "VALIDATION_ERROR", "Validation failed", 400, err.flatten());
  }

  if (err instanceof pg.DatabaseError) {
    if (err.code === "42703") {
      return fail(
        res,
        "DATABASE_SCHEMA",
        "Database is missing a required column (for example events.image_url). Run ALTER TABLE events ADD COLUMN IF NOT EXISTS image_url TEXT; or run initializeDatabase().",
        500,
      );
    }
    if (err.code === "23503") {
      return fail(
        res,
        "CONSTRAINT_VIOLATION",
        "Referenced organization or user does not exist.",
        400,
      );
    }
    if (err.code === "22P02") {
      return fail(
        res,
        "BAD_REQUEST",
        "Invalid value for a database field (check IDs, dates, and numbers).",
        400,
      );
    }
    if (err.code === "23514") {
      return fail(
        res,
        "CONSTRAINT_VIOLATION",
        "Event data does not satisfy database rules (status, category, or location type). Ensure the database matches migrations (events.status must be pending, approved, or rejected).",
        400,
      );
    }
  }

  // eslint-disable-next-line no-console
  console.error("Unhandled error", err);
  return fail(res, "INTERNAL_ERROR", "Internal Server Error", 500);
}

