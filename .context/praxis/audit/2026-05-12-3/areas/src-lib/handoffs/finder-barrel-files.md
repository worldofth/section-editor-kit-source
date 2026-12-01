---
area: src/lib
category: barrel-files
finder_run: 2026-05-12T16:05:00Z
---

# Finder: barrel-files in src/lib/

## Pre-filter

```
rg --files -g '**/index.{ts,tsx}' src/lib/
```

Result: 0 hits. No `index.ts` or `index.tsx` files exist in `src/lib/`.

## Findings

```yaml
findings: []
notes: |
  Pre-filter returned 0 candidate files. src/lib/ has no barrel files
  (no index.ts/index.tsx). All imports use direct module paths per the
  project's "no barrel exports" convention (CLAUDE.md memory).
```
