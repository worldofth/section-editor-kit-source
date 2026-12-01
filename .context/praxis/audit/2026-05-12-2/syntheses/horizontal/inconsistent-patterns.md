# Horizontal Synthesis: inconsistent-patterns

Category: inconsistent-patterns
Cross-cutting areas: react-editor-fields, react-editor-core
Audit: 2026-05-12-2
Phase: 6 (horizontal synthesis)

## Per-area results

### react-editor-fields
Vertical synthesis: clean. Google Maps error-handling consistent across AddressField, LocationField, MapField. React.lazy .then() chains are required by the React.lazy API, not a stylistic choice.

### react-editor-core
Vertical synthesis: clean. apiFetch with `parse: false` in RowActions.tsx is justified by the HTTP 204 No Content response shape (DELETE operation) — structurally different from JSON-returning calls.

## Cross-area pattern

Both areas raised potential inconsistency candidates during the finder phase, but both were resolved with justification:
1. The React.lazy .then() pattern is required by the API — cannot be inconsistent
2. The parse:false apiFetch pattern is tied to HTTP response shape — the structural difference between operations makes them non-equivalent contexts

The common thread: both areas contain patterns that *look* inconsistent on surface scan but are justified by distinct operational requirements. No genuine inconsistency was found in either.

## Synthesis

No inconsistent-patterns findings across the React codebase. The patterns in use are either required by their respective APIs or justified by structurally different operation types.

```yaml
category: inconsistent-patterns
areas_checked: [react-editor-fields, react-editor-core]
findings_count: 0
findings: []
cross_area_signal: clean
```
