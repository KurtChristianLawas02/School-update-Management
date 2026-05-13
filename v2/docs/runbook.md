## Runbook (v2)

### Backend

- **Env**: copy `v2/backend/.env.example` → `v2/backend/.env`
- **Migrations**:
  - `npm run migrate:up`
- **Seed**:
  - `npm run seed`
- **Run**:
  - `npm run dev`

### Tests

- Ensure DB is up + migrated.
- Run: `npm test`

