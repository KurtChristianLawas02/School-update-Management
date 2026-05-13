import { asyncHandler } from "../middleware/async.js";
import { ok, toPositiveInt } from "../utils/http.js";
import { postService } from "../services/postService.js";

export const postController = {
  listAll: asyncHandler(async (req, res) => {
    const query = { ...(req.query as any) };
    if (req.user!.role === "organization" && req.user!.organizationId) {
      query.organizationId = req.user!.organizationId;
    }
    return ok(res, await postService.listAll({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  listPublic: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await postService.listPublic({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  featured: asyncHandler(async (req, res) => ok(res, await postService.featured(toPositiveInt((req.query as any).limit, 10)))),
  stats: asyncHandler(async (_req, res) => ok(res, await postService.stats())),
  byAuthor: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await postService.listAll({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
      authorId: req.params.authorId as string,
    }));
  }),
  byOrganization: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await postService.listAll({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
      organizationId: req.params.organizationId as string,
    }));
  }),
  getById: asyncHandler(async (req, res) => ok(res, await postService.getById(req.params.id as string))),
  create: asyncHandler(async (req, res) => ok(res, await postService.create(req.user!, req.body), 201)),
  update: asyncHandler(async (req, res) => ok(res, await postService.update(req.user!, req.params.id as string, req.body))),
  remove: asyncHandler(async (req, res) => ok(res, await postService.remove(req.user!, req.params.id as string))),
  publish: asyncHandler(async (req, res) => ok(res, await postService.publish(req.user!, req.params.id as string))),
  like: asyncHandler(async (req, res) => ok(res, await postService.like(req.params.id as string))),
  view: asyncHandler(async (req, res) => ok(res, await postService.view(req.params.id as string))),
  bulkDelete: asyncHandler(async (req, res) => ok(res, await postService.bulkDelete(req.user!, req.body.postIds))),
};

