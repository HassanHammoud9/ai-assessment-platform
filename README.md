# AI Assessment Platform

A single TypeScript platform with two modules:
- Inventory Management System
- Event Scheduler Application

Built for fast assessment delivery with:
- Next.js App Router
- Prisma + PostgreSQL
- Custom auth (bcrypt + JWT cookie)
- Simple RBAC (`ADMIN`, `MEMBER`, `VIEWER`)
- Invitation tokens (stored hashed in DB)
- Zod request validation
- AI suggestion endpoint wrapper

## 1) Setup

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:push
npm run dev
```

Open `http://localhost:3000`.

If `prisma generate` is blocked by restricted network access, the app still builds, but API routes that hit the database will fail until Prisma client generation succeeds.

## 2) Roles

- `ADMIN`: full access, including delete + role updates.
- `MEMBER`: create/view/edit inventory/events, create invites, no delete.
- `VIEWER`: read-only access to inventory/events.

## 3) Auth

- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Logout: `POST /api/auth/logout`
- Current user: `GET /api/auth/me`

Session is JWT stored in an `httpOnly` cookie.

## 4) Core Endpoints

### Inventory
- `GET /api/inventory`
- `GET /api/inventory/:id`
- `POST /api/inventory` (`ADMIN`, `MEMBER`)
- `PATCH /api/inventory/:id` (`ADMIN`, `MEMBER` + owner/admin check)
- `DELETE /api/inventory/:id` (`ADMIN`)

### Events
- `GET /api/events`
- `GET /api/events/:id`
- `POST /api/events` (`ADMIN`, `MEMBER`)
- `PATCH /api/events/:id` (`ADMIN`, `MEMBER` + owner/admin check)
- `DELETE /api/events/:id` (`ADMIN`)
- `POST /api/events/:id/respond` (`ADMIN`, `MEMBER`)

### Invitations
- `POST /api/invitations` (`ADMIN`, `MEMBER`)
- `POST /api/invitations/accept` (authenticated)

### AI
- `POST /api/ai/suggest` (`ADMIN`, `MEMBER`)

## 5) Role Escalation Protection

Generic user PATCH endpoint blocks role changes:
- `PATCH /api/users/:id` rejects payload containing `role`.

Role changes only via:
- `PATCH /api/admin/users/:id/role` (`ADMIN` only).

## 6) Tests

```bash
npm test
```

Current unit tests cover RBAC and role-escalation protection.

## 7) Deployment

- Deploy app on Vercel.
- Provision PostgreSQL (Neon/Supabase).
- Set env vars in deployment settings.
