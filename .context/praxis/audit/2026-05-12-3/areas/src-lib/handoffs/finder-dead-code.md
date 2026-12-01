---
area: src/lib
category: dead-code
finder_run: 2026-05-12T16:05:00Z
---

# Finder: dead-code in src/lib/

## Pre-filter

```
npx ts-prune --project tsconfig.json | rg '^src/lib/'
```

Result: 0 hits. All exports from `src/lib/` are consumed elsewhere in the codebase.

## Findings

```yaml
findings: []
notes: |
  Pre-filter (ts-prune) returned 0 candidate dead exports under src/lib/.
  Spot-checked utils.ts (cn), featureFlags.ts (FeatureFlags), valuesRecord.ts
  (multiple exports) — all have downstream importers via `rg "from '@/lib/X'"`.
```
