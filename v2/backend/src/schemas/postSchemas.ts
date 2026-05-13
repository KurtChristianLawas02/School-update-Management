import { z } from "zod";

export const PostStatusSchema = z.enum(["draft", "published", "scheduled"]);

const emptyToUndefined = (v: unknown) =>
  v === null || v === undefined || v === "" ? undefined : v;

export const CreatePostSchema = z.object({
  title: z.string().min(1).max(500),
  content: z.string().min(1),
  status: PostStatusSchema.default("draft"),
  category: z.string().max(100).optional(),
  categories: z.array(z.string()).default([]),
  scheduledFor: z.preprocess(
    emptyToUndefined,
    z.string().datetime({ offset: true }).optional(),
  ),
  featured: z.boolean().default(false),
  description: z.string().max(1000).optional(),
  image: z.preprocess(emptyToUndefined, z.string().max(2000).optional()),
  media: z.array(z.string().max(500)).default([]),
  location: z.string().max(255).optional(),
  time: z.preprocess(emptyToUndefined, z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional()),
  /** Set by admins when creating posts on behalf of an organization */
  organizationId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
});

export const UpdatePostSchema = CreatePostSchema.partial();

export const ListPostsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  status: PostStatusSchema.optional(),
  category: z.string().max(100).optional(),
  featured: z.enum(["true", "false"]).optional().transform((v) => (v === undefined ? undefined : v === "true")),
  authorId: z.string().uuid().optional(),
  organizationId: z.string().uuid().optional(),
  search: z.string().min(1).optional(),
});

export const PublicPostsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  category: z.string().max(100).optional(),
  search: z.string().min(1).optional(),
});

