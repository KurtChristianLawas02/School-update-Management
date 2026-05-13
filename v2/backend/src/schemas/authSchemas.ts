import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(12),
  name: z.string().min(2).max(100),
  role: z.enum(["admin", "organization"]),
  organizationName: z.string().min(2).max(200).optional(),
}).superRefine((val, ctx) => {
  if (val.role === "organization" && !val.organizationName) {
    ctx.addIssue({
      code: "custom",
      message: "Organization name is required for organization role",
      path: ["organizationName"],
    });
  }
});

/** Accept Gmail/email or unique username (case-insensitive). */
export const LoginSchema = z.object({
  identifier: z.string().trim().min(1).max(255),
  password: z.string().min(1),
});

const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : v;

export const UpdateMeSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  avatarUrl: z.preprocess(
    emptyToUndefined,
    z.string().url().max(2000).optional(),
  ),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

