import type { Request } from "express";
import { asyncHandler } from "../middleware/async.js";
import { ok, toPositiveInt } from "../utils/http.js";
import { eventService } from "../services/eventService.js";

/** Enforce public vs organization visibility for any event list endpoint. */
function eventListAuthScope(req: Request): Record<string, unknown> {
  if (!req.user) {
    return { status: "approved", isPublic: true };
  }
  if (req.user.role === "organization" && req.user.organizationId) {
    return { organizationId: req.user.organizationId };
  }
  return {};
}

export const eventController = {
  listAll: asyncHandler(async (req, res) => {
    const raw = req.query as Record<string, unknown>;
    const query: Record<string, unknown> = { ...raw, ...eventListAuthScope(req) };
    const result = await eventService.listAll({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    } as any);
    return ok(res, result);
  }),

  listPublic: asyncHandler(async (req, res) => {
    const query = req.query as any;
    const result = await eventService.listPublic({
      ...query,
      page: toPositiveInt(query.page, 1),
      limit: toPositiveInt(query.limit, 50),
    });
    return ok(res, result);
  }),

  upcoming: asyncHandler(async (req, res) => {
    const limit = toPositiveInt((req.query as any).limit, 10);
    const result = await eventService.upcoming(limit);
    return ok(res, result);
  }),

  calendar: asyncHandler(async (req, res) => {
    const { startDate, endDate } = req.query as any;
    const result = await eventService.calendar(startDate, endDate);
    return ok(res, result);
  }),

  stats: asyncHandler(async (_req, res) => {
    const result = await eventService.stats();
    return ok(res, result);
  }),

  getById: asyncHandler(async (req, res) => {
    const result = await eventService.getById(req.params.id as string, req.user);
    return ok(res, result);
  }),

  create: asyncHandler(async (req, res) => {
    const result = await eventService.create(req.user!, req.body);
    return ok(res, result, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const result = await eventService.update(req.user!, (req.params.id as string), req.body);
    return ok(res, result);
  }),

  remove: asyncHandler(async (req, res) => {
    const result = await eventService.remove(req.user!, (req.params.id as string));
    return ok(res, result);
  }),


  approve: asyncHandler(async (req, res) => {
    const result = await eventService.approve(req.user!, (req.params.id as string));
    return ok(res, result);
  }),

  reject: asyncHandler(async (req, res) => {
    const result = await eventService.reject(req.user!, (req.params.id as string));
    return ok(res, result);
  }),

  attend: asyncHandler(async (req, res) => {
    const result = await eventService.attend(req.params.id as string);
    return ok(res, result);
  }),

  bulkDelete: asyncHandler(async (req, res) => {
    const result = await eventService.bulkDelete(req.user!, req.body.eventIds);
    return ok(res, result);
  }),

  byDate: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: 1,
      limit: toPositiveInt((req.query as any).limit, 50),
      dateFrom: req.params.date as string,
      dateTo: req.params.date as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, { events: result.events });
  }),

  byRange: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: 1,
      limit: toPositiveInt((req.query as any).limit, 50),
      dateFrom: req.params.startDate as string,
      dateTo: req.params.endDate as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, { events: result.events });
  }),

  byCategory: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: toPositiveInt((req.query as any).page, 1),
      limit: toPositiveInt((req.query as any).limit, 50),
      category: req.params.category as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, result);
  }),

  byLocationType: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: toPositiveInt((req.query as any).page, 1),
      limit: toPositiveInt((req.query as any).limit, 50),
      locationType: req.params.locationType as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, result);
  }),

  byCreator: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: toPositiveInt((req.query as any).page, 1),
      limit: toPositiveInt((req.query as any).limit, 50),
      createdBy: req.params.createdBy as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, result);
  }),

  byOrganization: asyncHandler(async (req, res) => {
    const result = await eventService.listAll({
      page: toPositiveInt((req.query as any).page, 1),
      limit: toPositiveInt((req.query as any).limit, 50),
      organizationId: req.params.organizationId as string,
      ...eventListAuthScope(req),
    } as any);
    return ok(res, result);
  }),
};

