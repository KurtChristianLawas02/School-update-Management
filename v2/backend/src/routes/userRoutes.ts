import { Router } from "express";
import { z } from "zod";
import { userController } from "../controllers/userController.js";
import { authenticate, adminOnly } from "../middleware/auth.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validation.js";
import { ListUsersQuerySchema, UpdateUserSchema } from "../schemas/userSchemas.js";

export const userRoutes = Router();

userRoutes.use(authenticate);

// Admin-only
userRoutes.get("/", adminOnly, validateQuery(ListUsersQuerySchema), userController.list);
userRoutes.put("/:id", adminOnly, validateParams(z.object({ id: z.string().uuid() })), validateBody(UpdateUserSchema), userController.update);
userRoutes.delete("/:id", adminOnly, validateParams(z.object({ id: z.string().uuid() })), userController.remove);
userRoutes.post(
  "/bulk-delete",
  adminOnly,
  validateBody(z.object({ userIds: z.array(z.string().uuid()).min(1) })),
  userController.bulkDelete
);

// Authenticated (non-admin) routes
userRoutes.get("/:id", validateParams(z.object({ id: z.string().uuid() })), userController.getById);
userRoutes.get("/:id/posts", validateParams(z.object({ id: z.string().uuid() })), userController.userPosts);
userRoutes.get("/:id/events", validateParams(z.object({ id: z.string().uuid() })), userController.userEvents);
userRoutes.get("/:id/stats", validateParams(z.object({ id: z.string().uuid() })), userController.stats);

