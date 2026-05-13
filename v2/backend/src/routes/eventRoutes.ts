import { Router } from "express";
import { eventController } from "../controllers/eventController.js";
import { authenticate, adminOrOrganization, optionalAuth } from "../middleware/auth.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validation.js";
import {
  CalendarQuerySchema,
  CreateEventSchema,
  DateParamSchema,
  DateRangeParamSchema,
  IdParamSchema,
  ListEventsQuerySchema,
  PublicEventsQuerySchema,
} from "../schemas/eventSchemas.js";
import { z } from "zod";

export const eventRoutes = Router();

// Public and optional auth routes
eventRoutes.get("/public", optionalAuth, validateQuery(PublicEventsQuerySchema), eventController.listPublic);
eventRoutes.get("/upcoming", optionalAuth, eventController.upcoming);
eventRoutes.get("/calendar", optionalAuth, validateQuery(CalendarQuerySchema), eventController.calendar);
eventRoutes.get("/stats", eventController.stats);
eventRoutes.get("/", optionalAuth, validateQuery(ListEventsQuerySchema), eventController.listAll);

// Filtered routes (must be before /:id)
eventRoutes.get("/date/:date", optionalAuth, validateParams(DateParamSchema), eventController.byDate);
eventRoutes.get(
  "/range/:startDate/:endDate",
  optionalAuth,
  validateParams(DateRangeParamSchema),
  eventController.byRange
);
eventRoutes.get("/category/:category", optionalAuth, eventController.byCategory);
eventRoutes.get("/location/:locationType", optionalAuth, eventController.byLocationType);
eventRoutes.get("/creator/:createdBy", optionalAuth, eventController.byCreator);
eventRoutes.get("/organization/:organizationId", optionalAuth, eventController.byOrganization);
eventRoutes.get("/:id", optionalAuth, validateParams(IdParamSchema), eventController.getById);

// Protected routes
eventRoutes.use(authenticate);

// Bulk operations
eventRoutes.post(
  "/bulk-delete",
  validateBody(z.object({ eventIds: z.array(z.string().uuid()).min(1) })),
  eventController.bulkDelete
);

// CRUD (create requires role)
eventRoutes.post("/", adminOrOrganization, validateBody(CreateEventSchema), eventController.create);

// ID-based routes LAST (prevents route shadowing)
eventRoutes.put("/:id", validateParams(IdParamSchema), validateBody(CreateEventSchema.partial()), eventController.update);
eventRoutes.delete("/:id", validateParams(IdParamSchema), eventController.remove);
// POST avoids CORS preflight issues when PATCH is omitted from Allow-Methods (e.g. older proxies).
eventRoutes.post("/:id/approve", validateParams(IdParamSchema), eventController.approve);
eventRoutes.post("/:id/reject", validateParams(IdParamSchema), eventController.reject);
eventRoutes.patch("/:id/approve", validateParams(IdParamSchema), eventController.approve);
eventRoutes.patch("/:id/reject", validateParams(IdParamSchema), eventController.reject);
eventRoutes.post("/:id/attend", validateParams(IdParamSchema), eventController.attend);

