import { query } from "../db/pool.js";
import type { Role } from "../types/auth.js";

export type EventRow = {
  id: string;
  title: string;
  description: string | null;
  date: string;
  time: string | null;
  location: string | null;
  location_type: string | null;
  category: "event" | "deadline" | "activity";
  created_by: string;
  organization_id: string | null;
  is_public: boolean;
  status: "pending" | "approved" | "rejected";
  color: string | null;
  attendees: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
  organization_name?: string | null;
};

function baseSelect() {
  return `
    SELECT e.*, u.name as created_by_name, o.name as organization_name
    FROM events e
    JOIN users u ON e.created_by = u.id
    LEFT JOIN organizations o ON e.organization_id = o.id
  `;
}

type ListFilters = {
  status?: "pending" | "approved" | "rejected";
  category?: EventRow["category"];
  locationType?: string;
  createdBy?: string;
  organizationId?: string;
  isPublic?: boolean;
  dateFrom?: string;
  dateTo?: string;
};

function buildWhere(filters: ListFilters, params: unknown[]) {
  const conditions: string[] = [];

  const add = (sql: string, value: unknown) => {
    params.push(value);
    conditions.push(sql.replace("$$", `$${params.length}`));
  };

  if (filters.status) add("e.status = $$", filters.status);
  if (filters.category) add("e.category = $$", filters.category);
  if (filters.locationType) add("e.location_type = $$", filters.locationType);
  if (filters.createdBy) add("e.created_by = $$", filters.createdBy);
  if (filters.organizationId) add("e.organization_id = $$", filters.organizationId);
  if (filters.isPublic !== undefined) add("e.is_public = $$", filters.isPublic);
  if (filters.dateFrom) add("e.date >= $$", filters.dateFrom);
  if (filters.dateTo) add("e.date <= $$", filters.dateTo);

  return conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
}

