## Migration notes (v1 → v2)

### High-level

- **Endpoints**: same base paths are preserved: `/api/auth`, `/api/users`, `/api/posts`, `/api/events`, `/api/organizations`, plus `/health` and static `/uploads`.
- **Responses**: v2 standardizes responses:
  - Success: `{ success: true, data: ... }`
  - Error: `{ success: false, error: { code, message, details? } }`
- **Events route shadowing bug**: fixed by registering `/date/*`, `/range/*`, etc. **before** `/:id` in `v2/backend/src/routes/eventRoutes.ts`.

### Events

- Kept: `public`, `upcoming`, `calendar`, `stats`, CRUD, `publish`, `attend`, `bulk-delete`, filtered routes.
- Improved correctness:
  - **Pagination totals** now return a real `total` (count query).
  - **Attend** increments attendees atomically in the DB.
  - **Calendar** requires `startDate` + `endDate` and validates range.

### Auth

- Roles preserved: `admin`, `organization`.
- Organization registrations remain **pending until approved** (login is blocked until approved).

