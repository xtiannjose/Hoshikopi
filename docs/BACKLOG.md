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
| T-8 | Node 26: Node 24 moved to Maintenance LTS on 2026-10-20 and reaches end of life on 2028-04-30; Node 26 has been Active LTS since 2026-10-28 and is Vercel's default. Moving `engines` in `package.json` (and CI's `node-version`) to 26 is a stack change, so a decision and the owner's yes come first (`docs/workflow/WORKFLOW.md` section 6) | When the owner asks; before 2028-04-30 | Open |
| T-11 | Two sign-ins of one Member at the same moment can fail a page: `mergeGuestCart` (`src/modules/cart/internal/cart.ts`) locks only the Guest Cart, so two merges into the same Member each try to create the Member's Cart, and one fails with `Unique constraint failed on the constraint: carts_member_id_key`. Seen once, on a render of `/manage`, in the browser tests of 2026-12-17, where parallel tests sign in as the same seeded Manager; no test failed. A fix: on that error read the Member's Cart again, or lock the Member's row first. A bug fix, so a failing test first (`docs/workflow/WORKFLOW.md` section 2, rule 2) | When the owner asks | Open |
| T-12 | Placing an Order gives up after 5 seconds: `placeOrder`'s transaction (`src/modules/ordering/internal/place.ts`) keeps Prisma's default 5 s timeout while it waits its turn on the Pickup Window's row lock (ADR-0007), so when several Orders queue for one window on a slow database the last ones fail with `P2028` ("The timeout for this transaction was 5000 ms, however 5250 ms passed") and the Customer stays on `/checkout`. Seen in the browser tests of 2026-12-17 at 4 workers on the slower PC (`payments.spec.ts:70` and `:88`). Choosing a longer timeout, or a shorter lock wait with a "try again" message, is a Capacity change, so test-first with the `tdd` skill | When the owner asks | Open |
