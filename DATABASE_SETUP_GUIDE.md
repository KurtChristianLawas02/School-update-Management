<!--
  DATABASE_SETUP_GUIDE.md — SQL reference for PostgreSQL.

  "relation already exists": Your DB already has tables (e.g. from `initializeDatabase()` in
  `v2/backend/src/db/pool.ts` or a previous run). The script below uses IF NOT EXISTS so you
  can re-run it safely; it will NOT recreate existing tables or change their columns.

  To wipe and rebuild (destroys all data in public schema): run only if you understand the risk:
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
    GRANT ALL ON SCHEMA public TO postgres;
    GRANT ALL ON SCHEMA public TO public;
  Then run this script from the top.

  Error 25P02 ("current transaction is aborted..."): An earlier statement in the same
  transaction failed. Run:  ROLLBACK;
  Then read the *first* error in the Messages tab, fix it, and re-run (or open a new query tab).

  This script does NOT use a wrapping BEGIN/COMMIT so one failed statement does not block
  the rest of the batch in most clients.
-->

```sql
-- =============================================================================
-- Capstone DB — PostgreSQL (aligned with v2/backend + React frontend)
-- Requires: PostgreSQL 13+ (gen_random_uuid)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ENUM types (optional but production-friendly; drop if you prefer TEXT+CHECK)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'organization');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE org_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE post_status AS ENUM ('draft', 'published', 'scheduled');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE event_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE event_category AS ENUM ('event', 'deadline', 'activity');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- organizations (signup proof = document_url; no separate proofs table)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS organizations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name              TEXT        NOT NULL,
  email             TEXT        NOT NULL,
  description       TEXT,
  contact_person    TEXT,
  phone             TEXT,
  address           TEXT,
  website           TEXT,
  industry          TEXT,
  employee_count    INTEGER     NOT NULL DEFAULT 0,
  status            org_status  NOT NULL DEFAULT 'pending',
  document_url      TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT organizations_email_lower_chk CHECK (email = lower(trim(email))),
  CONSTRAINT organizations_email_unique UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_organizations_status ON organizations (status);
CREATE INDEX IF NOT EXISTS idx_organizations_created_at ON organizations (created_at DESC);

-- ---------------------------------------------------------------------------
-- users (single table for admin + organization users; JWT not stored here)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email             TEXT        NOT NULL,
  password_hash     TEXT        NOT NULL,
  name              TEXT        NOT NULL,
  role              user_role   NOT NULL DEFAULT 'organization',
  organization_id   UUID REFERENCES organizations (id) ON DELETE SET NULL,
  is_active         BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_email_unique UNIQUE (email),
  CONSTRAINT users_email_lower_chk CHECK (email = lower(trim(email))),
  CONSTRAINT users_org_role_chk CHECK (
    (role = 'organization' AND organization_id IS NOT NULL)
    OR (role = 'admin')
  )
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_organization_id ON users (organization_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- NOTE: Your current app allows org user to exist while org is pending;
-- login is blocked in application logic via organizations.status.
-- The CHECK above requires organization_id for role=organization (matches signup flow).

-- ---------------------------------------------------------------------------
-- posts (featured image URL in image; extra assets in media JSON)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT           NOT NULL,
  content           TEXT           NOT NULL,
  description       TEXT,
  category          TEXT,
  categories        JSONB          NOT NULL DEFAULT '[]'::jsonb,
  scheduled_for     TIMESTAMPTZ,
  status            post_status    NOT NULL DEFAULT 'draft',
  featured          BOOLEAN        NOT NULL DEFAULT FALSE,
  image             TEXT,
  media             JSONB          NOT NULL DEFAULT '[]'::jsonb,
  location          TEXT,
  time              TIME,
  views             INTEGER        NOT NULL DEFAULT 0,
  likes             INTEGER        NOT NULL DEFAULT 0,
  comments          INTEGER        NOT NULL DEFAULT 0,
  author_id         UUID           NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  organization_id   UUID           REFERENCES organizations (id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT posts_title_nonempty_chk CHECK (length(trim(title)) > 0),
  CONSTRAINT posts_content_nonempty_chk CHECK (length(trim(content)) > 0),
  CONSTRAINT posts_scheduled_consistency_chk CHECK (
    status <> 'scheduled' OR scheduled_for IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_posts_org_status_created ON posts (organization_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_status_created ON posts (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_author ON posts (author_id);
CREATE INDEX IF NOT EXISTS idx_posts_featured_published ON posts (featured, status) WHERE featured = TRUE AND status = 'published';
CREATE INDEX IF NOT EXISTS idx_posts_categories_gin ON posts USING GIN (categories);

-- ---------------------------------------------------------------------------
-- events (org-submitted events pending admin approval)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title             TEXT           NOT NULL,
  description       TEXT,
  date              DATE           NOT NULL,
  time              TIME,
  location          TEXT,
  location_type     TEXT,
  category          event_category NOT NULL DEFAULT 'event',
  is_public         BOOLEAN        NOT NULL DEFAULT TRUE,
  status            event_status   NOT NULL DEFAULT 'pending',
  color             TEXT           DEFAULT '#3B82F6',
  attendees         INTEGER        NOT NULL DEFAULT 0,
  image_url         TEXT,
  created_by        UUID           NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  organization_id   UUID           REFERENCES organizations (id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMPTZ    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT events_title_nonempty_chk CHECK (length(trim(title)) > 0),
  CONSTRAINT events_attendees_nonnegative_chk CHECK (attendees >= 0)
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events (date ASC, time ASC);
CREATE INDEX IF NOT EXISTS idx_events_status ON events (status);
CREATE INDEX IF NOT EXISTS idx_events_org ON events (organization_id);
CREATE INDEX IF NOT EXISTS idx_events_created_by ON events (created_by);
CREATE INDEX IF NOT EXISTS idx_events_public_approved ON events (is_public, status, date)
  WHERE is_public = TRUE AND status = 'approved';

-- ---------------------------------------------------------------------------
-- updated_at touch triggers (optional, recommended)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_organizations_updated ON organizations;
CREATE TRIGGER tr_organizations_updated
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

DROP TRIGGER IF EXISTS tr_users_updated ON users;
CREATE TRIGGER tr_users_updated
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

DROP TRIGGER IF EXISTS tr_posts_updated ON posts;
CREATE TRIGGER tr_posts_updated
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();

DROP TRIGGER IF EXISTS tr_events_updated ON events;
CREATE TRIGGER tr_events_updated
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE PROCEDURE set_updated_at();
```

If you copy SQL into pgAdmin or `psql`, paste **only** the block inside the fenced ```sql section (omit the markdown wrapper).