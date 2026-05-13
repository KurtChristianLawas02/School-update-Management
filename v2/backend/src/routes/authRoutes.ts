import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validation.js";
import {
  ChangePasswordSchema,
  LoginSchema,
  RegisterSchema,
  UpdateMeSchema,
} from "../schemas/authSchemas.js";
import { uploadRegisterProof } from "../middleware/upload.js";

export const authRoutes = Router();

// Public
authRoutes.post(
  "/register",
  uploadRegisterProof.single("profileImage"),
  validateBody(RegisterSchema),
  authController.register,
);
authRoutes.post("/login", validateBody(LoginSchema), authController.login);

// Protected
authRoutes.use(authenticate);
authRoutes.get("/me", authController.me);
authRoutes.put("/me", validateBody(UpdateMeSchema), authController.updateMe);
authRoutes.post("/logout", authController.logout);
authRoutes.post(
  "/change-password",
  validateBody(ChangePasswordSchema),
  authController.changePassword
);
authRoutes.post("/refresh-token", authController.refreshToken);

