import { Router } from "express";
import { z } from "zod";
import { postController } from "../controllers/postController.js";
import { authenticate, adminOrOrganization, optionalAuth } from "../middleware/auth.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validation.js";
import { CreatePostSchema, ListPostsQuerySchema, PublicPostsQuerySchema, UpdatePostSchema } from "../schemas/postSchemas.js";
import { upload } from "../middleware/upload.js";
import { env } from "../utils/env.js";

export const postRoutes = Router();

// Public
postRoutes.get("/public", optionalAuth, validateQuery(PublicPostsQuerySchema), postController.listPublic);
postRoutes.get("/featured", optionalAuth, postController.featured);
postRoutes.get("/stats", postController.stats);

// Protected
postRoutes.use(authenticate);

postRoutes.get("/", validateQuery(ListPostsQuerySchema), postController.listAll);
postRoutes.post("/", adminOrOrganization, validateBody(CreatePostSchema), postController.create);
postRoutes.post(
  "/bulk-delete",
  validateBody(z.object({ postIds: z.array(z.string().uuid()).min(1) })),
  postController.bulkDelete
);

postRoutes.post(
  "/upload-image",
  adminOrOrganization,
  upload.single("image"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: { code: "BAD_REQUEST", message: "No image file provided" },
      });
    }
    const baseUrl = env.API_BASE_URL || `${req.protocol}://${req.get("host")}`;
    const url = `${baseUrl}/uploads/${req.file.filename}`;
    return res.json({ success: true, data: { filename: req.file.filename, url } });
  }
);

// Filtered routes
postRoutes.get("/author/:authorId", postController.byAuthor);
postRoutes.get("/organization/:organizationId", postController.byOrganization);

postRoutes.get("/:id", validateParams(z.object({ id: z.string().uuid() })), postController.getById);
postRoutes.put("/:id", validateParams(z.object({ id: z.string().uuid() })), validateBody(UpdatePostSchema), postController.update);
postRoutes.delete("/:id", validateParams(z.object({ id: z.string().uuid() })), postController.remove);
postRoutes.post("/:id/publish", validateParams(z.object({ id: z.string().uuid() })), postController.publish);
postRoutes.post("/:id/like", validateParams(z.object({ id: z.string().uuid() })), postController.like);
postRoutes.post("/:id/view", validateParams(z.object({ id: z.string().uuid() })), postController.view);

