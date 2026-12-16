# Hoshikopi

What applies to Claude Code only; `docs/workflow/WORKFLOW.md` (how we work, from Hoshiflow, the owner's workflow kit) and `docs/CONTEXT.md` (this project) are imported below.

@AGENTS.md
@docs/workflow/WORKFLOW.md
@docs/CONTEXT.md

## Working as Claude

- Which skill fits a job: `docs/08-TOOLING.md` section 1. Any UI work runs `design-taste-frontend` first; money, Capacity, Prep Time, Stars, Order Status and webhooks are built with `tdd`.
- Look at a visible change in the running app, not only in tests (the `run` skill starts it and takes screenshots), in both palettes.
- The review pass before a pull request (`docs/workflow/WORKFLOW.md` section 4, step 13) is the `code-review` skill with the branch as its target, plus `security-review` for sign-in, checkout, payments, webhooks and settings.
- Editing `CLAUDE.md`, `AGENTS.md` or `docs/CONTEXT.md`: the `writing-for-agents` skill.
