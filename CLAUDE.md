# To-do app

A to-do list app. A pnpm workspace with `client/` (React 19, Vite 6, strict TypeScript, CSS Modules,
Radix primitives, Storybook 9) and `server/` (json-server 0.17, CommonJS, data in `server/db.json`).
The task list and restrictions are in `README.md`.

## Commands

- `pnpm install` (repo root) - install dependencies
- `pnpm -C server dev` - run the API (port 3000, or `PORT=<port>`). It writes to `server/db.json`; to use another file,
  set `DB_FILE=<path>` (a temporary copy), or run `git checkout -- server/db.json` after manual runs.
- `pnpm -C client dev` - run the app; `pnpm -C client dev:storybook` - run Storybook on port 6006
- `pnpm -C client exec tsc --noEmit`, `pnpm -C client exec tsc --noEmit -p tsconfig.node.json` (config files), `pnpm -C client exec eslint "src/**/*.ts*"`,
  `pnpm -C client exec prettier --check "src/**/*.ts*"` - the individual checks (the `lint` and
  `format` scripts change files; these don't)
- `pnpm check:e2e` - type-checks (root `tsconfig.json`), lints (root `eslint.config.mjs`, the client rules) and
  prettier-checks `playwright.config.ts` and `e2e/`
- `pnpm check` - all of the above in order (`check:e2e` runs after the client type checks); must pass before a PR
  (the `/check` command runs it).
- `pnpm e2e` - runs the Playwright smoke test; not part of `pnpm check`

## Structure

```text
client/
  src/components/          provided presentational components, each with a .module.css next to it
  src/components/form/     Form, Input and a barrel index.ts
  src/components/stories/  Storybook stories (also form/stories/)
  src/App.tsx, main.tsx    app root and entry
  src/global.css           global styles, Radix colour variables
  .storybook/              Storybook config
server/
  server.js                json-server with custom middleware
  db.json                  the data file
```

## Conventions

- Spell names out (`navigation`, not `nav`); common terms like `id`, `url` and short-lived locals are fine.
- No `utils` / `helpers` dumping grounds. A helper with one caller lives in the file that uses it.
- Use the type system the language offers; don't silence the type checker or linter without a
  one-line reason.
- Do not modify the API (props) of the provided components.
- Do not use any component library (Material UI for example).
- Do not use Tailwind CSS.
- Consider the existing UI components as _pure components_ responsible only for the visual
  representation. Components responsible for the data fetching/manipulating as well as for the
  keeping of the state have to be implemented.
- Server calls live in one client API module, which owns the item type, and are used through hooks.
  Build cross-layer changes in order: server, then API module, then hook, then component.
- Examples to match: a component is `client/src/components/ListItem.tsx` with
  `ListItem.module.css`; a story is `client/src/components/stories/ListItem.stories.tsx`; a server
  middleware is in `server/server.js`. The first data hook and API module set that pattern.
- Named exports only (config files and Storybook `meta` defaults excepted).
- Strict TypeScript: no `any`, no `as` casts except `as const`, a server response cast inside the
  client API module, and partial mocks in tests, no `@ts-ignore` / `@ts-expect-error` without a
  one-line reason. New stories use `satisfies Meta<typeof X>`.
- Components stay presentational; server data and API calls live in hooks or containers.
- `useMemo` / `useCallback` only for measurably expensive work or memoized children.
- Styles are CSS Modules next to the component (`Foo.module.css`); globals in `src/global.css`;
  colours from the `@radix-ui/colors` variables.
- Stories use CSF3, sit in a `stories/` folder beside the components, and are visual only, with no
  play functions.

## Branches and commits

- Never commit or push to `main`. All work goes through PRs against `develop`.
- Branch, commit and PR title formats: `.claude/templates/git/`. Every commit for a task carries its
  ID (`B1: ...`); keep commits atomic.
- Never force-push, never skip hooks, never amend a pushed commit.

## Workflow

- One task, one branch in its own worktree, one PR.
- Read the closest existing example of what you're adding before writing it, and match its shape.
- Ask about blocking questions instead of guessing. Only an explicit approval starts the work.
- Merging is always mine. Nothing is ever pushed to `main` or `develop` directly.
- Report real results. Never say a check passed unless you ran it and saw it pass.
- Running the app: point it at temporary data, never the repo's real data files, and stop every
  process you started before you report. Never stop a process you didn't start.
- Single tasks run through `/work-on`: structural changes get a plan from the `architect` agent;
  the `implementer` builds; the `task-reviewer` reviews with `review-rules`, at most 3 rounds.
  Commit, push and PR only after my reply at each checkpoint.
- Sprints run through `/backlog`, `/plan-waves` and `/deliver`: one `wave-implementer` per issue,
  reviewed by the `wave-reviewer` with `review-rules`, at most 2 rounds. Wave-implementers commit, push
  their own task branch and open draft PRs without asking; comments on issues and PRs follow
  `/deliver`.

## Tests

- Tests sit next to the file they test, following the project's naming (`Foo.tsx` -> `Foo.test.tsx`,
  `server.js` -> `server.test.js`).
- New logic gets a test for the main path and at least one edge or failure case.
- Test behaviour through the public interface, not implementation details.
- Layers:
  - unit (Vitest): pure logic, such as sorting and counting items;
  - integration (Vitest, jsdom, Testing Library, MSW): hooks and screens, including user
    interactions, through roles, labels and text, with the network mocked by MSW;
  - server (Vitest, supertest): endpoints tested in-process against a temporary copy of `db.json`,
    never the real file;
  - story: visual states only, no play functions.
- Run them with `pnpm -C client test` and `pnpm -C server test` (one run, no watch); `pnpm check` runs both.
- jsdom doesn't apply CSS, so purely visual states (hover, focus styling, layout) are shown in
  stories and checked by eye, not asserted in unit tests.
- Per feature: one test for the main success case and one for failure or an edge case. No snapshots,
  no tests of internal calls, no coverage targets.
- Never weaken, skip or delete a test to make it pass.

## Size

- The smallest change that fully solves the issue. No refactors outside it; list them as follow-ups.
- Aim for files around 100-150 lines.
- No code file (source, tests and styles alike) over 300 lines. Split it by responsibility. If
  there's a good reason to keep it whole (a list, a generated table), put a `large-file: <reason>`
  comment on its first line (`//`, or `/* ... */` in CSS), and repeat the reason in the PR.
  A hook blocks commits and PRs that break this.

## Writing

- Docs, comments and PR text are short, plain and written for the team working on this product.
- Write about the product, not about how the work was organised.
