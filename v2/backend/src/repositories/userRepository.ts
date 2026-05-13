import { query } from "../db/pool.js";
import type { RequestUser, Role } from "../types/auth.js";

export type DbUser = {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  username: string | null;
  avatar_url: string | null;
  role: Role;
  organization_id: string | null;
  created_at: string;
  updated_at: string;
};

export const userRepository = {
  async findAuthUserById(id: string): Promise<RequestUser | null> {
    const result = await query<{
      id: string;
      email: string;
      name: string;
      role: Role;
      organization_id: string | null;
    }>(
      "SELECT id, email, name, role, organization_id FROM users WHERE id = $1",
      [id]
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role,
      organizationId: row.organization_id,
    };
  },

  async findByEmail(email: string): Promise<DbUser | null> {
    const normalized = email.trim().toLowerCase();
    const result = await query<DbUser>(
      "SELECT * FROM users WHERE LOWER(TRIM(email)) = $1",
      [normalized],
    );
    return result.rows[0] ?? null;
  },

  async findByUsername(username: string): Promise<DbUser | null> {
    const normalized = username.trim().toLowerCase();
    if (!normalized) return null;
    const result = await query<DbUser>(
      "SELECT * FROM users WHERE LOWER(TRIM(username)) = $1",
      [normalized],
    );
    return result.rows[0] ?? null;
  },

  async findById(id: string): Promise<DbUser | null> {
    const result = await query<DbUser>("SELECT * FROM users WHERE id = $1", [id]);
    return result.rows[0] ?? null;
  },

  async create(input: {
    email: string;
    passwordHash: string;
    name: string;
    role: Role;
    organizationId?: string | null;
    username?: string | null;
    avatarUrl?: string | null;
  }): Promise<DbUser> {
    const result = await query<DbUser>(
      `INSERT INTO users (email, password_hash, name, role, organization_id, username, avatar_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        input.email,
        input.passwordHash,
        input.name,
        input.role,
        input.organizationId ?? null,
        input.username ?? null,
        input.avatarUrl ?? null,
      ],
    );
    return result.rows[0]!;
  },

  async update(
    id: string,
    updates: Partial<{
      email: string;
      password_hash: string;
      name: string;
      organization_id: string | null;
      username: string | null;
      avatar_url: string | null;
    }>
  ): Promise<DbUser | null> {
    const allowed = [
      "email",
      "password_hash",
      "name",
      "organization_id",
      "username",
      "avatar_url",
    ] as const;
    const entries = Object.entries(updates).filter(([k, v]) => allowed.includes(k as any) && v !== undefined);
    if (!entries.length) return await this.findById(id);

    const setParts: string[] = [];
    const params: unknown[] = [];
    for (const [key, value] of entries) {
      params.push(value);
      setParts.push(`${key} = $${params.length}`);
    }
    params.push(id);

    const result = await query<DbUser>(
      `UPDATE users
       SET ${setParts.join(", ")}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${params.length}
       RETURNING *`,
      params
    );
    return result.rows[0] ?? null;
  },

  async list(limit = 50, offset = 0, role?: Role) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const params: unknown[] = [];
    let where = "";
    if (role) {
      params.push(role);
      where = "WHERE u.role = $1";
    }
    params.push(safeLimit, safeOffset);
    const result = await query<any>(
      `SELECT u.*, o.name as organization_name
       FROM users u
       LEFT JOIN organizations o ON u.organization_id = o.id
       ${where}
       ORDER BY u.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return result.rows as Array<DbUser & { organization_name: string | null }>;
  },

  async delete(id: string) {
    await query("DELETE FROM users WHERE id = $1", [id]);
  },

  async userPosts(userId: string, limit = 50, offset = 0) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const res = await query<any>(
      `SELECT p.*, o.name as organization_name
       FROM posts p
       LEFT JOIN organizations o ON p.organization_id = o.id
       WHERE p.author_id = $1
       ORDER BY p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, safeLimit, safeOffset]
    );
    return res.rows;
  },

  async userEvents(userId: string, limit = 50, offset = 0) {
    const safeLimit = Math.max(0, limit || 50);
    const safeOffset = Math.max(0, offset || 0);
    const res = await query<any>(
      `SELECT e.*, o.name as organization_name
       FROM events e
       LEFT JOIN organizations o ON e.organization_id = o.id
       WHERE e.created_by = $1
       ORDER BY e.date DESC
       LIMIT $2 OFFSET $3`,
      [userId, safeLimit, safeOffset]
    );
    return res.rows;
  },

  async bulkDelete(ids: string[]) {
    const result = await query("DELETE FROM users WHERE id = ANY($1)", [ids]);
    return result.rowCount ?? 0;
  },
};

