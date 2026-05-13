import { asyncHandler } from "../middleware/async.js";
import { ok } from "../utils/http.js";
import { userService } from "../services/userService.js";

export const userController = {
  list: asyncHandler(async (req, res) => ok(res, await userService.list(req.query as any))),
  getById: asyncHandler(async (req, res) => ok(res, await userService.getById(req.params.id as string))),
  update: asyncHandler(async (req, res) => ok(res, await userService.update(req.user!, req.params.id as string, req.body))),
  remove: asyncHandler(async (req, res) => ok(res, await userService.remove(req.user!, req.params.id as string))),
  userPosts: asyncHandler(async (req, res) => ok(res, await userService.userPosts(req.params.id as string, req.query as any))),
  userEvents: asyncHandler(async (req, res) => ok(res, await userService.userEvents(req.params.id as string, req.query as any))),
  stats: asyncHandler(async (req, res) => ok(res, await userService.stats(req.params.id as string))),
  bulkDelete: asyncHandler(async (req, res) => ok(res, await userService.bulkDelete(req.user!, req.body.userIds))),
};

