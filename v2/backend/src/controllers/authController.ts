import { asyncHandler } from "../middleware/async.js";
import { ok } from "../utils/http.js";
import { authService } from "../services/authService.js";
import { env } from "../utils/env.js";

export const authController = {
  register: asyncHandler(async (req, res) => {
    let documentUrl: string | undefined;
    let profileMimeType: string | undefined;
    if (req.file) {
      const baseUrl = env.API_BASE_URL || `${req.protocol}://${req.get("host")}`;
      documentUrl = `${baseUrl}/uploads/${req.file.filename}`;
      profileMimeType = req.file.mimetype;
    }
    const result = await authService.register({ ...req.body, documentUrl, profileMimeType });
    return ok(res, result, 201);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    return ok(res, result);
  }),

  me: asyncHandler(async (req, res) => {
    const result = await authService.getMe(req.user!.id);
    return ok(res, result);
  }),

  updateMe: asyncHandler(async (req, res) => {
    const result = await authService.updateMe(req.user!.id, req.body);
    return ok(res, result);
  }),

  logout: asyncHandler(async (_req, res) => {
    return ok(res, { message: "Logout successful" });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const result = await authService.changePassword(req.user!.id, req.body);
    return ok(res, result);
  }),

  refreshToken: asyncHandler(async (req, res) => {
    const result = await authService.refreshToken(req.user!.id);
    return ok(res, result);
  }),
};

