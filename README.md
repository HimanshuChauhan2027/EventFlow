# 🎉 EventFlow

**A full-stack campus event management platform** — students discover and register for events, organizers create and manage them, and admins oversee the whole platform from a central dashboard.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-green)

🔗 **Live demo:** https://eventflow-seven-lac.vercel.app

---

## 📖 Overview

Three roles share one platform:

- **🎓 Student** — browse events, register/cancel, track registrations from a dashboard
- **🧑‍💼 Organizer** — create/edit/delete events, upload banners, view who registered (account requires admin approval before first login)
- **🛠️ Admin** — approve/reject organizers, manage all users and events, view platform stats

The repo is a monorepo with two independent apps that talk over a REST API:

```
EventFlow/
├── eventflow-frontend/     Next.js 16 + React 19 + TypeScript + Tailwind
└── eventflow-backend/      Node.js + Express + MongoDB REST API
```

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    Client(["🧑 Browser<br/>Next.js App Router"])
    API["Express REST API<br/>/api/*"]
    Auth["Auth Middleware<br/>JWT verify + role check"]
    DB[("MongoDB Atlas<br/>Users · Events")]

    Client -- "fetch() + Bearer JWT" --> API
    API --> Auth
    Auth -- "protect / authorize(role)" --> API
    API -- "Mongoose ODM" --> DB
    DB -- "documents" --> API
    API -- "JSON response" --> Client
```

**Request lifecycle**
1. The Next.js frontend calls the Express API via a small `fetch` wrapper ([`lib/api.ts`](./eventflow-frontend/lib/api.ts)), attaching the JWT from `localStorage` as `Authorization: Bearer <token>`.
2. Protected routes run through `authMiddleware` (verifies the JWT, loads `req.user`) and `roleMiddleware` (checks the user's role is allowed).
3. Controllers validate input (`express-validator`), talk to MongoDB through Mongoose models, and shape the response to match what the UI expects.
4. Errors fall through to a centralized `errorMiddleware` so every endpoint returns a consistent JSON error shape.

---

## 🔐 Auth & Role Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant M as MongoDB

    U->>F: Sign up (role: student/organizer)
    F->>A: POST /api/auth/register
    A->>M: hash password (bcrypt), save user
    Note over A: organizer → isApproved: false
    M-->>A: user document
    A-->>F: JWT + user profile
    F-->>U: redirect to role dashboard

    alt organizer pending approval
        U->>F: Login attempt
        F->>A: POST /api/auth/login
        A-->>F: 403 - awaiting admin approval
    end

    U->>F: Admin approves organizer
    F->>A: PUT /api/admin/approve-organizer/:id
    A->>M: isApproved = true
```

---

## 🧭 Frontend Route Map

```mermaid
flowchart TD
    Landing["/  Landing Page<br/>Hero · Features · Upcoming Events · FAQ"]
    Login["/login"]
    Signup["/signup"]
    EventDetail["/events/[id]"]
    CreateEvent["/create-event"]
    DashStudent["/dashboard/student"]
    DashOrganizer["/dashboard/organizer"]
    DashAdmin["/dashboard/admin"]

    Landing --> Login
    Landing --> Signup
    Landing --> EventDetail
    Login -->|role: student| DashStudent
    Login -->|role: organizer| DashOrganizer
    Login -->|role: admin| DashAdmin
    Signup --> Login
    DashOrganizer --> CreateEvent
    DashStudent --> EventDetail
    DashOrganizer --> EventDetail
```

`RequireAuth` wraps dashboard routes and redirects unauthenticated or wrong-role users back to `/login`.

---

## 🗃️ Data Model

```mermaid
erDiagram
    USER ||--o{ EVENT : organizes
    USER }o--o{ EVENT : "registers for"

    USER {
        ObjectId _id
        string name
        string email UK
        string password "hashed, select:false"
        string role "student | organizer | admin"
        string department
        boolean isApproved "organizers only"
        boolean isRejected
    }

    EVENT {
        ObjectId _id
        string title
        string description
        string venue
        string date
        string time
        date startsAt
        string category
        string image
        ObjectId organizer FK
        number maxParticipants
        ObjectId[] registeredStudents FK
    }
```

---

## 🗂️ Repository Structure

