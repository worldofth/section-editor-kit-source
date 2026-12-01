# Generator Result — ifm-5-1 (iteration 2)

## What was fixed

The type-check failure introduced in iteration 1 was caused by three errors in `src/lib/migrations/runner.test.ts`:

- `Cannot find module 'node:fs'` (line 1)
- `Cannot find module 'node:path'` (line 2)
- `Cannot find name '__dirname'` (line 336)

Root cause: `runner.test.ts` is included in `tsconfig.app.json` (via `"include": ["src"]`), which does not have `"node"` in its `types` array. The iteration-1 generator imported `readFileSync` and `resolve` from Node builtins and used the CJS global `__dirname`, none of which type-check under the app config.

## Fix applied

Replaced the `readFileSync` + `__dirname` loading pattern with Vite/Vitest's `import.meta.glob`, which is typed by `vite/client` — already present in `tsconfig.app.json`'s types array. No tsconfig changes were needed.

**Before (lines 1–2 and 335–337):**
```typescript
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
// ...
const fixture = JSON.parse(
  readFileSync(resolve(__dirname, '../../../tests/fixtures/migrations/parity-cases.json'), 'utf-8'),
) as { cases: FixtureCase[] }
```

**After (lines 1 removed, 333–337):**
```typescript
// node:fs and node:path imports removed entirely
// ...
const fixtureModules = import.meta.glob(
  '../../../tests/fixtures/migrations/parity-cases.json',
  { eager: true },
)
const fixture = Object.values(fixtureModules)[0] as { cases: FixtureCase[] }
```

The `{ eager: true }` option causes Vite to resolve and parse the JSON at bundle/transform time (synchronously), matching the original runtime behaviour. The glob path (`../../../tests/fixtures/migrations/parity-cases.json`) is the same literal path that was passed to `resolve(__dirname, ...)`.

## Why not option 5 from the evaluator

The evaluator's recommended option 5 (add `"src/**/*.test.ts"` to `tsconfig.node.json`'s include) would fail for this file because `runner.test.ts` imports from `@/types` using the path alias — `tsconfig.node.json` has no `paths` configuration, so those imports would produce `Cannot find module '@/types'` errors under that config.

## Mechanical results

```
type-check: passed (0 errors)
lint:       passed
test:       passed (1893 tests, 119 test files)
```

## Files changed

- `/data/projects/wp-component-editor/src/lib/migrations/runner.test.ts` — Removed `node:fs` and `node:path` imports; replaced `readFileSync + resolve + __dirname` fixture load with `import.meta.glob(..., { eager: true })`.

No other files were modified. The fixture file (`tests/fixtures/migrations/parity-cases.json`) is unchanged from iteration 1.
