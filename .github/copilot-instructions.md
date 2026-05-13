## Quick orientation for AI assistants

This repo is a full-stack React + Node/Express project (Vite frontend, Express backend, PostgreSQL). Below are the minimal, high-value facts an AI agent needs to be immediately productive.

1. Big picture
   - Frontend: `src/` (React 19, Vite). Entry: `src/main.jsx` / `src/App.jsx`. Routing + role-based access via `ProtectedRoute` and `src/store/authStore.js` (Zustand).
   - Backend: `backend/` (Node/Express). Entry: `backend/server.js`. Controllers live in `backend/controllers/*`, models in `backend/models/*`, routes in `backend/routes/*`.
   - Database: PostgreSQL. DB helpers: `backend/config/database.js` (exports `query`, `getClient`, `transaction`).

2. Dev workflows (how to run & test)
   - Start both servers (recommended): run `run-both.bat` or `start-all.bat` from repo root (Windows). This starts backend on port 5000 and frontend on 5173.
   - Backend one-off commands (in `backend/`): `npm run dev` (nodemon), `npm start` (production), `npm run migrate`, `npm run seed`, `npm test`.
   - Frontend (repo root): `npm run dev` (vite), `npm run build`, `npm run preview`, `npm run lint`.
   - DB setup: `backend/scripts/setup-db.bat` and `backend/scripts/migrate.js` / `seed.js`.

3. Important environment variables
   - Backend: `backend/.env` (DB_HOST/DB_USER/DB_PASSWORD/DB_NAME, PORT, JWT_SECRET, CORS_ORIGIN). Server defaults to CORS_ORIGIN `http://localhost:5173`.
   - Frontend: `VITE_API_URL` expected by `src/utils/api.js` (defaults to `http://localhost:5000/api`).

4. Integration & conventions the agent should follow
   - API URL base: referenced in `src/utils/api.js` (use `API_BASE_URL + endpoint`). Token is read from localStorage key `auth-storage` and expected at `state.token`.
   - Uploads: server static route `/uploads` (served from `backend/uploads`). Client uses FormData and `apiRequest` will drop Content-Type header for FormData.
   - Role-based pages use `user.role === 'admin' | 'organization'` (see `ProtectedRoute` + `src/App.jsx`). When making edits to auth flows, update `authStore` and `src/utils/api.js` consistently.
   - Database queries use `backend/config/database.js` helpers. Prefer `transaction` for multi-step DB changes.

5. Code patterns & file references (examples)
   - Add new REST endpoints: create route in `backend/routes/<resource>.js` → implement controller in `backend/controllers/<resource>Controller.js` → call model/query helpers in `backend/models/*`.
   - Client API helpers: `src/utils/api.js` provides `authAPI`, `postsAPI`, `eventsAPI`, etc. Use these when updating frontend code (e.g., `eventsAPI.getPublic()`).
   - Calendar/events: calendar endpoints are under `/api/events` and client helpers `eventsAPI.getCalendar`, `getUpcoming`, `getByDateRange`.

6. Tests & quality gates
   - Backend tests: `backend/tests/api.test.js` (run with `npm test` inside `backend/`).
   - Linting: Frontend uses ESLint; run `npm run lint` at repo root.

7. Quick troubleshooting notes
   - CORS issues: confirm `backend/.env` `CORS_ORIGIN` matches `http://localhost:5173` (or update `VITE_API_URL`).
   - Port conflicts: backend default 5000, frontend 5173; `run-both.bat` expects those ports.
   - DB connection: check `backend/.env` and that Postgres has `capstone_db` created (see `HOW_TO_RUN.md`).

If any of these points are unclear or you'd like examples expanded (e.g., one-sentence patch templates to add a route + controller + test), tell me which area to expand and I'll update this file.
