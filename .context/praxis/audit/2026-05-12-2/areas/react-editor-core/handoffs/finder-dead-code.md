# Finder: react-editor-core / dead-code

Area: react-editor-core
Category: dead-code
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Command 1 (ts-prune):** `npx ts-prune --project tsconfig.json`
ts-prune produced no output for `src/` area (excluding fields subdirectory). Zero candidates.

**Command 2 (tsc --noUnusedLocals):** `npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json`
No unused locals or parameters reported outside `src/components/fields/`.

## Judgment pass

ts-prune returned zero candidates across the `src/` area (excluding fields). The TypeScript compiler with `--noUnusedLocals --noUnusedParameters` also returned zero candidates. 

Sampled exports from high-churn files:
- `sectionsDataLayer.ts`: `reconcileSections`, `reconcileValues`, `COMPOUND_OBJECT_TYPES`, `COMPOUND_ARRAY_TYPES`, `MULTI_VALUE_ARRAY_TYPES` — all have verified callers via rg (FieldRenderer.tsx, main.tsx, App.tsx).
- `src/types/index.ts`: type exports used throughout the codebase.
- `src/admin/global-sections-list/index.tsx`: entry point file, not subject to dead-export concern.

```yaml
findings: []
notes: >
  ts-prune returned zero candidates for src/ (excluding src/components/fields/).
  tsc --noUnusedLocals returned zero candidates in this area.
  Key exports in sectionsDataLayer.ts, contexts/, and types/ all have
  verified callers. No dead exports confirmed.
```
