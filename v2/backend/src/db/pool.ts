import pg from "pg";
import { env } from "../utils/env.js";

const { Pool } = pg;

export const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 2_000,
});

pool.on("error", (err: any) => {
  // eslint-disable-next-line no-console
  console.error("Unexpected DB pool error", err);
});

export async function query<T extends pg.QueryResultRow = any>(
  text: string,
  params: readonly unknown[] = []
): Promise<pg.QueryResult<T>> {
  return await pool.query<T>(text, params as any[]);
}

export async function initializeDatabase() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Organizations Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS organizations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        description TEXT,
        contact_person TEXT,
        phone TEXT,
        address TEXT,
        website TEXT,
        industry TEXT,
        employee_count TEXT,
        status TEXT DEFAULT 'pending',
        document_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure all columns exist in organizations
    await client.query(`
      ALTER TABLE organizations 
      ADD COLUMN IF NOT EXISTS contact_person TEXT,
      ADD COLUMN IF NOT EXISTS phone TEXT,
      ADD COLUMN IF NOT EXISTS address TEXT,
      ADD COLUMN IF NOT EXISTS website TEXT,
      ADD COLUMN IF NOT EXISTS industry TEXT,
      ADD COLUMN IF NOT EXISTS employee_count TEXT,
      ADD COLUMN IF NOT EXISTS document_url TEXT,
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
    `);

    // Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT DEFAULT 'organization',
        organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure password_hash column exists (in case it was named password before)
    const userCols = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'");
    const hasPasswordHash = userCols.rows.some(r => r.column_name === 'password_hash');
    const hasPassword = userCols.rows.some(r => r.column_name === 'password');
    if (!hasPasswordHash && hasPassword) {
      await client.query("ALTER TABLE users RENAME COLUMN password TO password_hash");
    }

    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS username TEXT,
      ADD COLUMN IF NOT EXISTS avatar_url TEXT;
    `);
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_uidx
      ON users (LOWER(TRIM(username)))
      WHERE username IS NOT NULL AND TRIM(username) <> '';
    `);

    // Posts Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        description TEXT,
        image TEXT,
        author_id UUID REFERENCES users(id) ON DELETE CASCADE,
        organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
        status TEXT DEFAULT 'draft',
        featured BOOLEAN DEFAULT false,
        views INTEGER DEFAULT 0,
        likes INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure all columns exist in posts
    await client.query(`
      ALTER TABLE posts 
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS image TEXT,
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft',
      ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE;
    `);

    // Events Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        description TEXT,
        date DATE NOT NULL,
        time TIME,
        location TEXT,
        location_type TEXT,
        category TEXT,
        is_public BOOLEAN DEFAULT true,
        status TEXT DEFAULT 'pending',
        color TEXT,
        attendees INTEGER DEFAULT 0,
        created_by UUID REFERENCES users(id) ON DELETE CASCADE,
        organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure all columns exist in events
    await client.query(`
      ALTER TABLE events 
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS location_type TEXT,
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending',
      ADD COLUMN IF NOT EXISTS color TEXT,
      ADD COLUMN IF NOT EXISTS attendees INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
      ADD COLUMN IF NOT EXISTS image_url TEXT;
    `);

    await client.query("COMMIT");
    // eslint-disable-next-line no-console
    console.log("Database initialized successfully");
  } catch (err) {
    await client.query("ROLLBACK");
    // eslint-disable-next-line no-console
    console.error("Database initialization failed", err);
    throw err;
  } finally {
    client.release();
  }
}

