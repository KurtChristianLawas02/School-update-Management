import type { RequestHandler } from "express";
import { AppError } from "./errors.js";
import { resolveUserIdFromTokenPayload, verifyToken } from "../utils/jwt.js";
import { userRepository } from "../repositories/userRepository.js";
import type { Role } from "../types/auth.js";

function parseBearer(headerValue: string | undefined): string | null {
  if (!headerValue) return null;
  if (!headerValue.startsWith("Bearer ")) return null;
  const token = headerValue.slice("Bearer ".length).trim();
  return token.length ? token : null;
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = parseBearer(req.headers.authorization);
  if (!token) return next(new AppError("UNAUTHORIZED", "Access denied. No token provided.", 401));

  try {
    const decoded = verifyToken(token);
    const userId = resolveUserIdFromTokenPayload(decoded);
    if (!userId) {
      return next(new AppError("UNAUTHORIZED", "Invalid token: missing user id.", 401));
    }
    const user = await userRepository.findAuthUserById(userId);
    if (!user) {
      return next(
        new AppError(
          "UNAUTHORIZED",
          "Your session no longer matches an account (for example after a database reset). Please log out and sign in again.",
          401,
        ),
      );
    }
    req.user = user;
    return next();
  } catch {
    return next(new AppError("UNAUTHORIZED", "Invalid token.", 401));
  }
};

export function authorize(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError("UNAUTHORIZED", "Authentication required.", 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError("FORBIDDEN", "Access denied. Insufficient permissions.", 403));
    }
    return next();
  };
}

export const adminOnly = authorize("admin");
export const organizationOnly = authorize("organization");
export const adminOrOrganization = authorize("admin", "organization");

export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const token = parseBearer(req.headers.authorization);
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const userId = resolveUserIdFromTokenPayload(decoded);
    if (!userId) return next();
    const user = await userRepository.findAuthUserById(userId);
    if (user) req.user = user;
  } catch {
    // ignore and continue unauthenticated
  }
  return next();
};

