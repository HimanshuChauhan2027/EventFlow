# EventFlow Frontend — now wired to the backend

This is your original frontend with the mock-data pages replaced by real API calls to the
`eventflow-backend` API. The UI/styling is untouched — only data-fetching and form submission
logic was added.

## What changed

- `lib/api.ts` — small fetch wrapper, attaches the JWT from `localStorage` automatically.
- `lib/api-types.ts` — TypeScript types matching the backend's JSON responses.
- `lib/auth-context.tsx` + `components/providers.tsx` — React context storing the logged-in
  user and JWT, wrapped around the whole app in `app/layout.tsx`.
- `components/require-auth.tsx` — guards each dashboard route: redirects to `/login` if
  nobody's logged in, or to the correct dashboard if the logged-in user has a different role.
- `app/login/page.tsx`, `app/signup/page.tsx` — now call `/api/auth/login` and
  `/api/auth/register` instead of just navigating.
- `app/dashboard/student/page.tsx` — fetches real events, computes upcoming/registered/past
  from the API's `status`/`isRegistered` fields, and saves profile edits via `PUT /api/auth/me`.
- `app/dashboard/organizer/page.tsx` — fetches the organizer's own events
  (`GET /api/events?organizerId=...`), creates/edits/deletes events, and loads registrants per
  event. The "QR Attendance" tab is left as a labeled placeholder — there's no check-in
  endpoint in the backend yet.
- `app/dashboard/admin/page.tsx` — fetches stats, pending organizers, users, and events from
  `/api/admin/*`, and wires Approve/Reject/Delete actions. The "Reports" tab is a placeholder
  (no reporting endpoint exists).
- `components/create-event-form.tsx` — submits to `POST /api/events` (or `PUT` when editing),
  converts the uploaded banner image to a base64 data URL, and formats the date/time inputs
  into the strings + ISO timestamp the backend expects.
- `app/events/[id]/page.tsx` — fetches one event by id and wires the Register/Cancel button to
  `POST`/`DELETE /api/events/:id/register`.
- `components/landing/upcoming-events.tsx` — fetches public events for the homepage.
- `components/dashboard/dashboard-shell.tsx` — logout button now calls the real `logout()`;
  also gained optional `active`/`onActiveChange` props so a page can jump to a specific tab
  (used by "New event" and "Edit" buttons on the organizer dashboard).

`lib/mock-data.ts` is still present and still used for a few purely cosmetic bits (event
category chips, notification list, stat card labels) that don't have a backend feature yet.

## Running it

1. Start the backend first (see its own README): `npm run dev` on port 5000.
2. In this folder:
   ```bash
   cp .env.local.example .env.local
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000`. Sign up as a student, or log in with one of the seeded
   accounts from `npm run seed` in the backend (e.g. `alex.johnson@eventflow.edu` /
   `Student@123`, or the admin account to approve organizers).

## Known gaps / things to note

- Organizer signup: after registering, the account is logged out immediately (since it's
  pending approval) and shown a message pointing back to `/login`.
- "Save as draft" was removed from the create-event form since there's no draft concept in
  the backend — every submit publishes the event.
- The QR check-in and admin "Reports" tabs are left as inert placeholders — flagged in the UI
  so it's clear they're not wired up, rather than silently doing nothing.
