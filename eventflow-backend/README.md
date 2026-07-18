# EventFlow Backend

Node.js + Express + MongoDB REST API for the **EventFlow** campus event management frontend
(https://github.com/HimanshuChauhan2027/Eventflow-Frontend).

## Tech stack

Node.js · Express.js · MongoDB + Mongoose · JWT · bcryptjs · express-validator · dotenv · cors

## Project structure

```
backend/
  config/       MongoDB connection
  models/       Mongoose schemas (User, Event)
  controllers/  Route handler logic
  routes/       Express routers
  middleware/   auth, role checks, express-validator rules, error handling
  utils/        JWT helper, seed script
  server.js     App entry point
```

MVC only — no services/repository layers, no Docker/Redis/microservices. This keeps the
codebase easy to read and explain end-to-end in an interview.

## 1. Install dependencies

```bash
cd backend
npm install
```

## 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in:
- `MONGO_URI` — your MongoDB Atlas (or local) connection string
- `JWT_SECRET` — any long random string
- `CLIENT_ORIGIN` — URL of the frontend, e.g. `http://localhost:3000` (comma-separate multiple origins)
- `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used by the seed script

## 3. Seed sample data

```bash
npm run seed
```

Creates:
- **Admin**: from `.env` values (default `admin@eventflow.edu` / `Admin@123`)
- **Approved organizer**: `codingclub@eventflow.edu` / `Organizer@123`
- **Pending organizer** (to demo the approval flow): `musicsociety@eventflow.edu` / `Organizer@123`
- **Student**: `alex.johnson@eventflow.edu` / `Student@123`
- 3 sample events

Safe to re-run — it skips anything that already exists.

## 4. Run the server

```bash
npm run dev     # nodemon, auto-restart
# or
npm start
```

Runs on `http://localhost:5000`. Health check: `GET /api/health`.

## 5. Point the frontend at this API

The frontend currently uses local mock data (`lib/mock-data.ts`) and has no API calls wired up.
To connect it:
1. Set `NEXT_PUBLIC_API_URL=http://localhost:5000/api` in the frontend's `.env.local`.
2. Replace the mock-data imports in the login/signup forms and dashboard pages with `fetch`
   calls to the routes below, storing the returned JWT (e.g. in `localStorage`) and sending it
   as `Authorization: Bearer <token>` on subsequent requests.

See `API_DOCUMENTATION.md` for the full endpoint reference with request/response examples.

## Authentication flow

- Passwords are hashed with bcrypt before saving — never stored in plain text.
- `POST /api/auth/login` returns a JWT valid for `JWT_EXPIRES_IN` (default 7 days).
- Organizer accounts are created with `isApproved: false` and are blocked from logging in
  until an admin approves them via `PUT /api/admin/approve-organizer/:id`.
- `middleware/authMiddleware.js` verifies the JWT and loads `req.user`.
- `middleware/roleMiddleware.js` restricts a route to specific roles (`authorize('admin')`, etc).
- `middleware/validators.js` holds express-validator rule chains, kept separate from controllers.

## Assumptions made

Since I inferred the frontend's needs from its structure/README (student, organizer, and admin
dashboards; login/signup; event browsing and creation) rather than every literal form field,
a few reasonable assumptions were made — flag/adjust these if the real frontend forms differ:

- **Event date/time** are stored as separate display strings (`date`, `time`) plus a combined
  `startsAt` ISO timestamp for sorting/countdown — matching common "event card" UI patterns.
- **Event images** are stored as a plain string (`image`) — either a hosted URL or a base64
  data URL from a file input. No cloud storage/multer upload pipeline, to keep things simple.
- **Search/filter** on `GET /api/events` supports `search`, `category`, and `organizerId` query
  params — the common set for a "browse events" page with search + category chips + a
  "My Events" organizer view.
- **Registration capacity** (`seatsRemaining`) is derived from `maxParticipants -
  registeredStudents.length` on the fly rather than stored, so it can never drift.
- **Admin cannot be self-registered** — the only way to get an admin account is the seed script,
  matching the "Admin Dashboard" being an internal/trusted role rather than public signup.

If any of these don't match an actual frontend form/field name, the fix is a one-line rename
in the relevant Mongoose schema and controller — the architecture doesn't need to change.
