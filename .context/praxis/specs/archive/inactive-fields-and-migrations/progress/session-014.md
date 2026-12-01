## Session 014 - 2026-05-15

### Task: ifm-5-1 - Shared parity-cases.json fixture file + TS runner fixture-driven assertions
**Status**: passed
**Complexity**: 1hr
**Iterations**: 2 (type-check error in iteration-1, fixed in iteration-2)

### What was implemented

Two deliverables were produced to establish the canonical source of truth for TS↔PHP migration runner parity:

1. **`tests/fixtures/migrations/parity-cases.json`** — A new JSON fixture file encoding all 15 test cases from ifm-3-1's runner.test.ts enumeration in exact order (1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b). Each case captures `name`, `input` (values, lostValues, fieldConfigs, migrations), and `expected` (values, lostValues, failures). The `_meta` block carries the canonical-source pin sentence, TS consumer path, and PHP consumer path. Case inputs and expected outputs were copied byte-identically from the test file—no inference from schema prose.

2. **`src/lib/migrations/runner.test.ts`** (extended) — Added a new `describe('migrateAfterReconcile — fixture-driven parity', ...)` block using Vitest's `it.each` parameterisation. The fixture is loaded via `import.meta.glob(..., { eager: true })` (initial iteration used `readFileSync + __dirname`, which type-checked under `tsconfig.app.json`; iteration-2 corrected this). The block includes its own `beforeEach(() => { drainFailures() })` for isolation and iterates over all 15 fixture cases, asserting `result.values`, `result.lostValues`, and `drainFailures()` output for each.

### Files changed

| File | Action | Notes |
|------|--------|-------|
| `tests/fixtures/migrations/parity-cases.json` | Created | 15-case fixture with `_meta.canonical_source` pin sentence |
| `src/lib/migrations/runner.test.ts` | Extended | Added fixture load (import.meta.glob), describe block, type imports |

### Deviations

**Iteration-1**: Initial generator used `readFileSync` and `resolve` from `node:fs`/`node:path` with `__dirname`, which caused three type-check errors (`Cannot find module 'node:fs'`, `Cannot find module 'node:path'`, `Cannot find name '__dirname'`). Root cause: `runner.test.ts` is included in `tsconfig.app.json`, which does not include `"node"` in its `types` array.

**Resolution (iteration-2)**: Replaced `readFileSync + __dirname` with Vite/Vitest's `import.meta.glob(..., { eager: true })`, which is typed by `vite/client` (already present in `tsconfig.app.json`'s types). No tsconfig changes were needed. All three type errors resolved; type-check, lint, and test all pass.

### Validation

| Check | Result |
|-------|--------|
| Type-check | PASS (0 errors) |
| Lint | PASS |
| Test | PASS (31 tests: 16 original + 15 fixture-driven) |
| Build | Not applicable |
| Browser | Not applicable |
| PHP test | Not applicable |

### Lessons applied

**`cross-source-schema-parity`** (weight 5) — The canonical-source pin sentence was applied in the three-layered defence pattern:

1. **Fixture file (`_meta.canonical_source`)**: The sentence `"tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding."` is set verbatim in the fixture's `_meta.canonical_source` field.

2. **TS test file (comment above new describe block)**: The same sentence appears as a single-line comment immediately above the new describe block (`// tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.`), enabling evaluator confirmatory grep validation.

3. **PHP test file (ifm-5-2)**: Out of scope for ifm-5-1; ifm-5-2 will read the same fixture file and carry the pin into the third location (the PHP RunnerTest.php file).

The evaluator's confirmatory jq gates all passed: 15 cases in correct order, canonical sentence present in both locations, only valid reason sentinels (target-missing, target-is-array) present in failure cases.

### Cross-task continuity

ifm-5-2 will consume the same `tests/fixtures/migrations/parity-cases.json` fixture file as the canonical source and must carry the canonical-source pin sentence (`"tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding."`) into the PHP test file's RunnerTest.php class at `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` to complete the three-layered defence.

### Next action

ifm-5-2 is ready to proceed. The fixture is authored and locked; ifm-5-2 will author the PHP runner class and integrate the same fixture file.
