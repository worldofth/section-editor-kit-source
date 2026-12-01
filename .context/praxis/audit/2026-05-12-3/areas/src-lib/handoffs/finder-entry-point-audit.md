---
area: src/lib
category: entry-point-audit
finder_run: 2026-05-12T16:05:00Z
---

# Finder: entry-point-audit in src/lib/

## Pre-filter

`none` (read-checkable). Public APIs in src/lib/ are the exported functions/interfaces consumed by hooks/contexts/components.

## Findings

```yaml
findings: []
notes: |
  src/lib/ is a utility/data-layer module, not a runtime entry point
  (no HTTP handlers, no CLI bins, no event handlers). The "entry points"
  here are exported functions whose contracts are explicit via TypeScript
  types (e.g., reconcileSections, validateConfig, createHistoryManager).
  Type-check PASSES, so contract drift would be caught at compile.
  Per the Do-NOT-flag list in entry-point-audit.md: internal helper
  functions and integration-tested entry points are out of scope.
  Validation in validateConfig.ts is comprehensive (throws ValidationError
  with specific messages on schema violations).
```
