import { query } from "../db/pool.js";

export type DbOrganization = {
  id: string;
  name: string;
  email: string;
  description: string | null;
  contact_person: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  industry: string | null;
  employee_count: number | null;
  document_url: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
};

export const organizationRepository = {
  async findByEmail(email: string): Promise<DbOrganization | null> {
    const result = await query<DbOrganization>(
      "SELECT * FROM organizations WHERE email = $1",
      [email]
    );
    return result.rows[0] ?? null;
  },

  async findById(id: string): Promise<DbOrganization | null> {
    const result = await query<DbOrganization>(
      "SELECT * FROM organizations WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  },

  async create(input: {
    name: string;
    email: string;
    description?: string;
    contactPerson?: string;
    phone?: string;
    address?: string;
    website?: string;
    industry?: string;
    employeeCount?: number;
    status?: DbOrganization["status"];
    documentUrl?: string;
  }): Promise<DbOrganization> {
    const result = await query<DbOrganization>(
      `INSERT INTO organizations
        (name, email, description, contact_person, phone, address, website, industry, employee_count, status, document_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        input.name,
        input.email,
        input.description ?? "",
        input.contactPerson ?? null,
        input.phone ?? null,
        input.address ?? null,
        input.website ?? null,
        input.industry ?? null,
        input.employeeCount ?? 0,
        input.status ?? "pending",
        input.documentUrl ?? null,
      ]
    );
    return result.rows[0]!;
  },

  async list(limit = 50, offset = 0, status?: DbOrganization["status"], search?: string) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const params: unknown[] = [];
    const conditions: string[] = [];
    if (status) {
      params.push(status);
      conditions.push(`o.status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(o.name ILIKE $${params.length} OR o.email ILIKE $${params.length} OR o.description ILIKE $${params.length} OR o.industry ILIKE $${params.length})`
      );
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    params.push(safeLimit, safeOffset);
    const result = await query<any>(
      `SELECT o.*, COUNT(u.id) as user_count
       FROM organizations o
       LEFT JOIN users u ON o.id = u.organization_id
       ${where}
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return result.rows as Array<DbOrganization & { user_count: string }>;
  },

  async update(id: string, updates: Partial<DbOrganization>): Promise<DbOrganization | null> {
    const allowed = [
      "name",
      "email",
      "description",
      "contact_person",
      "phone",
      "address",
      "website",
      "industry",
      "employee_count",
      "status",
      "document_url",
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
    const result = await query<DbOrganization>(
      `UPDATE organizations SET ${set.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = $${params.length} RETURNING *`,
      params
    );
    return result.rows[0] ?? null;
  },

  async delete(id: string): Promise<void> {
    await query("DELETE FROM organizations WHERE id = $1", [id]);
  },

  async bulkDelete(ids: string[]) {
    const result = await query("DELETE FROM organizations WHERE id = ANY($1)", [ids]);
    return result.rowCount ?? 0;
  },

  async orgUsers(id: string, limit = 50, offset = 0) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const res = await query(
      `SELECT u.* FROM users u WHERE u.organization_id = $1 ORDER BY u.created_at DESC LIMIT $2 OFFSET $3`,
      [id, safeLimit, safeOffset]
    );
    return res.rows;
  },

  async orgPosts(id: string, limit = 50, offset = 0) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const res = await query(
      `SELECT p.*, u.name as author_name
       FROM posts p
       JOIN users u ON p.author_id = u.id
       WHERE p.organization_id = $1
       ORDER BY p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, safeLimit, safeOffset]
    );
    return res.rows;
  },

  async orgEvents(id: string, limit = 50, offset = 0) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const res = await query(
      `SELECT e.*, u.name as created_by_name
       FROM events e
       JOIN users u ON e.created_by = u.id
       WHERE e.organization_id = $1
       ORDER BY e.date DESC
       LIMIT $2 OFFSET $3`,
      [id, safeLimit, safeOffset]
    );
    return res.rows;
  },

  async stats(id: string) {
    const [userCount, postCount, eventCount, publishedPosts] = await Promise.all([
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM users WHERE organization_id = $1", [id]),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM posts WHERE organization_id = $1", [id]),
      query<{ count: string }>("SELECT COUNT(*)::text as count FROM events WHERE organization_id = $1", [id]),
      query<{ count: string }>(
        "SELECT COUNT(*)::text as count FROM posts WHERE organization_id = $1 AND status = $2",
        [id, "published"]
      ),
    ]);
    return {
      userCount: Number(userCount.rows[0]?.count ?? 0),
      postCount: Number(postCount.rows[0]?.count ?? 0),
      eventCount: Number(eventCount.rows[0]?.count ?? 0),
      publishedPosts: Number(publishedPosts.rows[0]?.count ?? 0),
    };
  },
};

