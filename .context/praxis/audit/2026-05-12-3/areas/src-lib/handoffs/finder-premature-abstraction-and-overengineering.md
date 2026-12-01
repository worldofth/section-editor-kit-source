---
area: src/lib
category: premature-abstraction-and-overengineering
finder_run: 2026-05-12T16:05:00Z
---

# Finder: premature-abstraction-and-overengineering in src/lib/

## Pre-filter

ts-morph AST query not run (tooling fallback). Manual grep fallback used:
- `rg -n "^export (interface|type|class)" src/lib/` — returns plain interfaces, no over-abstracted factories.
- No `*Factory`, `*Builder`, generic-with-one-impl patterns observed in source files of significant size.

## Findings

```yaml
findings: []
notes: |
  Sampled historyManager.ts (HistoryManager interface; concrete factory
  createHistoryManager — one impl, but the interface defines a public contract
  consumed across the codebase, not gratuitous indirection). sectionsDataLayer.ts
  exports concrete functions, not abstract classes. No factory-of-one, no
  generic-with-one-impl pattern surfaced at the sample scope.
```
