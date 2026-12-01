# Finder Handoff — dead-code — src-lib

audit: 2026-06-11-1
area: src-lib
area_path: src/lib/
category: dead-code
finder_date: 2026-06-11

## Pre-filter Results

### Command 1 — ts-prune

```
npx ts-prune --project tsconfig.json
```

Result: no output, exit 0. ts-prune is available (via npx) and completed successfully but reported zero unused exports across the full project. No src/lib/ candidates produced.

### Command 2 — tsc --noUnusedLocals --noUnusedParameters

```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Result: no output, exit 0. Zero unused local variables or parameters reported.

Note: the project's `tsconfig.app.json` already enables `"noUnusedLocals": true` and `"noUnusedParameters": true` as permanent compiler options, and the baseline type-check (which uses these settings) is also clean. The audit-only invocation with explicit flags is therefore redundant but was run for completeness; the result is consistent with the baseline.

## Findings

```yaml
findings: []
notes: >
  Both deterministic pre-filters returned zero candidates.
  ts-prune (npx, exit 0) produced no output — no exported symbols in src/lib/
  are unused across the TypeScript module graph.
  tsc --noUnusedLocals --noUnusedParameters (exit 0) produced no output — no
  unused local variables or parameters exist in src/lib/.
  The project's tsconfig.app.json already enforces noUnusedLocals and
  noUnusedParameters as permanent compile-time constraints, so the codebase
  is structurally protected against dead locals accumulating silently.
  No manual judgment pass was performed; the pre-filter is empty and
  fabricating findings is prohibited by the template.
```
