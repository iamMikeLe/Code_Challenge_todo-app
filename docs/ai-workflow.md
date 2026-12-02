# How the work moved: AI workflow

The app was built with Claude Code. I directed it: I wrote the rules, approved every plan, reviewed every PR and did every merge. The AI wrote issues, code, tests and first reviews.

Diagrams of both workflows, step by step, from the workflow template this repo was set up from: [Claude Workflows](https://claude.ai/artifact/5KpaA1B957JdkhiM3x4EBw).

## From task list to merged PR

1. **Setup.** `/setup-claude` filled in `CLAUDE.md`, the review rules, agents, commands and the git templates ([PR #1](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/1)).
2. **Backlog.** `/backlog` turned the task list into GitHub issues, each with acceptance criteria, tests and an estimate, and added cleanup issues and a bug triage. It stops for approval before creating anything.
3. **Waves.** `/plan-waves` grouped the issues into waves that can run in parallel without touching the same files, pinned the plan as an issue and created one milestone per wave. It also stops for approval.
4. **Delivery.** `/deliver` runs a wave: one `wave-implementer` per issue, each in its own worktree. It writes the failing tests first, then the smallest code that passes, runs the check and opens a draft PR. A `wave-reviewer` then checks the PR against the issue and the `review-rules` skill, at most 2 rounds.

   ![Claude Code with the worktrees panel on the left and /deliver 2 starting six wave-implementer agents](images/wave-2-start.png)
   *Wave 2 starting: /deliver launches six implementers in parallel, each in its own git worktree (left).*

   ![Claude Code showing the Wave 2 summary table of six reviewed PRs, what came up and the open decisions](images/wave-2-ready.png)
   *Wave 2 ready: every PR reviewed, with the summary table, what came up, and the decisions left to me.*

5. **Single tasks.** `/work-on` takes one task: the `architect` plans structural changes, the `implementer` builds, the `task-reviewer` reviews, at most 3 rounds. Commits and pushes wait for my reply.
6. **Direction comments.** A "Direction" comment on a PR is an instruction I gave the implementer, posted word for word.
7. **Human review and merge.** I read every PR, ask for changes and merge. Nothing is pushed to `main` or `develop` directly.

## Agents and checks

- Agents: `architect` (plans), `implementer` and `wave-implementer` (build), `task-reviewer` and `wave-reviewer` (review). Commands: `/backlog`, `/plan-waves`, `/deliver`, `/work-on`, `/check`, `/review`, `/reload`.
- `pnpm check` is the quality gate: type check, lint, format check, client and server tests. It must pass before a PR. CI runs it on every PR, and runs the Playwright test (`pnpm e2e`) as a second job.
- Every commit and PR carries its task ID, and every PR uses the same description template with a checklist.

## What I checked myself

The reviewer agents and CI check correctness against the issue and the rules. I checked what they can't: how it looks and feels in the browser and Storybook (alignment, hover, long labels, error states with the server stopped), and I read each PR for scope and design.

## Time spent

| Step | Minutes | Estimate |
|---|---|---|
| Project setup, estimation, analysis, breakdown | 62 | |
| Wave 0: checks, CI, test tooling | 33 | 1 h 40 min |
| Wave 1: load items, Button, input, list alignment | 69 | 55 min |
| Wave 2: add item, actions alignment, done endpoint, footer, config, PR checklist | 32 | 1 h 15 min |
| Wave 3: edit item, hover actions, add button, footer position | 44 | 55 min |
| Wave 4: complete and delete, long lists | 27 | 55 min |
| Wave 5: sort and count, focus, Layout stories | 33 | 45 min + 20 min |
| Wave 6: toggle error, hover story, E2E test, E2E check, docs | 57 | 1 h 15 min |

That is about 5 h 57 min (356.5 min) of active time, with breaks removed.

## Where I corrected the AI

### Setup (/setup-claude, PR [#1](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/1))
- It named cleanup issues (CHORE-TESTS, CHORE-CHECK) before they existed; removed them and the ordering rule built on one. The backlog creates those issues.
- Replaced `arch.validate-input` (type guards on every server response) with `arch.api-cast`: the only allowed cast of a server response is inside the client API module. Same safety boundary, much less code.
- Stories are visual only, with no play functions; interactions are tested with Testing Library in jsdom. One test approach instead of two.
- Kept the time limit and "document key decisions" out of CLAUDE.md: they're about the deliverable, not the code.
- In the PR: the project line described the assignment instead of the product; rewrote it.
- In the PR: CLAUDE.md banned all `as` casts while review-rules allowed one in the API module; made them agree, so an agent doesn't get contradicting rules.

### Backlog (/backlog, issues [#2](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/2)–[#28](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/28))
- Asked for the server's data file to be configurable (CHORE-TESTS [#5](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/5)), so tests and parallel agents' dev servers use a temporary copy instead of the real db.json.
- Moved the CLAUDE.md update ("pnpm check doesn't exist yet") into CHORE-CHECK [#3](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/3), the issue that creates the command, so the rules are never stale.
- F7 [#17](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/17) sorting and F8 [#18](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/18) counting became pure functions in their own files with unit tests, instead of logic inside the data hook; F8 no longer waits on F1, so both can run in parallel with other features.
- DOC [#28](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/28): README for the product plus docs/ai-workflow.md, instead of a separate SOLUTION.md.
- F3 [#13](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/13) / F4 [#14](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/14): approved keeping the show/hide state inside Header and ListItem, since their props can't change.
- S1 [#26](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/26) / F5 [#15](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/15): went with isDone and clearing finishedAt on undo, pending the client's answer.
- F5 [#15](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/15): first kept the rollback without an error message (scope); later added "Could not update the item." on a failed toggle, so every failed action tells the user (FIX-3 [#56](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/56)).

### Waves
- CHORE-CHECK (PR [#30](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/30)): the PR title had no task ID, so the squash commit on develop wouldn't have one (README asks for IDs in commits); told the agent to retitle it and remove the now-unused @storybook/react in the same PR.
- The Direction comments (Tells) on the PRs show the other corrections made during the waves: F9 ([#36](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/36)), PROC ([#45](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/45)), B2 ([#48](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/48), rule moved to Layout), F4 ([#49](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/49), edit form alignment), and the follow-up triages (CHORE-CONFIG [#37](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/37), A11Y [#52](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/52)).
- CHORE-TESTS (PR [#32](https://github.com/iamMikeLe/Code_Challenge_todo-app/pull/32)): asked for a configurable PORT so parallel agents' dev servers don't collide.
- Wave 6: revisited F5's silent rollback and added FIX-3 ([#56](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/56)) so every failed action shows a message; cut E2E ([#27](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/27)) to one happy path on temporary data and free ports, and made DOC wait for it; turned two E2E review suggestions into FIX-4 ([#60](https://github.com/iamMikeLe/Code_Challenge_todo-app/issues/60)) (pnpm check covers e2e/, rows found by role); kept long labels wrapping and listed truncation as a possible improvement.
