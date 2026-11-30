---
description: Run the quality gate - every check the project has, in order - stopping at the first failure.
---

# /check

If the root `package.json` has a `check` script, run `pnpm check` and report its result. Otherwise
run each check below in this order. Stop at the first non-zero exit and report it.

1. `pnpm -C client exec tsc --noEmit` - on failure print `FAILED: type check` and the errors, then stop.
2. `pnpm -C client exec eslint "src/**/*.ts*"` - on failure print `FAILED: lint` and the violations,
   then stop.
3. `pnpm -C client exec prettier --check "src/**/*.ts*"` - on failure print `FAILED: format` and the
   files, then stop.
4. Tests, if a test script exists in `client/package.json` or `server/package.json` - on failure print
   `FAILED: tests` with the failing test names and assertions, then stop.

If all pass, print `QUALITY GATE: CLEAN` followed by each check's name with a ✓.
