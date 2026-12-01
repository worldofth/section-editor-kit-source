# Evaluator Result: ifm-5-1

```yaml
# Mechanical Results
status:
  typecheck: failed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  php-test: not-applicable
  overall: failed

# Errors
errors:
  - check: typecheck
    command: "cd /data/projects/wp-component-editor && npm run type-check"
    exit_code: 2
    baseline: false
    output: |
      > wp-component-editor@0.0.0 type-check
      > tsc -b --noEmit

      src/lib/migrations/runner.test.ts(1,30): error TS2307: Cannot find module 'node:fs' or its corresponding type declarations.
      src/lib/migrations/runner.test.ts(2,25): error TS2307: Cannot find module 'node:path' or its corresponding type declarations.
      src/lib/migrations/runner.test.ts(336,24): error TS2304: Cannot find name '__dirname'.

# Verdict
verdict: iterate
iteration: 1
```

## Baseline-Failure Triage

The stash-test was performed: `git stash` restored the pre-diff tree, `npm run type-check` exited 0 with no errors, and `git stash pop` restored the generator's changes. The three type errors are generator-introduced, not pre-existing. `baseline: false`.

## Root-Cause Analysis

`runner.test.ts` is included in `tsconfig.app.json` (via `"include": ["src"]`). That config's `"types"` array is `["vite/client", "vitest/globals", "@testing-library/jest-dom"]` — it does NOT include `"node"`. The generator added:

```typescript
import { readFileSync } from 'node:fs'     // line 1 — no node types in tsconfig.app.json
import { resolve } from 'node:path'        // line 2 — same
```

and used:

```typescript
resolve(__dirname, '../../../tests/fixtures/migrations/parity-cases.json')  // line 336 — __dirname is a CJS global, not available in ESM/bundler context
```

`tsconfig.node.json` does include `"types": ["node", ...]` but only covers `vite.config.ts`, `scripts/*.test.ts`, and `vite-plugins/**/*.ts` — not `src/`. The generator confirmed this in the handoff ("confirmed correct: `resolveJsonModule` is absent from all tsconfig files") but did not verify that `node:fs`/`node:path`/`__dirname` type-check under `tsconfig.app.json`.

## Fix Guidance (for the generator)

The generator must replace the `readFileSync + __dirname` pattern with one that type-checks under `tsconfig.app.json`. Two viable approaches:

1. **`import.meta.url` + `fileURLToPath`**: The `tsconfig.app.json` context supports `import.meta` (ESNext module). Use:
   ```typescript
   import { readFileSync } from 'node:fs'
   import { fileURLToPath } from 'node:url'
   ```
   But this still requires `node` types. Better:

2. **Inline fetch via Vitest's `import.meta.glob`** or **`new URL()`**: Vitest's bundler context supports `new URL('../../../tests/fixtures/migrations/parity-cases.json', import.meta.url)` and `.href`, but reading files still needs `readFileSync`.

3. **Most compatible — dynamic `import()` with `assert { type: 'json' }`**: The handoff explicitly ruled this out ("confirmed correct: `resolveJsonModule` is absent").

4. **Extend `tsconfig.app.json` to include `"node"` in its types**: This is the minimal fix. Add `"node"` to the `types` array in `tsconfig.app.json`. However, this broadens the global type surface for the entire `src/` tree, which is a project-wide change — review whether this is acceptable.

5. **Extend the `tsconfig.node.json` include glob to cover test files under `src/`**: Add `"src/**/*.test.ts"` to `tsconfig.node.json`'s `include` array so test files are type-checked against the Node-aware config. This isolates the change to test files only and does not affect production code typechecking.

6. **Use Vitest's `readFileSync` shim**: Vitest 4.x re-exports Node APIs in the test environment, but TypeScript still needs the type declarations.

The safest, least-invasive fix that matches how other `scripts/*.test.ts` files are handled is option 5: add `"src/**/*.test.ts"` to `tsconfig.node.json`'s `"include"` array. This would need `"references"` coordination in `tsconfig.json` since `tsconfig -b` mode evaluates each reference independently — verify no `include` overlap between app and node configs that causes duplicate errors.

## Phase 2 Status

Skipped per protocol — a mechanical check failed.
