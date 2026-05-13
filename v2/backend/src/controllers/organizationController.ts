import { asyncHandler } from "../middleware/async.js";
import { ok, toPositiveInt } from "../utils/http.js";
import { organizationService } from "../services/organizationService.js";

export const organizationController = {
  list: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.list({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  pending: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.pending({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  approved: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.approved({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  getById: asyncHandler(async (req, res) => ok(res, await organizationService.getById(req.params.id as string))),
  create: asyncHandler(async (req, res) => ok(res, await organizationService.create(req.body), 201)),
  update: asyncHandler(async (req, res) => ok(res, await organizationService.update(req.user!, req.params.id as string, req.body))),
  approve: asyncHandler(async (req, res) => ok(res, await organizationService.approve(req.params.id as string))),
  reject: asyncHandler(async (req, res) => ok(res, await organizationService.reject(req.params.id as string))),
  remove: asyncHandler(async (req, res) => ok(res, await organizationService.remove(req.user!, req.params.id as string))),
  users: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.users(req.params.id as string, {
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  posts: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.posts(req.params.id as string, {
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  events: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.events(req.params.id as string, {
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
  stats: asyncHandler(async (req, res) => ok(res, await organizationService.stats(req.params.id as string))),
  bulkDelete: asyncHandler(async (req, res) => ok(res, await organizationService.bulkDelete(req.body.organizationIds))),
  search: asyncHandler(async (req, res) => {
    const query = req.query as any;
    return ok(res, await organizationService.search(String(query.q || ""), {
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    }));
  }),
};

