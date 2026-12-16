# Project context

This project's part of the instructions: what the code cannot tell you, and what it adds to the way of working in `docs/workflow/WORKFLOW.md` (from Hoshiflow, the owner's workflow kit). Every session loads both files. Capitalised domain words (Menu Item, Option Group, Pickup Window, Order Code, Star, Bar Screen) are defined in `GLOSSARY.md` at the root: use them exactly, and add a new word there before using it in code.

## 1. Project overview

Hoshikopi is a concept cafe website and a portfolio project: the cafe as a place to visit, the menu, order ahead for pickup, Stars loyalty, Events and Posts, and a Bar Screen for baristas. Invented details are labelled and no real money moves (ADR-0006).

- **Now:** built and live as a demo at https://hoshikopi.vercel.app; new features are on hold (owner). Status: `docs/ROADMAP.md`; the build history: `docs/archive/PLAN.md`.
- **Scope:** the PRD, `docs/01-PRD.md`, with requirement IDs such as ORD-03. It is the spec for every feature built so far; a new feature with rules of its own gets a spec in `docs/specs/` (`docs/workflow/WORKFLOW.md` section 4, step 2).
- **Not built, on purpose:** real payments (`fake` only; PayMongo in Test Mode is on hold, T-4), email to anyone but the owner (T-5), a Filipino version (batch 6.5, dropped).

## 2. Tech stack

Next.js 16 with Cache Components, React 19, TypeScript, Tailwind CSS 4, Prisma on PostgreSQL (Docker on this computer, Neon when hosted, ADR-0004), Better Auth (email link, Google, a Staff Second Factor; ADR-0005, ADR-0014), zod at every input, Phosphor icons. Node 24 (`engines` in `package.json`). Native elements and CSS only: no component or animation library (ADR-0011). Why each library is there: `docs/08-TOOLING.md` section 4.

## 3. Environments and deployment

| | This computer | Demo |
| --- | --- | --- |
| Address | http://localhost:3000 (`npm run dev`) | https://hoshikopi.vercel.app |
| Database | Docker container `hoshikopi-db` on port 5434: `hoshikopi`, `hoshikopi_test`, `hoshikopi_e2e` (`docs/06-SETUP.md` section 6) | Neon, Singapore |
| Built from | the working tree | `main` by Vercel; every pull request gets a preview |

