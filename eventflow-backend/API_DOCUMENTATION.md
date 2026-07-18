# EventFlow API Documentation

Base URL (local): `http://localhost:5000/api`

All request/response bodies are JSON. Protected routes require:

```
Authorization: Bearer <jwt_token>
```

---

## Auth

### Register
`POST /api/auth/register` — Public

Request body:
```json
{
  "name": "Alex Johnson",
  "email": "alex@college.edu",
  "password": "secret123",
  "role": "student",        // "student" | "organizer" (defaults to student)
  "department": "Computer Science"  // optional
}
```

Response `201`:
```json
{
  "message": "Account created successfully",
  "token": "<jwt>",
  "user": {
    "id": "665f...",
    "name": "Alex Johnson",
    "email": "alex@college.edu",
    "role": "student",
    "department": "Computer Science",
    "isApproved": true
  }
}
```
If `role` is `organizer`, `isApproved` is `false` and the message tells the user their account is pending admin approval. They cannot log in until approved.

Validation errors `400`:
```json
{ "message": "Validation failed", "errors": [{ "field": "email", "message": "A valid email is required" }] }
```

---

### Login
`POST /api/auth/login` — Public

Request body:
```json
{ "email": "alex@college.edu", "password": "secret123" }
```

Response `200`: same shape as register (`token` + `user`).

Errors:
- `401` — wrong email/password
- `403` — organizer account not yet approved (or rejected)

---

### Get current user
`GET /api/auth/me` — Private (any logged-in role)

Response `200`:
```json
{ "user": { "id": "...", "name": "...", "email": "...", "role": "student", "department": "...", "isApproved": true } }
```

### Update current user
`PUT /api/auth/me` — Private

Request body (all optional):
```json
{ "name": "New Name", "department": "New Dept" }
```
Response `200`: `{ "message": "Profile updated", "user": { ... } }`

---

## Events

### List / search / filter events
`GET /api/events` — Public

Query params (all optional):
- `search` — matches title or description (case-insensitive)
- `category` — exact category match (e.g. `Hackathon`)
- `organizerId` — only events created by this organizer (used for "My Events")

If a valid JWT is sent, each event includes `isRegistered` for that user.

Response `200`:
```json
[
  {
    "id": "665f...",
    "title": "HackNova 2026",
    "description": "...",
    "category": "Hackathon",
    "venue": "Innovation Hall, Block C",
    "date": "Aug 22, 2026",
    "time": "9:00 AM",
    "startsAt": "2026-08-22T09:00:00.000Z",
    "organizer": "Coding Club",
    "organizerId": "665e...",
    "banner": "/placeholder.svg",
    "seatsTotal": 400,
    "seatsRemaining": 338,
    "status": "upcoming",
    "registeredCount": 62,
    "isRegistered": false,
    "createdAt": "2026-07-01T10:00:00.000Z"
  }
]
```

### Get single event
`GET /api/events/:id` — Public. Returns one event object as above, or `404`.

### Create event
`POST /api/events` — Private (organizer or admin, organizer must be approved)

Request body:
```json
{
  "title": "HackNova 2026",
  "description": "A 36-hour hackathon...",
  "venue": "Innovation Hall, Block C",
  "date": "Aug 22, 2026",
  "time": "9:00 AM",
  "startsAt": "2026-08-22T09:00:00",
  "category": "Hackathon",
  "image": "https://... or base64 data URL",
  "maxParticipants": 400
}
```
Response `201`: the created event object.

### Update event
`PUT /api/events/:id` — Private (only the organizer who owns it, or admin). Body: any subset of the fields above. Response `200`: updated event.

### Delete event
`DELETE /api/events/:id` — Private (owner organizer or admin). Response `200`: `{ "message": "Event deleted successfully" }`

### View registrations for an event
`GET /api/events/:id/registrations` — Private (owner organizer or admin)

Response `200`:
```json
[{ "_id": "...", "name": "Alex Johnson", "email": "alex@college.edu", "department": "Computer Science" }]
```

### Register for an event
`POST /api/events/:id/register` — Private (student only)

Response `200`: `{ "message": "Registered successfully", "event": { ...updated event... } }`
Errors `400`: already registered / event full.

### Cancel registration
`DELETE /api/events/:id/register` — Private (student only)

Response `200`: `{ "message": "Registration cancelled", "event": { ... } }`

---

## Admin

All routes below require a logged-in **admin** account.

### List all users
`GET /api/admin/users`
```json
[{ "id": "...", "name": "...", "email": "...", "role": "student", "department": "...", "isApproved": true, "isRejected": false, "createdAt": "..." }]
```

### Delete a user
`DELETE /api/admin/users/:id` — cannot delete an admin account. Response: `{ "message": "User deleted successfully" }`

### List organizers pending approval
`GET /api/admin/organizers/pending`
```json
[{ "id": "...", "name": "Music Society", "email": "...", "department": "...", "requestedOn": "2026-07-10T..." }]
```

### Approve / reject an organizer
`PUT /api/admin/approve-organizer/:id`

Request body:
```json
{ "approve": true }
```
`approve: false` rejects the organizer instead (they stay unable to log in). Omitting `approve` defaults to `true`.

Response `200`: `{ "message": "Organizer approved", "user": { "id": "...", "name": "...", "email": "...", "isApproved": true } }`

### List all events
`GET /api/admin/events`
```json
[{ "id": "...", "title": "...", "category": "...", "venue": "...", "date": "...", "organizer": "Coding Club", "registeredCount": 62, "maxParticipants": 400 }]
```

### Delete any event
`DELETE /api/admin/events/:id`

### Dashboard statistics
`GET /api/admin/stats`
```json
{ "totalUsers": 128, "totalStudents": 110, "totalOrganizers": 15, "totalEvents": 24, "pendingApprovals": 3 }
```

---

## Error format

Every error response looks like:
```json
{ "message": "Human readable error message" }
```
or, for validation errors:
```json
{ "message": "Validation failed", "errors": [{ "field": "email", "message": "..." }] }
```

Common status codes: `400` bad input, `401` not logged in / bad credentials, `403` wrong role or unapproved organizer, `404` not found, `500` server error.
