# Commit messages

```
<ID>: <description>
```

- **ID**: the task ID (`B1`, `F2`, `UI3`, `S1`, ...). Every commit that solves a task, fully or
  partly, carries it. Several IDs are separated by commas: `F5, S1: ...`.
- **Without an ID**: `<type>: <description>`, with type `chore`, `doc`, `ci`, `feat` or `fix`.
- **Description**: sentence case, no trailing period, at most 72 characters, describing the change at
  the feature level rather than listing files.
- **Body** (optional): a blank line, then why the change was made, wrapped at 100 characters.
- Atomic commits: one logical change per commit.

```
B2: Keep the footer at the bottom of the layout

The layout used a fixed minimum height without stretching its content,
so the footer floated up when the list was short.
```

Don'ts:
- Don't stage with `git add -A` or `git add .`; name the files.
- Don't skip hooks with `--no-verify`.
- Don't amend a commit that's already pushed.
