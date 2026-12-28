# Tooling: skills, agents and libraries

> **In plain words:** This document says which tool fits which job on Hoshikopi: the Claude Code skills, how to use helper agents, which ports the local servers use, why each library is installed, and the facts about the two computers the project is built on.
>
> **Who should read it:** a developer or AI assistant starting a session; anyone adding a library or checking which computer they are on.
> **Last checked:** 2026-12-16.

## Contents

1. [Claude Code skills](#1-claude-code-skills)
2. [Subagents](#2-subagents)
3. [Ports and servers](#3-ports-and-servers)
4. [Libraries](#4-libraries)
5. [Machine facts](#5-machine-facts)
6. [Prompts that work](#6-prompts-that-work)

## 1. Claude Code skills

Claude Code is the AI coding assistant used to build Hoshikopi. A skill is a packaged set of instructions it follows for one kind of job. Pick the skill by the job in the first column.

| Job | Skill | Notes |
| --- | --- | --- |
| Money, Capacity, Prep Time, Stars, Order Status, webhooks | `tdd` | Test first, red then green, against the real test database |
| Comparing build approaches (batch 1.1) or trying a tricky screen | `prototype` with `design-taste-frontend` | Throwaway; the pick goes into an ADR |
| Any visible UI | `design-taste-frontend`, then `ui-ux-pro-max` for a review | Read [`docs/05-DESIGN-SYSTEM.md`](05-DESIGN-SYSTEM.md) first |
| Motion, the Star Card fill, View Transitions | `apple-design` | CSS first; reduced motion always |
| Starting the app, screenshots at 375, 768, 1280 px | `run` | Look at it before calling a batch done |
| A bug with an unknown cause | `diagnosing-bugs` | Reproduce, measure, then fix |
| The review pass, before a pull request opens | `code-review` on the branch, then `simplify` | Plus `security-review` for the changes `docs/workflow/WORKFLOW.md` section 4, step 13 lists |
| A new domain word or a decision | `domain-modeling` | Updates [`GLOSSARY.md`](../GLOSSARY.md) or adds an ADR |
| Researching a library or a rule | `research` | Writes to `docs/research/` with sources |
| Stress-testing a plan with the owner | `grilling` | Before a phase with open questions |
| Walking the owner through account setup (Neon, Vercel, PayMongo, Resend, Google) | `wizard` | Steps only a person can do |
| Reports charts (Phase 6) | `dataviz` | One palette, accessible colours |
| Editing `CLAUDE.md` or these docs for agents | `writing-for-agents` | Keep pointers sharp, files short |

## 2. Subagents

A subagent is a second Claude Code helper started for one task while the main session goes on. The rules that keep helpers from getting in each other's way are in `docs/workflow/WORKFLOW.md` section 4, step 11 ("Subagents").

Good uses: independent research, a read-only code or security review, a keyboard-only accessibility check against a production build on its own port.

## 3. Ports and servers

A port is a numbered door on the computer that a server listens on; `localhost:3000` means port 3000 on this computer. Each kind of server has its own port so they never collide.

| Port | Use |
| --- | --- |
| 3000 | `npm run dev` |
| 3104 | Playwright (production build). Not 3100: the owner's other projects serve their browser tests there, and a run here once tested another app |
| 3300, 3400 | Ad-hoc production servers for reviews and Lighthouse runs; they serve `.next`, which `npm run test:e2e` rebuilds, so stop them before an e2e run |
| 5434 | Docker Postgres (`hoshikopi-db`) |

Stop every server you start. On Windows a server started through `npx` can outlive its shell. Check with `Get-NetTCPConnection -LocalPort <port>` and stop only the process whose command line matches.

## 4. Libraries

A library is code written by others that the project installs from npm; `package.json` lists them. This table says why each one is there and in which phase it arrived.

| Library | Why | Phase |
| --- | --- | --- |
| `next`, `react`, `react-dom` | The app | 0 |
| `tailwindcss`, `@tailwindcss/turbopack` | Styling with tokens | 0 |
| `@prisma/client`, `prisma`, `@prisma/adapter-pg`, `pg` | Database access and migrations | 0 |
| `dotenv`, `tsx` | Prisma, the seed and the test setup read `.env` files; `tsx` runs the seed and the e2e reset | 0 |
| `better-auth` | Sessions, email link, Google, roles | 0 |
| `zod` | Parsing every input at the edge | 0 |
| `@phosphor-icons/react` | Icons | 0 |
| `vitest`, `@playwright/test`, `@axe-core/playwright` | Tests | 0 |
| `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`, `typescript`, `@types/*` | Quality gates in `npm run qa` | 0 |
| `react-markdown` | The cafe's space, directions and story; Events and Posts | 1 |
| (none) | Emails go to Resend's REST API with `fetch`, like PayMongo; no SDK | 2 |
| `@better-auth/utils`, `uqr` | Staff Second Factor: TOTP codes and the setup QR code (ADR 0014) | 5 |
| `@vercel/blob` | Menu photos on Vercel | 5 |
| `sharp` | Re-encodes uploaded menu photos without their metadata (EXIF can hold a location; batch 10.13, audit ops:15) | 10 |

Add a library only when the platform and installed packages cannot do the job, and say why in the batch or an ADR. No component or animation library: native elements and CSS ([ADR 0011](adr/0011-native-elements-and-css.md)). No PayMongo SDK: its REST API is called with `fetch`.

## 5. Machine facts

The owner works on two PCs, both with PowerShell and Git Bash, the project at `C:\Users\cjose\Documents\Projects\Personal\Hoshikopi`. The versions differ slightly, so check `node -v` and `gh auth status` at the start of a session to know which one you are on. `gh` is GitHub's command-line tool, used to open pull requests.

| | Windows 11 Home Single Language (checked 2026-11-17) | Windows 10 Pro (checked 2026-11-07) |
| --- | --- | --- |
| Node, npm | 26.14.0, 11.21.3 (2026-12-28) | 26 (the owner, 2026-12-28; exact versions not recorded), [ADR 0016](adr/0016-node-26.md) |
| Git | 2.55.0.windows.3 | not recorded |
| Docker Desktop | 29.8.2 | 29.8.2 |
| Chrome (Lighthouse uses it) | 157.0.8103.51 | 156.0.8078.80 |
| `gh` | 2.101.0, signed in (`gh auth status`, 2026-11-17) | 2.101, signed in |

- The Windows 11 column was checked on 2026-11-17 with `node -v`, `npm -v`, `git --version`, `docker --version`, `gh --version` and `gh auth status`, and Chrome's file version; Node and npm again on 2026-12-28. The Windows 10 column was not checked again.
- Node 26 on a PC: run the LTS installer (26.x) from https://nodejs.org/en/download, then open a new terminal; `node -v` prints `v26.` and more. On the Windows 11 PC, `C:\Program Files\nodejs` comes first in `PATH`, ahead of an older winget copy of Node 24.18.0.
- Docker Desktop is installed but not always running; start it before database work. Playwright's Chromium is installed.
- Each PC has its own `.env.local`, `.env.test` and local databases (git-ignored), so local data differs between them.
- GitHub: `origin` is https://github.com/xtiannjose/Hoshikopi, the project's only copy. Push and open pull requests only when the user asks; the user merges them.

## 6. Prompts that work

These are prompts to paste into Claude Code. They follow the working rules in `docs/workflow/WORKFLOW.md` and `docs/CONTEXT.md`.

Start of a session:

> Read docs/ROADMAP.md, its Now block, and take the next piece of work it names, following `docs/workflow/WORKFLOW.md` and `docs/CONTEXT.md`. (More ready prompts: `docs/workflow/PROMPTS.md`.)

Before a pull request opens:

> Run the review pass on this branch (docs/workflow/WORKFLOW.md section 4, step 13), fix what is confirmed, run qa:full, then summarise what changed for me in plain words.

## Where to go next

- Getting the site running: [docs/06-SETUP.md](06-SETUP.md).
- Every other document, and the coding words explained: the [docs map](README.md).
