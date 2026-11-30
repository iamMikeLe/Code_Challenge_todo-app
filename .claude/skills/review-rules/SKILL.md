---
name: review-rules
description: The project's code review rules. Checks a diff rule by rule and ends with REVIEW_RESULT CLEAN or ISSUES_FOUND. Used by the task-reviewer agent; also use when asked to "review my changes".
---

# Review rules

Check every rule against the changed code only. Report real violations in the diff, with file and
line. No general advice.

## Architecture

- **`arch.component-api`** - The props of the provided components (Checkbox, Container, Footer,
  Header, Layout, List, ListItem, Form, Input in `client/src/components/`) are unchanged
  (README: "Do not modify the API (props) of the provided components.").
- **`arch.no-component-library`** - No UI component library is added to `package.json`. The Radix
  primitives already there are fine.
- **`arch.no-tailwind`** - No Tailwind dependency, config or classes.
- **`arch.presentational`** - The provided components get no data fetching or state; that lives in
  new containers or hooks.
- **`arch.api-module`** - `fetch` and other server calls appear only in the client API module, never
  in components.
- **`arch.api-cast`** - A server response is cast to a type only inside the client API module, which
  owns the item type. A cast of server data anywhere else is a violation.
- **`arch.item-shape`** - A change to the item's fields updates `server/db.json`, the server and the
  client item type in the same PR.

## Code quality

- **`code.no-suppressions`** - No new type-checker or linter suppression without a one-line reason.
- **`code.file-size`** - No changed code file is over 300 lines unless its first line has a
  `large-file: <reason>` comment and the PR repeats the reason. A reason that doesn't hold up (the file
  has separable responsibilities) is a violation.
- **`code.full-names`** - New names are spelled out. Common terms (`id`, `url`) and short-lived
  locals (`e`, `i`) are fine.
- **`code.no-dumping-ground`** - No new `utils` / `helpers` file unless it groups related helpers used
  in two or more places.
- **`code.no-dead-code`** - No commented-out code, unused exports or leftover debug logging.
- **`code.scope`** - Nothing beyond the issue: no extra features, options or unrelated refactors.

## Tests

- **`test.new-code-tested`** - New source files with logic have a test next to them covering the main
  path and one edge or failure case. Barrel files and type-only files are exempt.
- **`test.behaviour`** - Tests go through the public interface, not implementation details.
- **`test.existing-not-broken`** - The change doesn't quietly invalidate existing tests (a removed test
  id, a renamed label an assertion checks, a schema a fixture no longer fits).
- **`test.not-weakened`** - No test is deleted, skipped or loosened to make it pass.

## TypeScript

- **`ts.no-any`** - No `any`. Use `unknown`, a generic or a real type.
- **`ts.no-casts`** - No `as` casts. `as unknown as X` in production code is always a violation.
  Allowed: `as const`; a narrowing the compiler can't follow, with a one-line comment; a partial mock
  cast in a test file; a server response cast inside the API module (`arch.api-cast`). `@ts-ignore`
  and `@ts-expect-error` need a one-line reason.
- **`ts.named-exports`** - No default exports, except config files and Storybook `meta`.

## React

- **`react.no-needless-memo`** - No `useMemo` / `useCallback` around cheap values.
- **`react.presentational`** - Presentational components don't fetch data or hold server state.
- **`react.story`** - A new or visibly changed component has a story (CSF3, visual only, no play
  function).
- **`react.test-queries`** - Component tests query by role, label or text, not by class names or
  test ids when a role would do.

## Accessibility

- **`a11y.names`** - Icon-only buttons have accessible names; inputs are labelled.
- **`a11y.keyboard`** - Everything clickable works with the keyboard, with a visible focus state.

## Output

One line per rule, in the order above:

- `[PASS] rule-id`
- `[FAIL] rule-id - path/to/file:42 what is wrong and what to do instead`
- `[SKIP] rule-id - reason` (only when the diff has no code this rule applies to)

Every rule gets a line. Then exactly one final line:

- `REVIEW_RESULT: CLEAN` when there is no `[FAIL]`
- `REVIEW_RESULT: ISSUES_FOUND` otherwise
