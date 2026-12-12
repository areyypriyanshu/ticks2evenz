# ticks2evenz — Event Ticket Booking System

## Project

**ticks2evenz** is a full-stack Event Ticket Booking System, built test-first for the Incubyte Software Craftsperson Apprenticeship take-home (TDD Kata).

Users register and log in, browse upcoming events, search and filter them, book tickets, view their bookings, and cancel their own bookings before the event starts. Admins create, update, and delete events, and add seats.

Tech stack: Node.js 22 LTS + TypeScript + Express 5 backend, React 19 + TypeScript + Vite + Tailwind CSS v4 frontend, SQLite via Prisma, JWT auth with bcryptjs, Zod validation, Vitest + Supertest tests.

## Setup and run locally

Short version, verified from a fresh clone on a Mac on 12 Dec 2026. Requirements: Node.js 22 LTS, pnpm via corepack (pinned pnpm 10.34.9, Node 22.24.0 on the build machine).

**1. Clone and install**

```bash
git clone https://github.com/areyypriyanshu/ticks2evenz.git
cd ticks2evenz
corepack enable
corepack prepare pnpm@10.34.9 --activate
pnpm install
```

**2. Create `backend/.env`**

```bash
cp backend/.env.example backend/.env
```

Fill `backend/.env` with your own values, for example:

```bash
DATABASE_URL="file:./dev.db"
JWT_SECRET="any-long-random-text-you-choose"
PORT=3000
SEED_ADMIN_PASSWORD="choose-an-admin-password"
```

No secret is committed, and `.env` is gitignored. Set `SEED_ADMIN_PASSWORD` before seeding, it becomes the seed admin's password.

**3. Create the database and seed demo data**

```bash
pnpm --filter backend exec prisma migrate dev
pnpm --filter backend exec prisma db seed
```

This creates the SQLite database, 1 admin user (`admin@example.com`, role `ADMIN`), and 6 demo events across concert, conference, sports, and theatre.

**4. Run, in two terminals**

```bash
# Terminal 1, backend on http://localhost:3000
pnpm dev:backend

# Terminal 2, frontend on http://localhost:5173
pnpm dev:frontend
```

**5. Open the app**

Open http://localhost:5173. Register a new user there, or log in as admin with `admin@example.com` and the `SEED_ADMIN_PASSWORD` you set in step 2. The frontend proxies `/api` to the backend in development, so only the 5173 link is needed in the browser.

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

Real app, real seed data, taken from the running app on 10 Dec 2026.

![Login, phone width](screenshots/login-390.png)
![Dashboard, phone width](screenshots/dashboard-390.png)
![Dashboard, desktop width](screenshots/dashboard-1280.png)
![My Bookings, phone width](screenshots/bookings-390.png)

The admin event form was exercised through the live API (create, add-seats, update, delete all verified against the running backend) but no admin-form screenshot was captured; the admin flows use the same form and mutation patterns as the screens above.

## Tests

```bash
pnpm test
pnpm --filter frontend test
pnpm --filter backend test -- --coverage
```

Backend tests use a separate SQLite test database (`backend/prisma/test.db`). The backend `test` script runs `prisma migrate deploy` against `test.db` first, so a fresh clone needs no manual test-database setup.

Test report — final run, Thu 10 Dec 2026, Node.js 22.24.0, pnpm 10.34.9:

- Backend tests: **51 passed, 0 failed** (Vitest + Supertest, 3 files: auth 7, events 28, bookings 16)
- Frontend tests: **10 passed, 0 failed** (Vitest + React Testing Library, 3 files)
- Backend coverage (`vitest run --coverage`, v8): **96.03% statements, 89.68% branches, 100% functions, 95.95% lines**
- `tsc --noEmit`: clean for backend and frontend. `pnpm lint`: clean. Frontend `pnpm run build`: passes.
- Key cases covered: unique event code, ticket count (400 invalid vs 409 above seats), booking a past event, total price frozen at booking time, cancel once, cancel returns seats exactly once, cancel another user's booking (403), admin-only writes (403), unauthenticated requests (401), sequential oversell of the last seats (second booking 409), delete blocked by confirmed bookings (409), all search filters.
- Live smoke against the running servers: admin login, event create, add-seats 10 to 15, book 2 tickets for Rs 200, My Bookings, cancel, event delete, search by category and price — all verified by hand on 10 Dec 2026, and the test data was then removed so the seed is back to 1 admin, 6 events, 0 bookings.

