import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { query } from "../../src/db/pool.js";

/**
 * Align events table with the v2 app (image_url + approval statuses).
 * Safe for dev/test DBs that predate migration 001 or used the wrong status CHECK.
 */
export async function ensureEventsSchemaPatches() {
  await query("ALTER TABLE events ADD COLUMN IF NOT EXISTS image_url TEXT");
  await query("ALTER TABLE events DROP CONSTRAINT IF EXISTS events_status_check");
  await query(
    "ALTER TABLE events ADD CONSTRAINT events_status_check CHECK (status IN ('pending','approved','rejected'))",
  );
}

export async function ensureUserAuthColumns() {
  await query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS username TEXT,
    ADD COLUMN IF NOT EXISTS avatar_url TEXT;
  `);
}

export async function resetDb() {
  await query("DELETE FROM events");
  await query("DELETE FROM posts");
  await query("DELETE FROM users");
  await query("DELETE FROM organizations");
}

export async function seedBasic() {
  const orgId = randomUUID();
  const adminId = randomUUID();
  const orgUserId = randomUUID();

  await query(
    `INSERT INTO organizations (id, name, email, description, contact_person, status)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [orgId, "BSIT Department", "bsit@cec.edu.ph", "Dept", "Contact", "approved"]
  );

  const adminHash = await bcrypt.hash("admin123", 12);
  const orgHash = await bcrypt.hash("org123", 12);

  await query(
    `INSERT INTO users (id, email, password_hash, name, role, organization_id, username, avatar_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [adminId, "admin@gmail.com", adminHash, "Admin User", "admin", null, null, null]
  );
  await query(
    `INSERT INTO users (id, email, password_hash, name, role, organization_id, username, avatar_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [orgUserId, "org@gmail.com", orgHash, "Organization User", "organization", orgId, "orguser", null]
  );

  return { orgId, adminId, orgUserId };
}

