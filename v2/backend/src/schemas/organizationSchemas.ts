import { z } from "zod";

export const OrgStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const CreateOrganizationSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email(),
  description: z.string().max(2000).optional(),
  contactPerson: z.string().max(255).optional(),
  phone: z.string().max(50).optional(),
  address: z.string().max(1000).optional(),
  website: z.string().url().optional(),
  industry: z.string().max(100).optional(),
  employeeCount: z.number().int().min(0).default(0),
});

export const UpdateOrganizationSchema = CreateOrganizationSchema.partial().extend({
  status: OrgStatusSchema.optional(),
});

export const ListOrganizationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  status: OrgStatusSchema.optional(),
  search: z.string().min(1).optional(),
});