## My AI Usage

- **Tools used:** Muse (Meta's personal AI agent, Muse Spark model), used as the coding agent throughout, with several subagents it delegated to in parallel — one for the backend endpoints and tests, one for the frontend screens and tests, and a coordinator that verified the whole build. The planning documents (PRD, app flow, tech stack, backend structure, database schema, architecture, data model, implementation plan) were written with Muse before any code, and the code was built from those documents.
- **How they were used:** I described the assessment and the stack, Muse proposed the stack and wrote the planning docs, and I reviewed and corrected them (for example, Node 22 LTS instead of Node 26, bcryptjs instead of native bcrypt, and the conditional-update rules for booking and cancel). Then Muse scaffolded the pnpm monorepo, implemented the backend test-first (failing test, then minimum code, then commit), and built the frontend screens from the guidelines. I also had it install and invoke four skills explicitly during the build: Ponytail (lean code, no duplicate or for-later code), Impeccable (UI craft, no AI slop), Cloudflare security-audit in guidance/diff-review mode (auth and booking review), and Graphify (codebase understanding).
- **Reflection:** AI sped up the scaffolding, the repetitive layered backend code, and the test boilerplate a lot, and it caught things I would have missed, such as the delete-with-only-cancelled-bookings case and the parallel-test-file race on one test database. It also got things wrong that I had to verify by hand: the first scaffold left the seed admin password unset in the local `.env`, so admin login failed until I reset it; the lockfile write failed on this machine and needed a workaround; and the admin form was verified through the live API rather than in the browser. Nothing was taken on trust: every test suite, the coverage run, the TypeScript and lint checks, the frontend build, and a live admin/user smoke test against the running servers were run and checked before submitting.
- **Local setup check, 12 Dec 2026:** I cloned the repo fresh on my own Mac and ran the tests there. Frontend passed 10/10, but backend failed all 51 tests with `The table main.Booking does not exist in the current database`. The cause was not the app code: backend tests use a separate SQLite test database (`test.db`), and on a fresh clone nobody had run the Prisma migration against `test.db`, so it had no tables and every test failed at the database reset step. With Muse I fixed the backend `test` script to run `prisma migrate deploy` against `test.db` before Vitest, updated the Tests section above to match, and verified the fix by deleting `test.db` and running `pnpm test` again, which migrated and then passed 51/51. A reviewer cloning fresh now gets passing tests with no manual test-database setup.
- **Manual security check, 12 Dec 2026:** I also tried SQL injection on the login form to try to get admin access, and it did not give me access. Login input is validated with Zod, Prisma sends values as query parameters rather than building SQL strings from user input, and the password is checked with bcryptjs against the stored hash with a generic 401 and no hint on failure, so injection-style input is treated as a literal non-matching credential, not as SQL.
- Every AI-assisted commit has a `Co-authored-by: Meta Muse <muse@meta.com>` trailer. The AI chat history for the assessment sessions is in the `prompts/` folder at the repo root, scoped from the assessment PDF onwards as described in `prompts/README.md`, with credentials, personal information, and local file paths redacted.

## Submission

Assessment deadline: Sunday 13 Dec 2026, 10:00 PM IST. Submitted via https://forms.gle/DJWQJkLJSkimkq5RA with the public GitHub repo link.

Fresh repo only, first commit after Thu 10 Dec 2026, 8:15 PM IST. Not adapted from an earlier Incubyte kata.

## Stack

- Backend: Node.js 22 LTS + TypeScript + Express 5, Prisma + SQLite, JWT + bcryptjs, Zod. No other backend, database, auth, or validation is used.
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS v4, TanStack Query, React Router. No other frontend stack is used.
- Testing: Vitest + Supertest + React Testing Library. No Jest is used.
- Tooling: pnpm workspaces via corepack, ESLint + Prettier. No npm workspaces are used.
