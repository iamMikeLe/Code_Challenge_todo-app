# Branch names

```
<type>/<ID>-<short-description>
```

| Type | Use for |
|---|---|
| `feat/` | new user-visible behaviour |
| `fix/` | bug fixes |
| `chore/` | tooling, dependencies, refactors, test-only changes |
| `doc/` | documentation only |
| `ci/` | pipeline and workflow changes |

- Lowercase kebab-case, about 50 characters at most. The ID is the task ID from `README.md`
  (`b1`, `f2`, `s1`) or the issue's ID, lowercased.
- Descriptive: `fix/b1-list-alignment`, `feat/f2-load-items`, not `fix/bug`.
- Leave out the ID when there is none.
- Keep the type in line with the change.

Never force-push a shared branch, and never push to `main` or `develop` directly.
