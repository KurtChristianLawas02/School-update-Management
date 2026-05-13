import { Router } from "express";
import { z } from "zod";
import { organizationController } from "../controllers/organizationController.js";
import { authenticate, adminOnly, optionalAuth } from "../middleware/auth.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validation.js";
import { CreateOrganizationSchema, ListOrganizationsQuerySchema, UpdateOrganizationSchema } from "../schemas/organizationSchemas.js";

export const organizationRoutes = Router();

// Public
organizationRoutes.get("/search", organizationController.search);
organizationRoutes.get("/", optionalAuth, validateQuery(ListOrganizationsQuerySchema), organizationController.list);
organizationRoutes.get("/:id", optionalAuth, validateParams(z.object({ id: z.string().uuid() })), organizationController.getById);

// Protected
organizationRoutes.use(authenticate);
organizationRoutes.get("/pending", adminOnly, organizationController.pending);
organizationRoutes.get("/approved", organizationController.approved);

organizationRoutes.post("/", validateBody(CreateOrganizationSchema), organizationController.create);
organizationRoutes.post(
  "/bulk-delete",
  adminOnly,
  validateBody(z.object({ organizationIds: z.array(z.string().uuid()).min(1) })),
  organizationController.bulkDelete
);


organizationRoutes.put("/:id", validateParams(z.object({ id: z.string().uuid() })), validateBody(UpdateOrganizationSchema), organizationController.update);
organizationRoutes.delete("/:id", validateParams(z.object({ id: z.string().uuid() })), organizationController.remove);

organizationRoutes.put("/:id/approve", adminOnly, validateParams(z.object({ id: z.string().uuid() })), organizationController.approve);
organizationRoutes.put("/:id/reject", adminOnly, validateParams(z.object({ id: z.string().uuid() })), organizationController.reject);

organizationRoutes.get("/:id/users", validateParams(z.object({ id: z.string().uuid() })), organizationController.users);
organizationRoutes.get("/:id/posts", validateParams(z.object({ id: z.string().uuid() })), organizationController.posts);
organizationRoutes.get("/:id/events", validateParams(z.object({ id: z.string().uuid() })), organizationController.events);
organizationRoutes.get("/:id/stats", validateParams(z.object({ id: z.string().uuid() })), organizationController.stats);

