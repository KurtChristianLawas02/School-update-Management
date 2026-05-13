import type { MigrationBuilder } from "node-pg-migrate";

/**
 * Legacy DBs may have the wrong CHECK on events.status (e.g. post-like values).
 * App + Zod expect: pending | approved | rejected.
 */
export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`ALTER TABLE events DROP CONSTRAINT IF EXISTS events_status_check`);
  pgm.sql(
    `ALTER TABLE events ADD CONSTRAINT events_status_check CHECK (status IN ('pending','approved','rejected'))`,
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropConstraint("events", "events_status_check", { ifExists: true });
}
