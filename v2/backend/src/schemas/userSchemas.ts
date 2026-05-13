import { z } from "zod";

export const UserRoleSchema = z.enum(["admin", "organization"]);

export const ListUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  role: UserRoleSchema.optional(),
  search: z.string().min(1).optional(),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  role: UserRoleSchema.optional(),
  organizationId: z.string().uuid().nullable().optional(),
});

