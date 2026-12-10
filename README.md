# README — Event Ticket Booking System (draft for the repo)

This file is the draft README for the fresh GitHub repo. Copy it into the repo root as `README.md` at scaffold time, then fill in the screenshots, test report, and "My AI Usage" section as the work lands. Do not submit the repo with placeholders left in.

## Project

A full-stack Event Ticket Booking System, built test-first for the Incubyte Software Craftsperson Apprenticeship take-home (TDD Kata).

Users register and log in, browse upcoming events, search and filter them, book tickets, view their bookings, and cancel their own bookings before the event starts. Admins create, update, and delete events, and add seats.

Tech stack: Node.js 22 LTS + TypeScript + Express 5 backend, React 19 + TypeScript + Vite + Tailwind CSS v4 frontend, SQLite via Prisma, JWT auth with bcryptjs, Zod validation, Vitest + Supertest tests. Full stack: `03-tech-stack.md`.

## Setup

Requirements: Node.js 22 LTS, pnpm (via corepack).

```bash
corepack enable
corepack prepare pnpm@10.34.9 --activate
pnpm install
```

Pinned: pnpm 10.34.9, Node.js 22 LTS (22.24.0 on the build machine).

## Run locally

```bash
# Backend, with the database
pnpm --filter backend prisma migrate dev
pnpm --filter backend prisma db seed
pnpm --filter backend dev

# Frontend, in a second terminal
pnpm --filter frontend dev
```

Backend runs on `http://localhost:3000`, frontend on `http://localhost:5173`. The frontend proxies `/api` to the backend in development.

Environment: copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, `PORT`, and `SEED_ADMIN_PASSWORD`. No secret is committed. The seed admin email is documented here after seeding: `admin@example.com` — replace with the real seed admin email at scaffold time, and set its password via `SEED_ADMIN_PASSWORD`, never in the repo.

## API

| Method and path | Auth |
|---|---|
| `POST /api/auth/register` | Public |
| `POST /api/auth/login` | Public |
| `POST /api/events` | Admin |
| `GET /api/events` | Logged in |
| `GET /api/events/search` | Logged in |
| `PUT /api/events/:id` | Admin |
| `DELETE /api/events/:id` | Admin |
| `POST /api/events/:id/book` | Logged in |
| `POST /api/events/:id/add-seats` | Admin |
| `GET /api/bookings/me` | Logged in |
| `POST /api/bookings/:id/cancel` | Logged in |

Full endpoint, validation, and business-rule details: the 11 endpoints in the table above, with validation in Zod schemas and business rules in the booking service. Business rules: unique event code, ticket count 1 to seats available, no booking of past events, booking record with total price frozen at booking time, cancel only by the owner, only before the event starts, only once, with seats returned.

## Screenshots

Add screenshots here after the frontend lands: dashboard with events, search and filter, booking flow, My Bookings with Cancel, admin event form. Screenshots must show the real app with real seed data, not placeholder text.

## Tests

```bash
pnpm test
pnpm --filter backend test -- --coverage
```

Test report — fill in after the final run on Sun 13 Dec:

- Backend tests: _N_ passed, _N_ failed, _N_ total (Vitest + Supertest)
- Frontend tests: _N_ passed, _N_ failed, _N_ total (Vitest + React Testing Library)
- Coverage: _N_% lines, _N_% branches, backend services and routes covered
- Key cases covered: unique event code, ticket count, past event, total price frozen, cancel once, cancel returns seats, cancel another user's booking, admin-only writes, unauthenticated requests, oversell with two simultaneous bookings.

## My AI Usage

Fill in before submitting, with real detail, not a generic sentence. This section is graded.

- Which AI tools were used, for example Muse, and which models or agents, if any.
- How they were used, for example "I used Muse to scaffold the Express routes, then wrote the booking transaction myself", or "I asked it to generate unit tests for the booking service, then fixed the edge cases by hand".
- Reflection on how AI impacted the workflow, what it sped up, what it got wrong, and what was verified by hand.
- Every AI-assisted commit has a co-author trailer. The full, unedited chat history of every AI session used is in the `prompts/` folder at the repo root.

## Submission

Assessment deadline: Sunday 13 Dec 2026, 10:00 PM IST. Submitted via https://forms.gle/DJWQJkLJSkimkq5RA with the public GitHub repo link.

Fresh repo only, first commit after Thu 10 Dec 2026, 8:15 PM IST. Not adapted from an earlier Incubyte kata.

## Stack check — this file vs the agreed stack

Checked explicitly against `03-tech-stack.md` before delivery:

- Backend named here is Node.js 22 LTS + TypeScript + Express 5, with Prisma + SQLite, JWT + bcryptjs, Zod. No other backend, database, auth, or validation is named.
- Frontend named here is React 19 + TypeScript + Vite + Tailwind v4. No other frontend stack is named.
- Testing named here is Vitest + Supertest + React Testing Library. No Jest is named.
- Tooling named here is pnpm workspaces via corepack. No npm workspaces is named.
- Mismatches found: none. Every technology named in this file appears in `03-tech-stack.md` with the same version.
