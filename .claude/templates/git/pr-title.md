# PR titles

Same format as commit messages:

```
<ID>: <description>
```

The repo merges by squash only: the PR title becomes the commit on `develop`, so a vague title stays
in the history for good. A PR covering several task IDs names them all in its title, because the
squash keeps only the title.

Examples:

```
F2: Load todo items from the server
F5, S1: Mark an item done through the done endpoint
B1: Align the content of a non-empty list
chore: Add the quality gate script
ci: Run the quality gate on pull requests
```
