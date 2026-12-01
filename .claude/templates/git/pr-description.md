# PR descriptions

```markdown
## Summary
- What changed and why (2-5 bullets)
- Modules touched
- Migration or breaking-change notes, if any
- Closes #<issue>

## How to test
1. <step> - expected: <result>
2. <step> - expected: <result>
Edge cases: <...>
Keyboard and accessibility (UI changes): <...>

## Large files
None. (Or: each code file over 300 lines and why it stays whole.)

## Checklist
### Errors
- [ ] A failure shows the user a clear message
- [ ] A failure leaves data consistent (no partial writes)

### UI (if the change has one)
- [ ] Works at narrow widths; no overflowing text
- [ ] Works with the keyboard, with visible focus

### Product
- [ ] The change survives a reload (persisted on the server)
- [ ] Footer counts match the list

## Follow-ups
- <anything deliberately left out>
```

Tick every item you have checked. An item that doesn't apply is ticked as `[x] N/A: <reason>`.
Never leave an item unticked.
