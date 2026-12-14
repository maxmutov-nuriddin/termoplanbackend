# Architecture

TermoPlan Backend is a layered REST API: Express + TypeScript on top of MongoDB. The goal of the layering is that engineering formulas can be tested without a database or HTTP server.

## Request flow

```
Client (mobile app / web)
   │  HTTPS, JSON, Authorization: Bearer <JWT>
   ▼
app.ts            CORS allowlist, JSON parsing (15 MB), request logging, health routes
   ▼
routes/           URL → controller mapping; authMiddleware on protected routes
   ▼
controllers/      HTTP concerns only: validate input, check ownership/role, shape responses
   ▼
services/         Use-case logic: orchestrate models + algorithms (calculation, smeta, pdf)
   ▼
algorithms/       Pure functions: heating, cooling, insolation, route planning (no I/O)
   ▼
models/           Mongoose schemas: User, Project, Room, Calculation, Smeta
```

`middleware/errorHandler.ts` is the single place that turns thrown errors into the `{ success: false, message }` response format.

## Key decisions

| Decision | Why |
|---|---|
| Engineering formulas live in `algorithms/` as pure functions | They are the core of the product and must be unit-testable without MongoDB (`src/__tests__/calculations.test.ts`). |
| Controllers contain no calculation logic | Keeps HTTP handling replaceable and keeps formulas reusable from the PDF service. |
| Stateless JWT auth (30-day expiry) | The mobile client keeps the token; the server needs no session store. Trade-off: no server-side revocation. |
| Shared ownership check (`middleware/ownership.ts`) used by project, room, calculation, smeta and PDF handlers | A user can only read or change their own projects and everything under them; `support` and `admin` can access all. Room updates cannot change `projectId`. |
| Self-registration cannot grant `support` or `admin` | Privileged roles are assigned out of band (`src/config/roles.ts`, covered by tests). |
| Server recomputes smeta totals | The client sends quantities and unit prices only; `totalPriceUzs`, category totals and grand totals are always calculated on the server, so clients cannot send forged totals. |
| `CLIENT_URL` allowlist instead of `*` | Browser origins must be listed explicitly. Requests without `Origin` (mobile app, curl) are unaffected. |
| Server refuses to start without `JWT_SECRET` (min. 16 chars) | Fail fast instead of running with an unsafe default. |
| Several health endpoints (`/api/health`, `/health`, `/ping`) | Compatible with common uptime monitors and PaaS health checks; reports DB connection state, uptime and memory. |

## Data model

- `User` has many `Project`s.
- `Project` has many `Room`s, one `Calculation` set and one `Smeta` (cost estimate).
- Deleting a project removes its rooms, calculations and smeta.

## Testing

- `calculations.test.ts`: heating/cooling/insolation formulas.
- `cors.test.ts`: origin parsing.
- `auth.test.ts`: JWT middleware (missing, malformed, wrongly signed, valid token) and secret validation.
- `roles.test.ts`: privilege-escalation guard on registration.
- `ownership.test.ts`: who may access a project (owner, support/admin, legacy ownerless projects).

CI (`.github/workflows/ci.yml`) runs typecheck, tests and build on every push and pull request.

## Known limitations / next steps

- No rate limiting or `helmet` yet (planned for the auth routes first).
- No refresh tokens or token revocation.
- Database-backed integration tests (e.g. with an in-memory MongoDB) are not written yet.
- The server logs a warning and continues if MongoDB is unreachable; this is convenient in development but should become a hard failure in production.
