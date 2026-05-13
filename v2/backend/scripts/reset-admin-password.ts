/**
 * Ensures admin user(s) exist with known passwords (fixes 401 when DB row/hash is wrong).
 *
 * Usage (from v2/backend):
 *   npm run reset:admin
 *     → upserts BOTH default dev accounts (see below)
 *   npm run reset:admin -- admin@example.com MyNewPassword!
 *     → upserts only that email
 *
 * Login uses identifier + password (email or, for org accounts, unique username).
 */
import bcrypt from "bcryptjs";
import { pool } from "../src/db/pool.js";

const defaultAccounts: { email: string; password: string }[] = [
  { email: "admin@capstone.com", password: "Administrator888!" },
  /** Same credentials as `tests/helpers/db.ts` seedBasic (Jest). */
  { email: "admin@gmail.com", password: "admin123" },
];

async function upsertAdmin(email: string, plain: string): Promise<void> {
  const passwordHash = await bcrypt.hash(plain, 12);
  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, organization_id)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       name = EXCLUDED.name,
       role = EXCLUDED.role,
       organization_id = NULL,
       updated_at = CURRENT_TIMESTAMP
     RETURNING id, email`,
    [email.trim().toLowerCase(), passwordHash, "Admin", "admin", null],
  );
}

async function main() {
  const argEmail = process.argv[2]?.trim();
  const argPassword = process.argv[3];

  if (argEmail) {
    const plain = argPassword ?? "Administrator888!";
    await upsertAdmin(argEmail, plain);
    // eslint-disable-next-line no-console
    console.log("OK — admin ready:", argEmail.toLowerCase());
    // eslint-disable-next-line no-console
    console.log("Log in with email:", argEmail.toLowerCase(), "password:", plain);
  } else {
    for (const { email, password } of defaultAccounts) {
      await upsertAdmin(email, password);
    }
    // eslint-disable-next-line no-console
    console.log("OK — default dev admins ready:");
    for (const { email, password } of defaultAccounts) {
      // eslint-disable-next-line no-console
      console.log(`  ${email}  /  ${password}`);
    }
  }

  await pool.end();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
