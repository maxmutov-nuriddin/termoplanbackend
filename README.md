# TermoPlan — Backend API

[![CI](https://github.com/maxmutov-nuriddin/termoplanbackend/actions/workflows/ci.yml/badge.svg)](https://github.com/maxmutov-nuriddin/termoplanbackend/actions/workflows/ci.yml)

Docs: [Architecture](ARCHITECTURE.md) · [Security](SECURITY.md)

REST API for **TermoPlan**, a smart seasonal microclimate design platform. It stores projects and rooms, runs heating / cooling / insolation calculations, builds cost estimates (smeta) and generates PDF reports.

## Features

- JWT authentication (register / login)
- Projects and rooms CRUD
- Calculation engines: **heating**, **cooling**, **insolation**, **route planner**
- Cost estimate (smeta) generation
- PDF report generation (PDFKit / Puppeteer)

## Tech Stack

Node.js · Express · TypeScript · MongoDB (Mongoose) · JWT · bcrypt · PDFKit · Puppeteer

## Getting Started

```bash
npm install
cp .env.example .env     # fill in your own values
npm run dev
```

| Variable | Description |
|----------|-------------|
| `PORT` | HTTP port |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `CLIENT_URL` | Allowed CORS origins, comma-separated (e.g. `https://app.example.com,http://localhost:3000`). `*` is not supported. Requests without an `Origin` header (mobile app, curl) are unaffected |
| `NODE_ENV` | `development` or `production` |

Scripts: `npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run test:calc`.

## Project Structure

```
src/
├── algorithms/   # heatingEngine, coolingEngine, insolationCalculator, routePlanner
├── controllers/  # request handlers
├── middleware/   # auth, error handling
├── models/       # User, Project, Room, Calculation, Smeta
├── routes/       # auth, projects, calculation, smeta, pdf
├── services/     # calculation, smeta, pdf
└── server.ts
```

Mobile client: [termoplanapp](https://github.com/maxmutov-nuriddin/termoplanapp).

## API Endpoints

Base URL: `http://localhost:5001`. All bodies are JSON. Protected routes expect `Authorization: Bearer <token>`.

> Routes marked **Yes** require a valid JWT; a missing or invalid token returns `401`. The server refuses to start without `JWT_SECRET`.

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/api/health`, `/api/live`, `/health`, `/live` | Service, uptime and DB status | No |
| GET | `/ping` | Plain `pong` liveness check | No |
| POST | `/api/auth/register` | Register a user, returns JWT | No |
| POST | `/api/auth/login` | Log in, returns JWT | No |
| GET | `/api/auth/profile` | Current user profile | Yes |
| PUT | `/api/auth/profile` | Update name / phone / company, or change password (`currentPassword` + `newPassword`) | Yes |
| GET | `/api/auth/users` | List all users with project counts (role `support` or `admin` only, else 403) | Yes |
| GET | `/api/projects/regions/climate` | Climate data for all regions and orientation factors | No |
| GET | `/api/projects` | List projects (own projects; `support`/`admin` see all) | Yes |
| POST | `/api/projects` | Create a project | Yes |
| GET | `/api/projects/:id` | Project with rooms, calculations and smeta | Yes |
| PUT | `/api/projects/:id` | Update a project | Yes |
| DELETE | `/api/projects/:id` | Delete a project and its rooms, calculations, smeta | Yes |
| POST | `/api/projects/:projectId/rooms` | Add a room to a project | Yes |
| GET | `/api/projects/rooms/:roomId` | Room with its calculation | Yes |
| PUT | `/api/projects/rooms/:roomId` | Update a room | Yes |
| DELETE | `/api/projects/rooms/:roomId` | Delete a room | Yes |
| POST | `/api/calculations/project/:projectId/generate` | Run heating, cooling and insolation calculations and build the smeta | Yes |
| GET | `/api/calculations/project/:projectId` | Saved calculations of a project | Yes |
| GET | `/api/smeta/project/:projectId` | Cost estimate (smeta) of a project | Yes |
| PUT | `/api/smeta/project/:projectId` | Replace smeta items; totals are recalculated server-side | Yes |
| GET | `/api/pdf/project/:projectId/export` | Download the engineering PDF report (`application/pdf`) | Yes |

### Examples

**Register** — `POST /api/auth/register`

```json
{ "name": "Ali Valiyev", "email": "ali@example.com", "password": "S3cret-pass", "company": "TermoPlan" }
```

```json
{
  "success": true,
  "message": "Muvaffaqiyatli ro‘yxatdan o‘tildi",
  "token": "<jwt>",
  "user": { "id": "665f1c2e9a1b2c3d4e5f6a7b", "name": "Ali Valiyev", "email": "ali@example.com", "role": "user", "company": "TermoPlan" }
}
```

**Create a project** — `POST /api/projects` (`Authorization: Bearer <token>`)

```json
{ "title": "Toshkent kottej", "regionId": "tashkent", "wallMaterial": "brick", "insulationQuality": "standard", "defaultCeilingHeight": 3.0 }
```

```json
{
  "success": true,
  "message": "Loyiha muvaffaqiyatli yaratildi",
  "project": { "_id": "665f1d0a9a1b2c3d4e5f6a80", "title": "Toshkent kottej", "regionId": "tashkent", "status": "draft", "rooms": [] }
}
```

**Update the smeta** — `PUT /api/smeta/project/:projectId`

```json
{ "items": [ { "id": "pipe_pex", "category": "heating", "name": "PEX-A 16x2.0mm", "unit": "m", "quantity": 100, "unitPriceUzs": 7500 } ] }
```

The server sets each item's `totalPriceUzs = quantity × unitPriceUzs`, then recomputes the category totals, `grandTotalUzs` and `grandTotalUsd`.

**Error format** (all endpoints): `{ "success": false, "message": "..." }` with status `400`, `401`, `403`, `404` or `500`.

## Testing

Unit tests use [Vitest](https://vitest.dev) and cover the calculation engines (`src/algorithms`), the smeta builder and the CORS origin parser. No database is needed.

```bash
npm test            # run all tests
npm run test:calc   # only the heating / cooling / insolation / smeta tests
npm run build       # type-check and compile to dist/
```

## Security

- **Authentication:** JWT (`jsonwebtoken`), signed with `JWT_SECRET`, 30-day expiry, sent as a `Bearer` token.
- **Passwords:** hashed with `bcryptjs` (10 salt rounds); plain-text passwords are never stored and the `password` field is excluded from profile and user-list responses.
- **Configuration:** all secrets and environment-specific values come from environment variables. `.env` is git-ignored; copy `.env.example` and fill in your own values. Never commit real credentials.
- **CORS:** only origins listed in `CLIENT_URL` are allowed; there is no wildcard.
- **Authorization:** project reads/updates/deletes are restricted to the owner (or `support` / `admin`).

## Author

**Nuriddin Maxmutov** — Lead Full-Stack Developer, Tashkent, Uzbekistan
[Portfolio](https://mvnuriddin.uz) · [LinkedIn](https://www.linkedin.com/in/nuriddin-maxmutov-757237379/) · [GitHub](https://github.com/maxmutov-nuriddin)
