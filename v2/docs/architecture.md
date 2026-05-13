## Capstone v2 architecture

### Backend layering

- **Routes**: URL → controller mapping only (`v2/backend/src/routes/*`)
- **Controllers**: HTTP concerns (status codes, request parsing) (`v2/backend/src/controllers/*`)
- **Services**: business rules + authorization/ownership (`v2/backend/src/services/*`)
- **Repositories**: parameterized SQL only (`v2/backend/src/repositories/*`)

### Cross-cutting concerns

- **Auth**: JWT bearer middleware attaches `req.user` (`v2/backend/src/middleware/auth.ts`)
- **Validation**: Zod-based body/query/param validation (`v2/backend/src/middleware/validation.ts`)
- **Errors**: standardized error responses (`v2/backend/src/middleware/errors.ts`)

### API response contract

- **Success**: `{ "success": true, "data": ... }`
- **Error**: `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`

