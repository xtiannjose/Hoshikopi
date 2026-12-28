# Backlog

Deferred work and ideas, each with an ID: `T-` a technical follow-up, `F-` a feature idea. A Done or Dropped row moves to `docs/archive/BACKLOG-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1). Nothing here is planned, dated or promised: new features are on hold (owner). The F- rows came from the build plan's section 13, "After V1" (`docs/archive/PLAN.md`).

| ID | Item | When | Status |
| --- | --- | --- | --- |
| F-1 | The installable app (a PWA, a website that can be added to a phone's home screen like an app) with push notifications to a locked phone | If new features resume | Open |
| F-2 | Ordering for tomorrow | If new features resume | Open |
| F-3 | More than one cafe | If new features resume | Open |
| F-4 | Delivery partners | If new features resume | Open |
| F-5 | Gift cards | If new features resume | Open |
| F-6 | Loyalty tiers | If new features resume | Open |
| F-7 | Table QR ordering | If new features resume | Open |
| F-8 | Becoming a real cafe: business registration, BIR receipts, Internet Transactions Act duties, live payment keys, the senior citizen and PWD discount, a paid database plan with longer backups, real photos and staff. The checklist and its order: `docs/LAUNCH-READINESS.md` | Only if Hoshikopi becomes real (ADR 0006) | Open |
| T-1 | Git hooks: a Gitleaks secret scan before every push, and the same scan in CI (`docs/workflow/WORKFLOW.md` section 3, rule 2). Hoshikopi has no hooks; the owner chose none for now when it took Hoshiflow (2026-12-08). Husky would be a new dependency and need a decision; a plain `.githooks/` folder turned on with `git config core.hooksPath` needs none | When the owner asks | Open |
| T-2 | Browser tests in CI: Playwright runs only on this computer, because it builds and serves the app and depends on the Manila clock (batch 7.11a, `.github/workflows/ci.yml`) | When the owner asks | Open |
| T-3 | Previews with their own database: Neon's preview branching, so a preview never reads or writes live data (audit CK-08; the steps are in `docs/06-SETUP.md` section 9). Until then, previews are for build checks only | Optional | Open |
| T-4 | The PayMongo adapter in Test Mode (batch 3.4, skipped): PayMongo paused new sign-ups in November 2026, so the demo runs on `fake` (ADR 0003) | When PayMongo reopens sign-ups and the owner wants it | Open |
| T-5 | Email through Resend to anyone: Resend's test sender reaches only the account's own address until a domain is verified, so visitors sign in with Google (`docs/06-SETUP.md` section 9) | When the owner has a domain | Open |
| T-14 | Prisma 8: Dependabot's #167 moved the `prisma` command-line tool to 8.0.1 and broke `main` on 2026-12-28, so it was reverted the same day. Prisma 8 has no client generation step: `prisma generate`, our `postinstall`, is gone, and `prisma contract emit` writes contract files the ORM reads instead. `@prisma/client` and `@prisma/adapter-pg` stayed on 7, and better-auth 1.7.32 accepts only `prisma` ^5 to ^7 as a peer, so Vercel's `npm install` failed too. Moving to Prisma 8 changes the stack (ADR-0004), so a decision and the owner's yes come first; until then `.github/dependabot.yml` ignores Prisma's major updates | When better-auth accepts Prisma 8 and the owner asks | Open |