export const eventRepository = {
  async findById(id: string): Promise<EventRow | null> {
    const result = await query<EventRow>(
      `${baseSelect()} WHERE e.id = $1`,
      [id]
    );
    return result.rows[0] ?? null;
  },

  async list(input: {
    limit: number;
    offset: number;
    filters?: ListFilters;
    search?: string;
  }): Promise<{ rows: EventRow[]; total: number }> {
    const params: unknown[] = [];
    const rawL = input.limit;
    const rawO = input.offset;
    const safeLimit = Math.min(
      200,
      Math.max(1, Number.isFinite(rawL) && rawL > 0 ? Math.floor(rawL) : 10),
    );
    const safeOffset = Math.max(
      0,
      Number.isFinite(rawO) && rawO >= 0 ? Math.floor(rawO) : 0,
    );

    if (input.search) {
      params.push(`%${input.search}%`, safeLimit, safeOffset);

      const result = await query<EventRow>(
        `${baseSelect()}
         WHERE e.status = 'approved' AND (
           e.title ILIKE $1 OR
           e.description ILIKE $1 OR
           e.location ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )
         ORDER BY e.date ASC, e.time ASC
         LIMIT $2 OFFSET $3`,
        params
      );

      const count = await query<{ count: string }>(
        `SELECT COUNT(*)::text as count
         FROM events e
         JOIN users u ON e.created_by = u.id
         LEFT JOIN organizations o ON e.organization_id = o.id
         WHERE e.status = 'approved' AND (
           e.title ILIKE $1 OR
           e.description ILIKE $1 OR
           e.location ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )`,
        [`%${input.search}%`]
      );

      return { rows: result.rows, total: Number(count.rows[0]?.count ?? 0) };
    }

    const where = buildWhere(input.filters ?? {}, params);
    params.push(safeLimit, safeOffset);

    const result = await query<EventRow>(
      `${baseSelect()}${where}
       ORDER BY e.date ASC, e.time ASC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    const countParams: unknown[] = [];
    const countWhere = buildWhere(input.filters ?? {}, countParams);
    const count = await query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM events e${countWhere}`,
      countParams
    );

    return { rows: result.rows, total: Number(count.rows[0]?.count ?? 0) };
  },

  async create(input: {
    title: string;
    description?: string;
    date: string;
    time?: string;
    location?: string;
    locationType?: string;
    category: EventRow["category"];
    createdBy: string;
    organizationId: string | null;
    isPublic: boolean;
    status: EventRow["status"];
    color?: string;
    attendees: number;
    imageUrl?: string | null;
  }): Promise<EventRow | null> {
    const result = await query<EventRow>(
      `INSERT INTO events (title, description, date, time, location, location_type, category, created_by, organization_id, is_public, status, color, attendees, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        input.title,
        input.description ?? null,
        input.date,
        input.time ?? null,
        input.location ?? null,
        input.locationType ?? null,
        input.category,
        input.createdBy,
        input.organizationId ?? null,
        input.isPublic ?? true,
        input.status,
        input.color ?? "#3B82F6",
        Number(input.attendees) || 0,
        input.imageUrl ?? null,
      ]
    );

    const row = result.rows[0];
    if (!row?.id) return null;
    const created = await this.findById(row.id);
    if (created) return created;
    return {
      ...row,
      image_url: row.image_url ?? null,
      created_by_name: undefined,
      organization_name: null,
    };
  },

  async update(
    id: string,
    updates: Partial<EventRow>
  ): Promise<EventRow | null> {
    const allowed = [
      "title",
      "description",
      "date",
      "time",
      "location",
      "location_type",
      "category",
      "is_public",
      "status",
      "color",
      "attendees",
      "image_url",
    ] as const;
    const entries = Object.entries(updates).filter(([k, v]) => allowed.includes(k as any) && v !== undefined);
    if (!entries.length) return await this.findById(id);

    const set: string[] = [];
    const params: unknown[] = [];
    for (const [k, v] of entries) {
      params.push(v);
      set.push(`${k} = $${params.length}`);
    }
    params.push(id);
    await query(
      `UPDATE events SET ${set.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length}`,
      params
    );
    return await this.findById(id);
  },

  async delete(id: string): Promise<void> {
    await query("DELETE FROM events WHERE id = $1", [id]);
  },

  async approve(id: string): Promise<EventRow | null> {
    return await this.update(id, { status: "approved" });
  },

  async reject(id: string): Promise<EventRow | null> {
    return await this.update(id, { status: "rejected" });
  },

  async bulkDelete(input: { ids: string[]; actorId: string; actorRole: Role }): Promise<number> {
    if (!input.ids.length) return 0;

    if (input.actorRole === "admin") {
      const result = await query(
        "DELETE FROM events WHERE id = ANY($1::uuid[])",
        [input.ids]
      );
      return result.rowCount ?? 0;
    }

    const result = await query(
      "DELETE FROM events WHERE id = ANY($1::uuid[]) AND created_by = $2",
      [input.ids, input.actorId]
    );
    return result.rowCount ?? 0;
  },

  async stats(): Promise<{
    totalEvents: number;
    publishedEvents: number;
    draftEvents: number;
    publicEvents: number;
    totalAttendees: number;
    upcomingEvents: number;
  }> {
    const [total, approved, pending, pub, attendees, upcoming] = await Promise.all([
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events WHERE status = 'approved'"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events WHERE status = 'pending'"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events WHERE is_public = true AND status = 'approved'"),
      query<{ total: string | null }>("SELECT SUM(attendees)::text as total FROM events"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events WHERE date >= CURRENT_DATE AND status = 'approved'"),
    ]);

    return {
      totalEvents: Number(total.rows[0]?.count ?? 0),
      publishedEvents: Number(approved.rows[0]?.count ?? 0),
      draftEvents: Number(pending.rows[0]?.count ?? 0),
      publicEvents: Number(pub.rows[0]?.count ?? 0),
      totalAttendees: Number(attendees.rows[0]?.total ?? 0),
      upcomingEvents: Number(upcoming.rows[0]?.count ?? 0),
    };
  },

  async calendar(startDate: string, endDate: string): Promise<EventRow[]> {
    const result = await query<EventRow>(
      `${baseSelect()}
       WHERE e.date >= $1 AND e.date <= $2 AND e.status = 'approved'
       ORDER BY e.date ASC, e.time ASC`,
      [startDate, endDate]
    );
    return result.rows;
  },

  async upcoming(limit: number): Promise<EventRow[]> {
    const result = await query<EventRow>(
      `${baseSelect()}
       WHERE e.status = 'approved' AND e.is_public = true AND e.date >= CURRENT_DATE
       ORDER BY e.date ASC, e.time ASC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  },

  async publicList(input: { limit: number; offset: number; category?: string; search?: string }): Promise<{ rows: EventRow[]; total: number }> {
    const rawL = input.limit;
    const rawO = input.offset;
    const safeLimit = Math.min(
      200,
      Math.max(1, Number.isFinite(rawL) && rawL > 0 ? Math.floor(rawL) : 10),
    );
    const safeOffset = Math.max(
      0,
      Number.isFinite(rawO) && rawO >= 0 ? Math.floor(rawO) : 0,
    );

    if (input.search) {
      const result = await query<EventRow>(
        `${baseSelect()}
         WHERE e.status = 'approved' AND e.is_public = true AND (
           e.title ILIKE $1 OR
           e.description ILIKE $1 OR
           e.location ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )
         ORDER BY e.date ASC, e.time ASC
         LIMIT $2 OFFSET $3`,
        [`%${input.search}%`, safeLimit, safeOffset]
      );
      const count = await query<{ count: string }>(
        `SELECT COUNT(*)::text as count
         FROM events e
         JOIN users u ON e.created_by = u.id
         LEFT JOIN organizations o ON e.organization_id = o.id
         WHERE e.status = 'approved' AND e.is_public = true AND (
           e.title ILIKE $1 OR
           e.description ILIKE $1 OR
           e.location ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )`,
        [`%${input.search}%`]
      );
      return { rows: result.rows, total: Number(count.rows[0]?.count ?? 0) };
    }

    const params: unknown[] = ["approved", true];
    let where = " WHERE e.status = $1 AND e.is_public = $2";
    if (input.category) {
      params.push(input.category);
      where += ` AND e.category = $${params.length}`;
    }
    params.push(safeLimit, safeOffset);

    const result = await query<EventRow>(
      `${baseSelect()}${where}
       ORDER BY e.date ASC, e.time ASC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countParams: unknown[] = ["approved", true];
    let countWhere = " WHERE e.status = $1 AND e.is_public = $2";
    if (input.category) {
      countParams.push(input.category);
      countWhere += ` AND e.category = $${countParams.length}`;
    }
    const count = await query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM events e${countWhere}`,
      countParams
    );
    return { rows: result.rows, total: Number(count.rows[0]?.count ?? 0) };
  },

  async hasPublishedConflict(input: {
    date: string;
    locationType: string;
    exceptId?: string;
  }): Promise<boolean> {
    const params: unknown[] = [input.date, input.locationType, "approved"];
    let sql =
      "SELECT id FROM events WHERE date = $1 AND location_type = $2 AND status = $3";
    if (input.exceptId) {
      params.push(input.exceptId);
      sql += ` AND id != $4`;
    }
    const result = await query(sql, params);
    return result.rows.length > 0;
  },

  async incrementAttendees(id: string): Promise<number | null> {
    const result = await query<{ attendees: number }>(
      "UPDATE events SET attendees = attendees + 1 WHERE id = $1 RETURNING attendees",
      [id]
    );
    return result.rows[0]?.attendees ?? null;
  },
};

