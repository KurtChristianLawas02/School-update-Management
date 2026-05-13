import { z } from "zod";

export const EventCategorySchema = z.enum(["event", "deadline", "activity"]);
export const LocationTypeSchema = z.enum([
  "upperGym",
  "lowerGym",
  "auditorium",
  "gaisanoBldg",
]);
export const EventStatusSchema = z.enum(["pending", "approved", "rejected"]);

const emptyToUndefined = (v: unknown) =>
  v === null || v === undefined || v === "" ? undefined : v;

/** Strip optional seconds (e.g. 14:30:00) so DB TIME + Zod accept browser values */
function normalizeEventTime(v: unknown): unknown {
  if (v === null || v === undefined || v === "") return undefined;
  if (typeof v !== "string") return v;
  const m = v.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!m) return v;
  let h = parseInt(m[1], 10);
  let min = parseInt(m[2], 10);
  if (Number.isNaN(h) || Number.isNaN(min)) return v;
  h = Math.min(23, Math.max(0, h));
  min = Math.min(59, Math.max(0, min));
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export const CreateEventSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(2000).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.preprocess(
    (v) => normalizeEventTime(emptyToUndefined(v)),
    z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
  ),
  location: z.string().max(255).optional(),
  locationType: LocationTypeSchema.optional(),
  category: EventCategorySchema,
  isPublic: z.boolean().default(true),
  status: EventStatusSchema.default("pending"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  attendees: z.coerce.number().int().min(0).default(0),
  /** Optional hero/cover image (same source as post uploads) */
  imageUrl: z.preprocess(emptyToUndefined, z.string().max(4000).optional()),
  /** Admin-only: tie event to an organization (optional) */
  organizationId: z.preprocess(emptyToUndefined, z.string().uuid().optional()),
});

export const UpdateEventSchema = CreateEventSchema.partial();

export const IdParamSchema = z.object({
  id: z.string().uuid(),
});

export const DateParamSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const DateRangeParamSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const CalendarQuerySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const ListEventsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  status: EventStatusSchema.optional(),
  category: EventCategorySchema.optional(),
  locationType: LocationTypeSchema.optional(),
  createdBy: z.string().uuid().optional(),
  organizationId: z.string().uuid().optional(),
  isPublic: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  search: z.string().min(1).optional(),
});

export const PublicEventsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(200).default(50),
  category: EventCategorySchema.optional(),
  search: z.string().min(1).optional(),
});

