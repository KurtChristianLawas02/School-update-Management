import type { RequestHandler } from "express";
import type { z } from "zod";
import xss from "xss";

/** Never run XSS filter on secrets — it can change `<`, `>`, etc. and break bcrypt. */
const SKIP_XSS_KEYS = new Set([
  "password",
  "currentPassword",
  "newPassword",
  "confirmPassword",
]);

function sanitizeValues(obj: any, key?: string): any {
  if (typeof obj === "string") {
    if (key && SKIP_XSS_KEYS.has(key)) return obj;
    return xss(obj);
  }
  if (Array.isArray(obj)) return obj.map((item) => sanitizeValues(item));
  if (obj !== null && typeof obj === "object") {
    const sanitizedObj: any = {};
    for (const [k, value] of Object.entries(obj)) {
      sanitizedObj[k] = sanitizeValues(value, k);
    }
    return sanitizedObj;
  }
  return obj;
}

export function validateBody<T extends z.ZodTypeAny>(schema: T): RequestHandler {
  return (req, _res, next) => {
    try {
      const sanitized = sanitizeValues(req.body);
      const parsed = schema.parse(sanitized);
      Object.keys(req.body).forEach((key) => delete req.body[key]);
      Object.assign(req.body, parsed);
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function validateQuery<T extends z.ZodTypeAny>(schema: T): RequestHandler {
  return (req, _res, next) => {
    const rawQuery = { ...req.query };
    const sanitized = sanitizeValues(rawQuery);
    const result = schema.safeParse(sanitized);

    if (result.success) {
      for (const key of Object.keys(req.query)) delete req.query[key];
      Object.assign(req.query, result.data);
    }
    // If validation fails, we proceed with sanitized raw query.
    // The controllers/services will handle defaults via toPositiveInt.
    next();
  };
}

export function validateParams<T extends z.ZodTypeAny>(schema: T): RequestHandler {
  return (req, _res, next) => {
    try {
      const sanitized = sanitizeValues({ ...req.params });
      const parsed = schema.parse(sanitized);
      for (const key of Object.keys(req.params)) delete req.params[key];
      Object.assign(req.params, parsed);
      next();
    } catch (err) {
      next(err);
    }
  };
}

