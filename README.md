# Local Meetup RSVP Tracker

A full-stack meetup RSVP application built with Next.js, Express, Node.js, and MySQL.

## Tech Stack
- **Frontend:** Next.js (App Router), Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MySQL 8
- **Auth:** JWT (jsonwebtoken + bcrypt)
- **Containerization:** Docker Compose

## Setup

```bash
docker compose up
```

That's it — this single command builds and starts MySQL (with schema + seed data auto-loaded), the Express backend on port 5000, and the Next.js frontend on port 3000.

Visit **http://localhost:3000**

## Seeded Users (registration is intentionally excluded per assignment spec)

| Email | Password |
|---|---|
| akshay@example.com | password123 |
| priya@example.com | password123 |
| rahul@example.com | password123 |

## Schema Design

Three tables: `users`, `events`, `rsvps`.

- `events.created_by` references `users.id` with `ON DELETE CASCADE` — prevents orphaned events if a user is removed.
- `rsvps` has a composite `UNIQUE KEY (event_id, user_id)` — enforces one RSVP per user per event at the database level. The RSVP endpoint uses `INSERT ... ON DUPLICATE KEY UPDATE` so re-RSVPing updates the existing row instead of creating duplicates or erroring.
- RSVP `status` is a MySQL `ENUM('going','maybe','declined')` — invalid values are rejected at the DB layer, not just in application code.

## Auth & Ownership Enforcement

- JWT issued on login, verified via middleware on all protected routes (`POST /events`, `PUT /events/:id`, `DELETE /events/:id`, `POST /events/:id/rsvp`).
- Ownership checks happen server-side: on every edit/delete, the backend re-fetches the event's `created_by` from the database and compares it against the authenticated user's ID from the verified JWT — never trusts a client-supplied ID. Returns `403 Forbidden` on mismatch.

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/events | No | List all events |
| GET | /api/events/:id | No | Event details + attendee list |
| POST | /api/events | Yes | Create event |
| PUT | /api/events/:id | Yes (owner only) | Update event |
| DELETE | /api/events/:id | Yes (owner only) | Delete event |
| POST | /api/events/:id/rsvp | Yes | Create/update RSVP (going/maybe/declined) |
| GET | /api/events/:id/rsvps | No | List attendees for an event |

## Docker Setup

`docker-compose.yml` runs three services: `mysql`, `backend`, `frontend`. MySQL's healthcheck gates backend startup (`depends_on: condition: service_healthy`) so the backend never tries to connect before the database is ready. Schema and seed data live in `mysql/init.sql`, auto-executed by the official MySQL image on first boot via the `docker-entrypoint-initdb.d` mount.

## Trade-offs (given time constraints)

- No pagination on the events list — fine at this scale, would add for production.
- No refresh token / token expiry handling beyond JWT's built-in 7-day expiry.
- Minimal styling — functional, not polished, per assignment's stated bar.