import { AppError } from "../middleware/errors.js";
import { eventRepository, type EventRow } from "../repositories/eventRepository.js";
import { organizationRepository } from "../repositories/organizationRepository.js";
import type { RequestUser } from "../types/auth.js";
import { assertDateRange } from "../utils/date.js";
import { sanitizePagination } from "../utils/http.js";

/** PG `date` may arrive as a JS Date; JSON would shift day by TZ. Always emit YYYY-MM-DD. */
function normalizeEventDate(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(value).slice(0, 10);
}

function toDto(row: EventRow) {
  const image = row.image_url ?? undefined;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    date: normalizeEventDate(row.date as unknown),
    time: row.time,
    location: row.location,
    locationType: row.location_type,
    category: row.category,
    createdBy: row.created_by,
    organizationId: row.organization_id,
    isPublic: row.is_public,
    status: row.status,
    color: row.color,
    attendees: row.attendees,
    image,
    imageUrl: image,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdByName: row.created_by_name,
    organizationName: row.organization_name,
  };
}

function assertOwnerOrAdmin(event: EventRow, actor: RequestUser) {
  if (event.created_by !== actor.id && actor.role !== "admin") {
    throw new AppError("FORBIDDEN", "You can only modify your own events", 403);
  }
}

export const eventService = {
  async listAll(query: {
    page: number;
    limit: number;
    status?: "pending" | "approved" | "rejected";
    category?: "event" | "deadline" | "activity";
    locationType?: string;
    createdBy?: string;
    organizationId?: string;
    isPublic?: boolean;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }) {
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const { rows, total } = await eventRepository.list({
      limit,
      offset,
      filters: {
        status: query.status,
        category: query.category,
        locationType: query.locationType,
        createdBy: query.createdBy,
        organizationId: query.organizationId,
        isPublic: query.isPublic,
        dateFrom: query.dateFrom,
        dateTo: query.dateTo,
      },
      search: query.search,
    });

    return {
      events: rows.map(toDto),
      pagination: { page, limit, total },
    };
  },

  async listPublic(query: { page: number; limit: number; category?: string; search?: string }) {
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const { rows, total } = await eventRepository.publicList({
      limit,
      offset,
      category: query.category,
      search: query.search,
    });
    return { events: rows.map(toDto), pagination: { page, limit, total } };
  },

  async upcoming(limit: number) {
    const safe =
      Number.isFinite(limit) && limit >= 1 ? Math.min(200, Math.floor(limit)) : 10;
    const rows = await eventRepository.upcoming(safe);
    return { events: rows.map(toDto) };
  },

  async calendar(startDate: string, endDate: string) {
    assertDateRange(startDate, endDate, 366);
    const rows = await eventRepository.calendar(startDate, endDate);
    return { events: rows.map(toDto) };
  },

  async stats() {
    const stats = await eventRepository.stats();
    return { stats };
  },

  async getById(id: string, viewer?: RequestUser) {
    const row = await eventRepository.findById(id);
    if (!row) throw new AppError("NOT_FOUND", "Event not found", 404);
    if (!viewer) {
      if (row.status !== "approved" || !row.is_public) {
        throw new AppError("NOT_FOUND", "Event not found", 404);
      }
    } else if (viewer.role === "organization" && viewer.organizationId) {
      if (row.organization_id !== viewer.organizationId) {
        throw new AppError("FORBIDDEN", "You cannot view this event", 403);
      }
    }
    return { event: toDto(row) };
  },

  async create(actor: RequestUser, input: any) {
    if (
      typeof input.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(input.date)
    ) {
      const now = new Date();
      const todayYmd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (input.date < todayYmd) {
        throw new AppError("BAD_REQUEST", "Event date cannot be in the past", 400);
      }
    }

    const locationType = input.locationType ?? null;
    if (locationType) {
      const conflict = await eventRepository.hasPublishedConflict({
        date: input.date,
        locationType,
      });
      if (conflict) {
        throw new AppError(
          "CONFLICT",
          `Cannot create event. The ${locationType} is already booked on ${input.date}`,
          409
        );
      }
    }

    const status: EventRow["status"] =
      actor.role === "admin"
        ? input.status === "pending"
          ? "pending"
          : "approved"
        : "pending";

    const organizationId =
      actor.role === "admin"
        ? (input.organizationId ?? null)
        : (actor.organizationId ?? null);

    if (organizationId) {
      const org = await organizationRepository.findById(organizationId);
      if (!org) {
        throw new AppError("BAD_REQUEST", "Organization not found", 400);
      }
    }

    const created = await eventRepository.create({
      title: input.title,
      description: input.description ?? null,
      date: input.date,
      time: input.time ?? null,
      location: input.location ?? null,
      locationType: input.locationType ?? null,
      category: input.category,
      createdBy: actor.id,
      organizationId,
      isPublic: input.isPublic ?? true,
      status,
      color: input.color ?? null,
      attendees: input.attendees ?? 0,
      imageUrl: input.imageUrl ?? null,
    });

    if (!created) {
      throw new AppError(
        "INTERNAL_ERROR",
        "Event was created but could not be loaded",
        500,
      );
    }

    return { message: "Event created successfully", event: toDto(created) };
  },

  async update(actor: RequestUser, id: string, input: any) {
    const existing = await eventRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "Event not found", 404);
    assertOwnerOrAdmin(existing, actor);

    const nextDate = input.date ?? existing.date;
    const nextLocationType = input.locationType ?? existing.location_type;
    if (nextLocationType && (input.date !== undefined || input.locationType !== undefined)) {
      const conflict = await eventRepository.hasPublishedConflict({
        date: nextDate,
        locationType: nextLocationType,
        exceptId: id,
      });
      if (conflict) {
        throw new AppError(
          "CONFLICT",
          `Cannot update event. The ${nextLocationType} is already booked on ${nextDate}`,
          409
        );
      }
    }

    const updateData: any = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description ?? null;
    if (input.date !== undefined) updateData.date = input.date;
    if (input.time !== undefined) updateData.time = input.time ?? null;
    if (input.location !== undefined) updateData.location = input.location ?? null;
    if (input.locationType !== undefined) updateData.location_type = input.locationType ?? null;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.isPublic !== undefined) updateData.is_public = input.isPublic;
    if (input.status !== undefined && actor.role === "admin") {
      updateData.status = input.status;
    }
    if (input.color !== undefined) updateData.color = input.color ?? null;
    if (input.attendees !== undefined) updateData.attendees = input.attendees;
    if (input.imageUrl !== undefined) updateData.image_url = input.imageUrl ?? null;

    if (!Object.keys(updateData).length) {
      throw new AppError("BAD_REQUEST", "No valid fields to update", 400);
    }

    const updated = await eventRepository.update(id, updateData);
    return { message: "Event updated successfully", event: toDto(updated!) };
  },

  async remove(actor: RequestUser, id: string) {
    const existing = await eventRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "Event not found", 404);
    assertOwnerOrAdmin(existing, actor);
    await eventRepository.delete(id);
    return { message: "Event deleted successfully" };
  },

  async approve(actor: RequestUser, id: string) {
    const existing = await eventRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "Event not found", 404);
    if (actor.role !== "admin") {
      throw new AppError("FORBIDDEN", "Only admins can approve events", 403);
    }
    const updated = await eventRepository.approve(id);
    return { message: "Event approved successfully", event: toDto(updated!) };
  },

  async reject(actor: RequestUser, id: string) {
    const existing = await eventRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "Event not found", 404);
    if (actor.role !== "admin") {
      throw new AppError("FORBIDDEN", "Only admins can reject events", 403);
    }
    const updated = await eventRepository.reject(id);
    return { message: "Event rejected successfully", event: toDto(updated!) };
  },

  async attend(id: string) {
    const attendees = await eventRepository.incrementAttendees(id);
    if (attendees === null) throw new AppError("NOT_FOUND", "Event not found", 404);
    return { message: "Event attendees incremented", attendees };
  },

  async bulkDelete(actor: RequestUser, eventIds: string[]) {
    if (!Array.isArray(eventIds) || eventIds.length === 0) {
      throw new AppError("BAD_REQUEST", "Event IDs array is required", 400);
    }
    const deletedCount = await eventRepository.bulkDelete({
      ids: eventIds,
      actorId: actor.id,
      actorRole: actor.role,
    });
    return { message: `${deletedCount} events deleted successfully`, deletedCount };
  },
};