```
EventFlow/
├── eventflow-frontend/
│   ├── app/                 Route pages (App Router): landing, auth, dashboards, events
│   │   ├── login/, signup/
│   │   ├── events/[id]/
│   │   ├── create-event/
│   │   └── dashboard/{student,organizer,admin}/
│   ├── components/
│   │   ├── auth/            auth-shell, google-button
│   │   ├── landing/         hero, features, navbar, footer, faq, how-it-works
│   │   ├── dashboard/       dashboard-shell, widgets
│   │   ├── ui/              button, card, input, label, textarea, badge
│   │   └── event-card.tsx, countdown.tsx, create-event-form.tsx, require-auth.tsx
│   └── lib/
│       ├── api.ts           typed fetch wrapper + JWT handling
│       ├── api-types.ts     shared request/response types
│       └── auth-context.tsx auth state, login/signup/logout
│
├── eventflow-backend/
│   ├── config/               MongoDB connection
│   ├── models/                Mongoose schemas — User, Event
│   ├── controllers/          Route logic — auth, event, admin
│   ├── routes/                Express routers — authRoutes, eventRoutes, adminRoutes
│   ├── middleware/
│   │   ├── authMiddleware.js    protect / optionalAuth — JWT verification
│   │   ├── roleMiddleware.js    authorize(...roles) — role guard
│   │   ├── validators.js        express-validator rule chains
│   │   └── errorMiddleware.js   notFound + centralized errorHandler
│   ├── utils/                  generateToken.js, seedData.js
│   └── server.js               App entry point
│
└── README.md
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide Icons |
| Backend | Node.js, Express.js, JWT, bcryptjs, express-validator |
| Database | MongoDB Atlas + Mongoose |
| Deployment | Frontend → Vercel · Backend → Render |

---

## ⚙️ Getting Started

```bash
git clone https://github.com/HimanshuChauhan2027/EventFlow.git
cd EventFlow
```

### Backend
```bash
cd eventflow-backend
npm install
cp .env.example .env
```
| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB Atlas / local connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Frontend URL(s), comma-separated |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used by the seed script |

```bash
npm run seed     # optional: demo admin/organizer/student + 3 sample events
npm run dev        # http://localhost:5000  (health check: GET /api/health)
```

### Frontend (new terminal)
```bash
cd eventflow-frontend
npm install
cp .env.local.example .env.local
```
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
```bash
npm run dev       # http://localhost:3000
```

---

## 🔐 Authentication & Authorization

- Passwords hashed with **bcrypt** before saving — never stored or returned in plain text.
- `POST /api/auth/login` issues a JWT valid for `JWT_EXPIRES_IN`.
- Organizer accounts are created with `isApproved: false` and cannot log in until an admin approves them via `PUT /api/admin/approve-organizer/:id`.
- `authMiddleware.js` verifies the JWT and attaches `req.user`; `optionalAuth` does the same without failing public routes.
- `roleMiddleware.js` (`authorize('admin')`, `authorize('organizer', 'admin')`, etc.) restricts a route to specific roles.
- On the frontend, the JWT is stored in `localStorage` under `eventflow_token` and attached to every request automatically by `lib/api.ts`. `auth-context.tsx` exposes the current user/role app-wide, and `require-auth.tsx` guards dashboard routes.

---

## 📡 API Reference

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET / PUT | `/api/auth/me` | Authenticated |
| GET | `/api/events` | Public — `?search=&category=&organizerId=` |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Organizer / Admin |
| PUT / DELETE | `/api/events/:id` | Owning organizer / Admin |
| GET | `/api/events/:id/registrations` | Owning organizer / Admin |
| POST / DELETE | `/api/events/:id/register` | Student |
| GET | `/api/admin/users` | Admin |
| DELETE | `/api/admin/users/:id` | Admin |
| GET | `/api/admin/organizers/pending` | Admin |
| PUT | `/api/admin/approve-organizer/:id` | Admin |
| GET / DELETE | `/api/admin/events[/:id]` | Admin |
| GET | `/api/admin/stats` | Admin |

Full request/response bodies and examples: [`eventflow-backend/API_DOCUMENTATION.md`](./eventflow-backend/API_DOCUMENTATION.md)

---

## 🔒 Security

- Passwords hashed with **bcrypt**, never returned in API responses
- **JWT** auth with per-route role authorization (`student` / `organizer` / `admin`)
- Organizer accounts gated behind **admin approval**
- Server-side input validation on every write route via `express-validator`
- CORS locked to configured frontend origin(s)

---

## ✨ Features

**Student** — registration/login · browse events · view details · register/cancel · dashboard of registered events
**Organizer** — secure auth (pending admin approval) · create/edit/delete events · upload banners · view registrants
**Admin** — manage users · approve/reject organizers · view/delete any event · platform-wide stats

---

## 👨‍💻 Author

**Himanshu Chauhan**
National Institute of Technology (NIT), Kurukshetra
[GitHub](https://github.com/HimanshuChauhan2027)

---

⭐ If you found this project useful, consider giving it a star on GitHub!
