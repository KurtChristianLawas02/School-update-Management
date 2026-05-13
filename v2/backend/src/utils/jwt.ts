import jwt from "jsonwebtoken";
import { env } from "./env.js";
import type { Role } from "../types/auth.js";

export type JwtPayload = { userId: string; role: Role };

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });
}

export type VerifiedJwt = jwt.JwtPayload & { userId?: string; id?: string; role?: Role };

export function verifyToken(token: string): VerifiedJwt {
  return jwt.verify(token, env.JWT_SECRET) as VerifiedJwt;
}

/** Prefer app claim userId; fall back to standard sub or legacy id (string UUID). */
export function resolveUserIdFromTokenPayload(decoded: VerifiedJwt): string | null {
  const candidates = [decoded.userId, decoded.sub, decoded.id];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim().length > 0) return c.trim();
  }
  return null;
}

