# adrace-be

Backend API for Adrace: Node.js, TypeScript, Express 5, TypeORM and MariaDB.

## Setup

Needs Node.js 22+ and Docker Desktop.

1. `npm install`
2. Copy `.env.example` to `.env` and set `JWT_SECRET`
3. `npm run db:up` starts MariaDB on port 3307
4. `npm run migration:run`
5. `npm run dev` starts the API on http://localhost:4000

## Structure

```
src/
├── server.ts       # connects the database, starts and stops the server
├── app.ts          # Express app and global middleware
├── config/         # validated environment variables, logger
├── routes/         # URL -> middleware -> controller
├── controllers/    # read the request, call a service, send the response
├── services/       # business logic and database access
├── middlewares/    # auth, validation, rate limits, errors
├── validators/     # Zod request schemas
├── entities/       # TypeORM entities
├── database/       # data source and migrations
├── types/          # type declarations
└── utils/          # AppError, JWT helpers
tests/
```

To add a feature, create its validator, service, controller and route, then
mount the route in `src/routes/index.ts`.

## Endpoints

| Method | Path | Auth |
|---|---|---|
| GET | `/health` | No |
| POST | `/api/v1/auth/signup` | No |
| POST | `/api/v1/auth/login` | No |
| GET | `/api/v1/auth/me` | Bearer token |
| GET | `/api/v1/auth/devices` | Bearer token |
| POST | `/api/v1/auth/logout` | Bearer token |
| POST | `/api/v1/auth/logout-all` | Bearer token |

Signup body (all fields required):

```json
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "countryCode": "+91",
  "phoneNumber": "9876543210",
  "companyName": "Rao Sports",
  "password": "at least 8 characters"
}
```

Send an `X-Device-Id` header with signup and login: a UUID the client generates
once (`crypto.randomUUID()`) and keeps, for example in `localStorage`. `/devices`
uses it to tell devices apart, and falls back to the user agent without it.

Logout endpoints return 204 with no body. Otherwise, success: `{ "data": ... }`. Failure: `{ "error": { "code", "message", "details" } }`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Run with reload |
| `npm run build` / `npm start` | Compile and run for production |
| `npm run typecheck` / `npm run lint` / `npm test` | Checks |
| `npm run db:up` / `npm run db:down` | Start or stop the local database |
| `npm run migration:generate -- src/database/migrations/Name` | Create a migration from entity changes |
| `npm run migration:run` / `npm run migration:revert` | Apply or undo migrations |

In production, run migrations from a checkout that has dev dependencies installed.
