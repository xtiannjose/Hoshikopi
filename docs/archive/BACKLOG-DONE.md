# Backlog: done and dropped

| ID | Item | When | Status |
| --- | --- | --- | --- |
| T-7 | A flaky test (`docs/workflow/WORKFLOW.md` section 2, rule 10): on the slower of the two PCs, full Vitest runs timed out at the default 5 s in database tests that place several Orders (`tests/db/reports.test.ts`, `rewards.test.ts`, `cart.test.ts`, `refunds.test.ts` and `stars.test.ts`; 10, then 5 failures in two runs of `main` on 2026-12-16; with a 30 s timeout the five files passed, 57 of 57). `vitest.config.mts` now gives each test 15 s | 2026-12-16 | Done |