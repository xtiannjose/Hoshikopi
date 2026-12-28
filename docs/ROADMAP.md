# Roadmap

The one status file: where the project stands, what is open in what order, and who acts. A finished row moves to `docs/archive/ROADMAP-DONE.md` in the pull request that finishes it (`docs/workflow/WORKFLOW.md` section 4, step 1). The build history, every phase and batch until 2026-12-08, is `docs/archive/PLAN.md`.

## Now (2026-12-28)

- **Done:** everything planned is built and live at https://hoshikopi.vercel.app: the MVP, V1, the November audit and Phases 7 to 14 (`docs/archive/PLAN.md`). On 2026-12-08 the project took Hoshiflow, the owner's workflow kit; on 2026-12-16 the first monthly check and docs check under it ran (below).
- **Next:** nothing in progress. The bugs the browser tests found without retries are fixed: T-13 (the Bar Screen missed a Sold Out mark), T-12 (placing an Order gave up after 5 s) and T-11 (two sign-ins of one Member raced on the Member's Cart). The site, CI and both PCs run Node 26 (T-8, ADR-0016; the live build confirmed it on 2026-12-28). New features stay on hold (owner).
- **Merged on 2026-12-28:** #161 (T-11); Dependabot's #163, #166 and #168 (Next.js 16.5.3, better-auth 1.7.32, `@vercel/blob` 3.0.1); #164 (`mysql2` pinned past GHSA-f763-mv98-7rv9); #165 and #169 (Node 26, T-8). #167 (Prisma 8) broke `main` and #170 reverted it, so Dependabot now leaves Prisma's majors to a decision (T-14). `main` and the live site are green on `7fc111e`.
- **Waiting on the owner:** T-14, whether to move to Prisma 8 once better-auth accepts it; whether to commit the block Next.js 16.5's `next dev` adds to `AGENTS.md`; ops:8, the seeded demo dates (the daily job also moves them forward since batch 10.18); rehearsing the demo out loud with `docs/DEMO-SCRIPT.md` and reading the case study's "How I worked" (batch 9.3's last check); on the live site, an Event or Post photo (12.3), longer Posts, and tasting notes and drink links in the Menu Items.
- **On hold by the owner's choice:** real photos (2026-11-07), new features, and a PayMongo account (PayMongo paused sign-ups; ADR-0003, T-4).

## Always on

- **Monthly:** the check in `docs/workflow/WORKFLOW.md` section 4, step 8 (`docs/CONTEXT.md` section 9 names the commands). Last run: 2026-12-16. Next.js's security release of 2026-12-15 (5 high, 3 medium advisories) is patched to 16.5.2 in #152, and `npm audit` is at 0 with the dev-only minimatch and semver fixes. On 2026-12-28 a high advisory in `mysql2` (GHSA-f763-mv98-7rv9, up to 3.24.6), reached only through Prisma Studio's MySQL driver, failed the audit of every pull request, Dependabot's #163 too; an override pins `mysql2` to `^3.25.0` under `prisma`, as 14.1 did for `effect`. December so far: 10 merged pull requests (#148 to #157), none sent back with corrections, no reverts, 5 flaky-test rows filed (T-7, T-9, T-10, T-12, T-13).
- **Docs check** (`docs/workflow/PROMPTS.md`, "Checking the docs"; the questions in `docs/PROMPTS.md`): 2026-12-16, 9 full, 3 partial, 0 miss; the pull request that records it fixes its defects.
