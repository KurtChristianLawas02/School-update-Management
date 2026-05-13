-- One-time admin users for capstone backend (bcryptjs rounds=12).
-- After SQL: log in with email + password below, OR run:  npm run reset:admin
--   admin@capstone.com  /  Administrator888!
--   admin@gmail.com     /  admin123   (same as Jest seed in tests/helpers/db.ts)
-- Display name (users.name): Admin
--
-- Prefer: from folder v2/backend run  npm run reset:admin  (sets hash in Node; avoids SQL typos)
--
-- Compatible with v2/backend/src/db/pool.ts users table (no is_active column).
-- Optional: ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

INSERT INTO users (email, password_hash, name, role, organization_id)
VALUES (
  'admin@capstone.com',
  '$2b$12$hZIZxK8RG/lNzabbqbYylOiBxIgRRY2af.yoNe4D5U8A8tQ0ZU1Dy',
  'Admin',
  'admin',
  NULL
)
ON CONFLICT (email) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  organization_id = NULL,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO users (email, password_hash, name, role, organization_id)
VALUES (
  'admin@capstone.local',
  '$2b$12$hZIZxK8RG/lNzabbqbYylOiBxIgRRY2af.yoNe4D5U8A8tQ0ZU1Dy',
  'Admin',
  'admin',
  NULL
)
ON CONFLICT (email) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  organization_id = NULL,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO users (email, password_hash, name, role, organization_id)
VALUES (
  'admin@gmail.com',
  '$2b$12$Bxhsq22sFwFQ9.0sYgGdh.ISxWxlh/5nDiDo3rhPOOX7D0mJWZuee',
  'Admin User',
  'admin',
  NULL
)
ON CONFLICT (email) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  organization_id = NULL,
  updated_at = CURRENT_TIMESTAMP;

-- If `updated_at` does not exist on your users table, use this instead (no ON CONFLICT update):
-- INSERT INTO users (email, password_hash, name, role, organization_id)
-- VALUES ('admin@capstone.local', '$2b$12$hZIZxK8RG/lNzabbqbYylOiBxIgRRY2af.yoNe4D5U8A8tQ0ZU1Dy', 'Admin', 'admin', NULL)
-- ON CONFLICT (email) DO UPDATE SET
--   password_hash = EXCLUDED.password_hash, name = EXCLUDED.name, role = EXCLUDED.role, organization_id = NULL;

-- ENUM role variant (if role column is user_role enum):
-- INSERT INTO users (email, password_hash, name, role, organization_id)
-- VALUES (
--   'admin@capstone.local',
--   '$2b$12$hZIZxK8RG/lNzabbqbYylOiBxIgRRY2af.yoNe4D5U8A8tQ0ZU1Dy',
--   'Admin',
--   'admin'::user_role,
--   NULL
-- )
-- ON CONFLICT (email) DO UPDATE SET
--   password_hash = EXCLUDED.password_hash,
--   name = EXCLUDED.name,
--   role = EXCLUDED.role::user_role,
--   organization_id = NULL,
--   updated_at = CURRENT_TIMESTAMP;