The **host** is Vercel (`docs/06-SETUP.md` section 9, the hosting doc). A Production build runs `prisma migrate deploy` before `next build` (`vercel.json`), so a migration stays live after a failed build or a rollback: add first, drop or rename only in a later release, and fix forward (section 9 of the setup doc). A bad deploy goes back by the steps in section 9 of the setup doc, "Rolling back". The database has Neon's 6 hours of history; before merging a migration, the owner makes a Neon branch as a snapshot. The site's settings are named in `.env.example` (the ones for the tests, the seed and Neon's integration in `docs/06-SETUP.md` section 5); values live in `.env.local` and `.env.test` (git-ignored, one set per PC) and in Vercel.

## 4. Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | The site at http://localhost:3000; start Docker Desktop first |
| `npm run qa` | The **check command**, before every commit: lint, the format check, the type check, the docs checks (`check:docs`), the unit and database tests (Vitest), the production build and `npm run audit` (high and critical; its exceptions, each with a reason, in `scripts/audit.mjs`) |
| `npm run qa:full` | The **full check**: `qa` plus Playwright (`npm run test:e2e`, on port 3104) |
| `npm run db:migrate`, `db:seed`, `db:reset`, `db:studio` | Prisma on the local database |

Everyday commands with their explanations: `docs/06-SETUP.md` section 7.

## 5. Folder structure

`src/modules/` holds nine modules (`menu`, `cafe`, `cart`, `ordering`, `payments`, `loyalty`, `content`, `identity`, `notify`); each owns its tables, and other code imports one only through its `index.ts` (an ESLint rule and `tests/module-boundary.test.ts` hold it). `src/app/` the routes, `src/components/` shared UI, `src/lib/` shared helpers (`money.ts`, `clock.ts`), `prisma/` the schema, migrations and seed, `tests/` the database tests and `tests/e2e/` the Playwright checks. The module map: `docs/03-ARCHITECTURE.md` section 3.

## 6. Guardrails

CI (`.github/workflows/ci.yml`), on every pull request and on `main`, and required for `main`: lint, the format check, the type check, the docs checks, a migrated and seeded Postgres 17, the build, Vitest and the audit. Playwright runs only on this computer (T-2). Dependabot proposes npm and Actions updates weekly. There are no git hooks (T-1): the owner's choice when Hoshikopi took Hoshiflow (2026-12-08).

## 7. Coding conventions

- **Money is integer centavos** (`PHP 165.00` is `16500`), formatted only through `src/lib/money.ts` (ADR-0002).
- **The server prices everything:** cart and checkout recompute Base Prices, Price Deltas, Rewards and totals; client totals are ignored. **Orders snapshot** names, Options and prices at placement.
- **Order Status changes only through `transition()`** and the table in `docs/03-ARCHITECTURE.md` section 7.
- **Payment state comes only from verified, deduplicated webhooks**, never the return URL. Test Mode only: the PayMongo adapter refuses `sk_live_` keys, and `fake` refuses production domains (ADR-0003).
- **Capacity is checked under a row lock** in `placeOrder`; closing an Order gives back its window counts and reserved Stars in the same transaction (ADR-0007, ADR-0008).
- **Dates:** store UTC, show and define hours in `Asia/Manila`; read "now" only through `src/lib/clock.ts`.
- **Server Components by default;** `"use client"` only on leaf components with state or browser APIs. Public pages are prerendered and refreshed by cache tag (`menu`, `hours`, `content`).
- **Two palettes on the cafe's clock** (ADR-0010): Day from 6 AM to 6 PM Manila time, Night otherwise, chosen in the browser before first paint. Any UI work reads `docs/05-DESIGN-SYSTEM.md` first.

## 8. Content rules

- **The Concept Notice stays visible** on every page and at checkout; invented details carry it (ADR-0006). Pictures are labelled AI concept images, with stand-ins until they exist (ADR-0012, `docs/ASSETS.md`).
- **Voice:** plain, warm, concrete, Filipino-English where natural ("Salamat. We're making your Hoshi Latte."). One exclamation mark on the whole site, "Salamat!" where an Order is placed. No em dashes or en dashes in UI copy.
- **Live copy is data:** a Manager edits Menu Items, hours, the cafe's details, Events and Posts in `/manage` on the live site, and the `menu`, `hours` and `content` cache tags refresh the pages. `prisma/seed-data.ts` reaches only a fresh database, so a change there never reaches the demo.
- **Docs for people** (`docs/HANDOFF.md`, `docs/STAFF-GUIDE.md` and the numbered docs) open with "In plain words" and "Who should read it", and explain jargon on first use.

## 9. Additions to the workflow

What this project adds to `docs/workflow/WORKFLOW.md`, by its sections:
- **2, testing:** money, Capacity, Prep Time, Stars, Order Status and webhook handlers are built test-first with the `tdd` skill, against the real test database (`hoshikopi_test`, from `.env.test`). Unit tests sit beside their code as `*.test.ts` under `src/`; database and wiring tests in `tests/`; browser tests in `tests/e2e/` (Playwright, port 3104, database `hoshikopi_e2e`). `tests/no-outside-services.mts` keeps tests away from outside services (rule 6). Four exceptions: Playwright runs only on this computer (T-2), so a failed test keeps its trace here (`retain-on-failure`), not in CI (rule 9); it retries a failed test once (`playwright.config.ts`, audit DC-44), so a flake is reported, not hidden, until T-6 aligns it with rule 10; there are no visual tests (rule 5), so a visible change is looked at in the browser; and there is no sitemap (rule 4), since every page says noindex (ADR-0006), so a new page goes into the `PAGES` list of `tests/e2e/quality.spec.ts`.
- **3, security:** the personal data is what Members and customers type: names, emails and phone numbers on accounts, Orders, Event Sign-ups and Inquiries. It lives only in the database (Neon), never in logs, error messages or tests. The security headers, the Content-Security-Policy among them (ADR-0013), are in `next.config.ts`. `.claude/settings.json` keeps the `.env` files and `.vercel/` from Claude Code's file tools and the shell commands it recognizes, not from a script.
- **4, how to work:** the framework of step 8 is Next.js: `npm outdated next`, `npm run audit`, `gh api repos/vercel/next.js/security-advisories`; there is no external-link check. Errors are written in the terminal, CI's log, and Vercel's build log and Logs (kept one hour; search `"level":"error"`). The code's only copy is GitHub (`origin`, public); the database's backup is Neon's history (section 3). A visible change is looked at in the browser at 375, 768 and 1280 px in the Day and the Night palette, with zero axe violations on the touched pages in both (definition of done, item 8).
- **6, ask first:** the hosting doc is `docs/06-SETUP.md` section 9; Vercel, Neon, Google Cloud and the GitHub settings are the owner's.

## 10. Gotchas

- **Next.js 16 with Cache Components** is newer than most training data: read the guide in `node_modules/next/dist/docs/` before using a Next API (`AGENTS.md`).
- **Previews share the production database** (audit ops:11): use them for build checks only, never to try a flow (T-3).
- **Neon Free has a monthly compute allowance:** anything that queries all day keeps it awake, so close the Bar Screen after service.
- **Windows, two PCs** (`docs/08-TOOLING.md` section 5): each has its own `.env` files and databases. In Git Bash, prefix commands with `/paths` arguments with `MSYS_NO_PATHCONV=1`. Docker Desktop is not always running.
- **Run Vitest from a path that starts with a capital `C:\`.** From `c:\` (how VS Code opens the folder on one PC), Vitest loads itself twice and every file fails with "Vitest failed to find the runner". In PowerShell, `Set-Location` to the project with a capital `C:` first.
- **Servers outlive their shell** on Windows: stop every server you start (ports in `docs/08-TOOLING.md` section 3); a server on 3300 or 3400 serves the `.next` that `npm run test:e2e` rebuilds.

## 11. Map of the docs

- `docs/ROADMAP.md` (where things stand), `docs/BACKLOG.md` (deferred work), `docs/adr/` (decisions), `docs/specs/` (specs and briefs), `GLOSSARY.md` (one name for each thing), `docs/PROMPTS.md` (this project's docs-check questions and review search), `docs/archive/` (finished work, and the build plan, `PLAN.md`).
- `docs/01-PRD.md` (scope), `docs/02-RESEARCH-CAFES.md`, `docs/03-ARCHITECTURE.md` (modules, routes, Order Status, payments, Pickup Windows, Stars, polling), `docs/04-DATA-MODEL.md`, `docs/05-DESIGN-SYSTEM.md`, `docs/06-SETUP.md` (environment, database, demo deploy), `docs/08-TOOLING.md` (skills, ports, machines); `docs/HANDOFF.md`, `docs/STAFF-GUIDE.md`, `docs/LAUNCH-READINESS.md`, `docs/audit/` (audit history).
