import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createExtension("uuid-ossp", { ifNotExists: true });

  pgm.createTable(
    "organizations",
    {
      id: { type: "uuid", primaryKey: true, default: pgm.func("uuid_generate_v4()") },
      name: { type: "varchar(255)", notNull: true },
      email: { type: "varchar(255)", notNull: true, unique: true },
      description: { type: "text" },
      contact_person: { type: "varchar(255)" },
      phone: { type: "varchar(50)" },
      address: { type: "text" },
      website: { type: "varchar(255)" },
      industry: { type: "varchar(100)" },
      employee_count: { type: "integer", default: 0 },
      status: {
        type: "varchar(50)",
        notNull: true,
        default: "pending",
        check: "status IN ('pending','approved','rejected')",
      },
      created_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
      updated_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
    },
    { ifNotExists: true }
  );

  pgm.createTable(
    "users",
    {
      id: { type: "uuid", primaryKey: true, default: pgm.func("uuid_generate_v4()") },
      email: { type: "varchar(255)", notNull: true, unique: true },
      password_hash: { type: "varchar(255)", notNull: true },
      name: { type: "varchar(255)", notNull: true },
      role: {
        type: "varchar(50)",
        notNull: true,
        check: "role IN ('admin','organization')",
      },
      organization_id: {
        type: "uuid",
        references: "organizations",
        onDelete: "SET NULL",
      },
      created_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
      updated_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
    },
    { ifNotExists: true }
  );

  pgm.createTable(
    "posts",
    {
      id: { type: "uuid", primaryKey: true, default: pgm.func("uuid_generate_v4()") },
      title: { type: "varchar(500)", notNull: true },
      content: { type: "text", notNull: true },
      author_id: { type: "uuid", notNull: true, references: "users", onDelete: "CASCADE" },
      organization_id: { type: "uuid", references: "organizations", onDelete: "CASCADE" },
      status: {
        type: "varchar(50)",
        notNull: true,
        default: "draft",
        check: "status IN ('draft','published','scheduled')",
      },
      category: { type: "varchar(100)" },
      categories: { type: "jsonb", default: "[]", notNull: true },
      scheduled_for: { type: "timestamptz" },
      featured: { type: "boolean", default: false },
      views: { type: "integer", default: 0 },
      likes: { type: "integer", default: 0 },
      comments: { type: "integer", default: 0 },
      media: { type: "jsonb", default: "[]", notNull: true },
      description: { type: "text" },
      image: { type: "varchar(500)" },
      location: { type: "varchar(255)" },
      time: { type: "varchar(50)" },
      created_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
      updated_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
    },
    { ifNotExists: true }
  );

  pgm.createTable(
    "events",
    {
      id: { type: "uuid", primaryKey: true, default: pgm.func("uuid_generate_v4()") },
      title: { type: "varchar(500)", notNull: true },
      description: { type: "text" },
      date: { type: "date", notNull: true },
      time: { type: "time" },
      location: { type: "varchar(255)" },
      location_type: {
        type: "varchar(50)",
        check: "location_type IN ('upperGym','lowerGym','auditorium','gaisanoBldg')",
      },
      category: {
        type: "varchar(50)",
        notNull: true,
        check: "category IN ('event','deadline','activity')",
      },
      created_by: { type: "uuid", notNull: true, references: "users", onDelete: "CASCADE" },
      organization_id: { type: "uuid", references: "organizations", onDelete: "CASCADE" },
      is_public: { type: "boolean", default: true },
      status: {
        type: "varchar(50)",
        notNull: true,
        default: "pending",
        check: "status IN ('pending','approved','rejected')",
      },
      color: { type: "varchar(7)", default: "#3B82F6" },
      attendees: { type: "integer", default: 0 },
      image_url: { type: "text" },
      created_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
      updated_at: { type: "timestamptz", default: pgm.func("CURRENT_TIMESTAMP") },
    },
    { ifNotExists: true }
  );

  pgm.createIndex("users", "email", { name: "idx_users_email", ifNotExists: true });
  pgm.createIndex("users", "role", { name: "idx_users_role", ifNotExists: true });
  pgm.createIndex("organizations", "email", { name: "idx_orgs_email", ifNotExists: true });
  pgm.createIndex("organizations", "status", { name: "idx_orgs_status", ifNotExists: true });

  pgm.createIndex("posts", "author_id", { name: "idx_posts_author_id", ifNotExists: true });
  pgm.createIndex("posts", "organization_id", {
    name: "idx_posts_organization_id",
    ifNotExists: true,
  });
  pgm.createIndex("posts", "status", { name: "idx_posts_status", ifNotExists: true });
  pgm.createIndex("posts", "featured", { name: "idx_posts_featured", ifNotExists: true });
  pgm.createIndex("posts", "created_at", { name: "idx_posts_created_at", ifNotExists: true });

  pgm.createIndex("events", "date", { name: "idx_events_date", ifNotExists: true });
  pgm.createIndex("events", "organization_id", {
    name: "idx_events_organization_id",
    ifNotExists: true,
  });
  pgm.createIndex("events", "created_by", { name: "idx_events_created_by", ifNotExists: true });
  pgm.createIndex("events", "status", { name: "idx_events_status", ifNotExists: true });
  pgm.createIndex("events", "category", { name: "idx_events_category", ifNotExists: true });
  pgm.createIndex("events", "location_type", {
    name: "idx_events_location_type",
    ifNotExists: true,
  });

  pgm.sql(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  pgm.sql(`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
        CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_organizations_updated_at') THEN
        CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_posts_updated_at') THEN
        CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_events_updated_at') THEN
        CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      END IF;
    END $$;
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("events", { ifExists: true, cascade: true });
  pgm.dropTable("posts", { ifExists: true, cascade: true });
  pgm.dropTable("users", { ifExists: true, cascade: true });
  pgm.dropTable("organizations", { ifExists: true, cascade: true });
}

