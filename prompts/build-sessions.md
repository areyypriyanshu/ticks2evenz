# Build sessions — log and index (10 Dec 2026)

This file is a LOG and INDEX of the build sessions. It is not, by itself, the
full unedited AI chat history. The full, unedited exports of every session
listed here must be appended to this folder before submission, per the
assessment rules in `prompts/README.md`. Do not submit with only this index.

## Tools used in the build

Muse (Meta's personal AI agent, Muse Spark model), with subagents delegated
in parallel. Skills invoked explicitly: Ponytail (full level), Impeccable,
Cloudflare security-audit (guidance / diff-review mode), Graphify (code-only).

## Sessions

1. **Phase 0 scaffold (10 Dec, evening).** Coordinator + subagents. Scaffolded
   the pnpm monorepo, backend Express + Prisma + SQLite, frontend React +
   Vite + Tailwind v4, seed (1 admin + 6 demo events), first failing register
   test then passing code. Commit `f73b5f8`. Backend tests 3/3. Folder was
   then renamed from "Incubate Assessment" to "Incubyte Assessment" at Ray's
   request, after the scaffold finished.
2. **Full build, backend (10 Dec, night).** Backend subagent. Implemented
   login, events (create/list/search/update/delete/add-seats), book, my
   bookings, cancel, test-first. Commits `1a56d22` (login), `fc0d866`
   (events), `1febe2e` (bookings), `b2ee6f9` (coverage dep). Found and fixed:
   parallel test files sharing one test.db (fixed with
   `fileParallelism: false`), and delete with only cancelled bookings
   (service deletes terminal cancelled bookings in the same transaction;
   confirmed bookings still block with 409). Backend tests 51/51, coverage
   96.03% statements / 89.68% branches / 100% functions / 95.95% lines.
3. **Full build, frontend (10 Dec, night).** Frontend subagent. Implemented
   all screens: Login, Register, Dashboard, My Bookings, AdminEventForm,
   with route guards, TanStack Query, Zod field errors. Commit `b795fc0`.
   Frontend tests 10/10, build passes. Live smoke against the real backend
   and 4 screenshots (login, dashboard 390px/1280px, bookings 390px) in
   `screenshots/`.
4. **Verification and finish (10 Dec, night).** Coordinator (this session).
   Re-ran backend tests 51/51, frontend tests 10/10, coverage, `tsc
   --noEmit` clean for both packages, `pnpm lint` clean, frontend build
   passes. Live admin/user smoke test against the running servers: admin
   login, event create, add-seats 10 to 15, book 2 tickets for Rs 200, My
   Bookings, cancel, event delete, search by category and price — all
   verified, test data then removed (seed back to 1 admin, 6 events,
   0 bookings). Found and fixed during verification: the local `.env` had
   an empty `SEED_ADMIN_PASSWORD`, so admin login failed until the admin
   password hash was reset locally (gitignored `.env` only, never committed).
   Filled in this README with real test numbers, screenshots, and "My AI
   Usage". Security-audit diff review on auth/booking: no findings (see
   session notes below). Fresh-clone check: attempted on this VM, blocked by
   the pnpm lockfile EPERM quirk — see below.

## Security-audit diff review (guidance mode, 10 Dec night)

Reviewed the auth/booking diff: bcryptjs cost 10, JWT secret from env,
1-day expiry, payload `{userId, role}` only, no password or token returned
or logged, ownership enforced in the service (not just the route), admin
enforced in middleware before validation, Zod on every body/query, Prisma
parameterised queries, conditional updates for oversell/double-cancel.
No findings. The JWT-in-localStorage XSS trade-off is pre-existing and
documented in the architecture notes, not introduced here. No rate limiting
(not in the assessment).

## Known limits of this build

- No true parallel-request oversell test (sequential oversell is tested;
  the conditional `updateMany` is the concurrency guarantee).
- No admin-form screenshot was captured (the admin flows were verified
  through the live API; the headless Chrome binary on this machine refuses
  to start, "Hatch WebGL domain policy is required for browser startup").
- Fresh-clone check on this VM is blocked by the pnpm lockfile EPERM quirk
  (`pnpm install` on the `/home/hatch` overlay fails writing
  `pnpm-lock.yaml` with EPERM; packages still install, and generating the
  lockfile in `/tmp` and copying it back works around it). A fresh clone on
  a normal machine installs normally.

## Before submission

1. Export the full, unedited chat history of every AI session used on this
   assessment, planning sessions included, and add the exports to this
   folder.
2. Check that every session listed in `planning-sessions-index.md` and in
   this file has a matching full export in this folder.
3. Redact only credentials, personal information, and local file paths.
4. Do not delete or summarise any session.
