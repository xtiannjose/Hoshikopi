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

## Agents

1. At most 4 agents in parallel, and at most 2 review agents per batch.
2. Give each agent a written brief: the goal, the files it may write, what it must not touch, what to return.
3. Split work so two agents never write the same file.
4. Read what an agent wrote before relying on it; its summary is a claim, not proof.
