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
| T-6 | Playwright retries a failed test once on this computer and twice in CI (`playwright.config.ts`, audit DC-44), against the kit's "runs have no retries" (`docs/workflow/WORKFLOW.md` section 2, rule 10): remove the retries, and file each flake as a backlog row | When the owner asks | Open |
| T-8 | Node 26: Node 24 moved to Maintenance LTS on 2026-10-20 and reaches end of life on 2028-04-30; Node 26 has been Active LTS since 2026-10-28 and is Vercel's default. Moving `engines` in `package.json` (and CI's `node-version`) to 26 is a stack change, so a decision and the owner's yes come first (`docs/workflow/WORKFLOW.md` section 6) | When the owner asks; before 2028-04-30 | Open |
| T-9 | The Delete my account browser test (`tests/e2e/privacy.spec.ts:30`, ACC-03) fails on a busy run: the action's `redirect("/")` lands only once its response, which carries the whole Home page (137 kB), has arrived, and with parallel workers on the slower PC that took 2 to 20 seconds, past the test's 10-second check. It failed 3 of 12 on Next.js 16.5.2 and 4 of 12 on 16.4.6 under the same load, so Next.js 16.5 did not cause it; the live site serves that page in 0.5 s warm and 4.6 s cold. Fix: the test waits as long as the response takes | Next | Open |
| T-10 | Browser-test flakes on the slower PC: in full runs on 2026-12-16, `manage.spec.ts:100`, `members.spec.ts:13`, `checkout.spec.ts:10`, `bar.spec.ts:152` and `quality.spec.ts:340` hit the 30-second test timeout, and `bar.spec.ts:13` saw a late text; each passed on its retry or in a smaller run. Likely more parallel workers than that PC's CPU carries: try fewer `workers` there, then remove the retries (T-6) | With T-6 | Open |
