import { query } from "../db/pool.js";
import type { Role } from "../types/auth.js";

export type PostRow = {
  id: string;
  title: string;
  content: string;
  author_id: string;
  organization_id: string | null;
  status: "draft" | "published" | "scheduled";
  category: string | null;
  categories: unknown;
  scheduled_for: string | null;
  featured: boolean;
  views: number;
  likes: number;
  comments: number;
  media: unknown;
  description: string | null;
  image: string | null;
  location: string | null;
  time: string | null;
  created_at: string;
  updated_at: string;
  author_name?: string;
  organization_name?: string | null;
};

function baseSelect() {
  return `
    SELECT p.*, u.name as author_name, o.name as organization_name
    FROM posts p
    JOIN users u ON p.author_id = u.id
    LEFT JOIN organizations o ON p.organization_id = o.id
  `;
}

type Filters = {
  status?: PostRow["status"];
  category?: string;
  featured?: boolean;
  authorId?: string;
  organizationId?: string;
  /** Only posts from approved orgs or with no org (e.g. legacy/admin). */
  publicAudience?: boolean;
};

function buildWhere(filters: Filters, params: unknown[]) {
  const conditions: string[] = [];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    conditions.push(sql.replace("$$", `$${params.length}`));
  };
  if (filters.status) add("p.status = $$", filters.status);
  if (filters.category) add("p.category = $$", filters.category);
  if (filters.featured !== undefined) add("p.featured = $$", filters.featured);
  if (filters.authorId) add("p.author_id = $$", filters.authorId);
  if (filters.organizationId) add("p.organization_id = $$", filters.organizationId);
  if (filters.publicAudience) {
    conditions.push("(p.organization_id IS NULL OR o.status = 'approved')");
  }
  return conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
}

function countFromClause(filters?: Filters): string {
  if (filters?.publicAudience) {
    return "posts p LEFT JOIN organizations o ON p.organization_id = o.id";
  }
  return "posts p";
}

export const postRepository = {
  async findById(id: string): Promise<PostRow | null> {
    const result = await query<PostRow>(`${baseSelect()} WHERE p.id = $1`, [id]);
    return result.rows[0] ?? null;
  },

  async list(input: { limit: number; offset: number; filters?: Filters; search?: string }): Promise<{ rows: PostRow[]; total: number }> {
    const safeLimit = Math.max(0, input.limit || 10);
    const safeOffset = Math.max(0, input.offset || 0);

    if (input.search) {
      const term = `%${input.search}%`;
      const audience =
        input.filters?.publicAudience === true
          ? " AND (p.organization_id IS NULL OR o.status = 'approved')"
          : "";
      const rows = await query<PostRow>(
        `${baseSelect()}
         WHERE p.status = 'published' AND (
           p.title ILIKE $1 OR
           p.content ILIKE $1 OR
           p.description ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )${audience}
         ORDER BY p.created_at DESC
         LIMIT $2 OFFSET $3`,
        [term, safeLimit, safeOffset]
      );
      const count = await query<{ count: string }>(
        `SELECT COUNT(*)::text as count
         FROM posts p
         JOIN users u ON p.author_id = u.id
         LEFT JOIN organizations o ON p.organization_id = o.id
         WHERE p.status = 'published' AND (
           p.title ILIKE $1 OR
           p.content ILIKE $1 OR
           p.description ILIKE $1 OR
           u.name ILIKE $1 OR
           o.name ILIKE $1
         )${audience}`,
        [term]
      );
      return { rows: rows.rows, total: Number(count.rows[0]?.count ?? 0) };
    }

    const params: unknown[] = [];
    const where = buildWhere(input.filters ?? {}, params);
    params.push(safeLimit, safeOffset);
    const rows = await query<PostRow>(
      `${baseSelect()}${where}
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const countParams: unknown[] = [];
    const countWhere = buildWhere(input.filters ?? {}, countParams);
    const count = await query<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM ${countFromClause(input.filters)}${countWhere}`,
      countParams
    );
    return { rows: rows.rows, total: Number(count.rows[0]?.count ?? 0) };
  },

  async create(input: {
    title: string;
    content: string;
    authorId: string;
    organizationId: string | null;
    status: PostRow["status"];
    category?: string;
    categories: string[];
    scheduledFor?: string;
    featured: boolean;
    description?: string;
    image?: string;
    media: string[];
    location?: string;
    time?: string;
  }): Promise<PostRow> {
    const result = await query<PostRow>(
      `INSERT INTO posts (title, content, author_id, organization_id, status, category, categories, scheduled_for, featured, description, image, media, location, time)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        input.title,
        input.content,
        input.authorId,
        input.organizationId,
        input.status,
        input.category ?? null,
        JSON.stringify(input.categories ?? []),
        input.scheduledFor ?? null,
        input.featured,
        input.description ?? null,
        input.image ?? null,
        JSON.stringify(input.media ?? []),
        input.location ?? null,
        input.time ?? null,
      ]
    );
    return (await this.findById(result.rows[0]!.id))!;
  },

  async update(id: string, updates: Partial<Record<string, unknown>>): Promise<PostRow | null> {
    const allowed = [
      "title",
      "content",
      "status",
      "category",
      "categories",
      "scheduled_for",
      "featured",
      "description",
      "image",
      "location",
      "time",
      "media",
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
      `UPDATE posts SET ${set.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length}`,
      params
    );
    return await this.findById(id);
  },

  async delete(id: string): Promise<void> {
    await query("DELETE FROM posts WHERE id = $1", [id]);
  },

  async publish(id: string): Promise<PostRow | null> {
    return await this.update(id, { status: "published" });
  },

  async incrementViews(id: string): Promise<number | null> {
    const result = await query<{ views: number }>(
      "UPDATE posts SET views = views + 1 WHERE id = $1 RETURNING views",
      [id]
    );
    return result.rows[0]?.views ?? null;
  },

  async incrementLikes(id: string): Promise<number | null> {
    const result = await query<{ likes: number }>(
      "UPDATE posts SET likes = likes + 1 WHERE id = $1 RETURNING likes",
      [id]
    );
    return result.rows[0]?.likes ?? null;
  },

  async bulkDelete(input: { ids: string[]; actorId: string; actorRole: Role }): Promise<number> {
    if (!input.ids.length) return 0;
    if (input.actorRole === "admin") {
      const res = await query("DELETE FROM posts WHERE id = ANY($1::uuid[])", [input.ids]);
      return res.rowCount ?? 0;
    }
    const res = await query(
      "DELETE FROM posts WHERE id = ANY($1::uuid[]) AND author_id = $2",
      [input.ids, input.actorId]
    );
    return res.rowCount ?? 0;
  },

  async stats() {
    const [total, published, draft, featured, views, likes] = await Promise.all([
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM posts"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM posts WHERE status = 'published'"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM posts WHERE status = 'draft'"),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM posts WHERE featured = true AND status = 'published'"),
      query<{ total: string | null }>("SELECT SUM(views)::text as total FROM posts"),
      query<{ total: string | null }>("SELECT SUM(likes)::text as total FROM posts"),
    ]);
    return {
      totalPosts: Number(total.rows[0]?.count ?? 0),
      publishedPosts: Number(published.rows[0]?.count ?? 0),
      draftPosts: Number(draft.rows[0]?.count ?? 0),
      featuredPosts: Number(featured.rows[0]?.count ?? 0),
      totalViews: Number(views.rows[0]?.total ?? 0),
      totalLikes: Number(likes.rows[0]?.total ?? 0),
    };
  },
};

