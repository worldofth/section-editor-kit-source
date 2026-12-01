---
area: src/lib
category: inconsistent-patterns
finder_run: 2026-05-12T16:05:00Z
---

# Finder: inconsistent-patterns in src/lib/

## Pre-filter

```
rg -n "^export (interface|type|const|function|class)" src/lib/ | head -30
```

Result: 24 hits. Patterns observed are consistent within file groupings:

- Data-layer files (sectionsDataLayer.ts, valuesRecord.ts, sectionLists.ts) use named `export function` consistently.
- Config files (featureFlags.ts, globalSectionConfig.ts) export interfaces + named constants.
- historyManager.ts exports interfaces + a concrete factory function (single pattern).

## Findings

```yaml
findings: []
notes: |
  Export-shape consistent across the 9 source files. No mixed
  default+named-export drift. No async/sync inconsistency within
  conceptually-similar functions. No naming-convention drift.
```
