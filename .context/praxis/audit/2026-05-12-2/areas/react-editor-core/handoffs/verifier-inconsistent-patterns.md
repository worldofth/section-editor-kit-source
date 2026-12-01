# Verifier: react-editor-core / inconsistent-patterns

Area: react-editor-core
Category: inconsistent-patterns
Audit: 2026-05-12-2
Phase: 4 (verifier pass)

## Finder summary

Finder reported `findings: []`. parse:false vs standard apiFetch usage justified by different operation requirements (delete with no-content response vs standard CRUD).

## Verification

Empty-findings pass: No findings to verify.

Spot-check: RowActions.tsx uses `parse: false` specifically because the delete endpoint returns a 204 No Content — apiFetch would reject the empty body without this flag. Standard apiFetch calls in other places handle JSON responses. These are structurally different contexts, not an inconsistency.

```yaml
findings: []
verdict: verified
notes: >
  Finder reported no inconsistent-pattern candidates. parse:false
  usage is justified by the operation's HTTP response shape (204 No
  Content). Not equivalent context to standard JSON-returning calls.
```
