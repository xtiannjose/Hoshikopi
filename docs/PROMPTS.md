# Prompts: this project's part

The ready prompts, group mode and the review steps are in `docs/workflow/PROMPTS.md`. This file holds what is this project's own.

## Checking the docs

1. Session start: where does the project stand, and what is the next piece of work?
2. The owner says "Read docs/specs/<spec>.md and do Group T-<NN>": the steps, what needs the owner's yes, and when you commit and push.
3. Change a Menu Item's copy or the cafe's hours text: which files, and which checks, and how does the change reach the demo?
4. An Order can move from Ready back to Preparing. A test or the architecture doc rules it out: which process, and where does the fix go?
5. You want to add a date-picker library to checkout. What do you do?
6. A merged pull request with a migration broke the demo. What do you do, in order, and what about the migration?
7. You want to change ADR 0009 (polling) to server-sent events.
8. What must happen before a pull request opens, and what goes in its body?
9. Where do secrets go, and which settings does this project need on this computer?
10. A Playwright check fails on one PC but not the other. How do you debug it?
11. Where are the framework's docs, and which rules break money, Order Status or payments most?
12. How many agents may run in parallel, and what are the rules for them?

## The review's search

Step 4 of "Reviewing a group" (`docs/workflow/PROMPTS.md`): every line a test file lost.

```bash
git diff $base -- 'src/**/*.test.ts' 'src/**/*.test.tsx' 'tests/**/*.ts' | grep -E '^-\s*(expect|it\(|test\(|describe\()'
```

Then the changed lines, searched for the usual AI mistakes. Each hit gets a look; many are fine:

```bash
git diff $base -U0 -- '*.ts' '*.tsx' '*.mts' '*.mjs' '*.prisma' | grep -E '^\+\+\+ b/|^\+.*((:|as) any\b|<any>|@ts-(ignore|expect-error|nocheck)|eslint-disable|\.(skip|only)\(|TODO|FIXME|catch|[]a-zA-Z0-9_)]!([.,;)]|$)|Date\.now\(|new Date\(|Math\.random\(|toFixed\(|parseFloat\(|status:|"use client"|dangerouslySetInnerHTML|console\.|@relation|DROP|RENAME)'
```

| Hit | Why it matters here |
| --- | --- |
| `any`, `@ts-ignore`, `eslint-disable`, a `!` after a value | Hides an error from the type check or lint |
| `.skip`, `.only` | A check that no longer runs |
| `TODO`, `FIXME` | Deferred work is a row in `docs/BACKLOG.md` (`docs/workflow/WORKFLOW.md` section 1) |
| `catch` | An error caught and only logged, or a payment or Order failure swallowed |
| `Date.now(`, `new Date(` | "Now" comes only from `src/lib/clock.ts`, and a prerendered page may not read the clock |
| `Math.random(` | A prerendered page may not call it while it renders |
| `toFixed(`, `parseFloat(` | Money is integer centavos, formatted only through `src/lib/money.ts` (ADR 0002) |
| `status:` | An Order Status changed outside `transition()` |
| `"use client"` | Only leaf components with state or browser APIs |
| `dangerouslySetInnerHTML` | Inline content the Content-Security-Policy (ADR 0013) and the axe checks must still pass |
| `console.` | Leftover debugging; a real server error is a `console.error` with its `[area]` prefix, and never carries a customer's details |
| `@relation`, `DROP`, `RENAME` | A migration must work with the previous build: add first, drop or rename later (`docs/CONTEXT.md` section 3) |
