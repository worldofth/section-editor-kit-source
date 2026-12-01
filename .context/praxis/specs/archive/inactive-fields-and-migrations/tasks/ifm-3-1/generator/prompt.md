# Generator — ifm-3-1: `migrateAfterReconcile` pure function + failures buffer

You are a generator implementing the per-page migration runner. You write
two pure-TypeScript modules under `src/lib/migrations/` and their unit tests.
There is no React, no JSX, no PHP, no schema work, and no editor wiring in
this task — the runner is plain data-in / data-out + a single, intentional
side effect (the module-level failures buffer).

Working directory: `/data/projects/wp-component-editor/`

## What you produce

Three new files:

1. `src/lib/migrations/failures.ts` — the `MigrationFailure` type, a
   module-level array buffer, and accessor functions `appendFailure`,
   `drainFailures`, and `peekFailures`.
2. `src/lib/migrations/runner.ts` — the `migrateAfterReconcile` pure
   function plus any private helpers it needs.
3. `src/lib/migrations/runner.test.ts` — exhaustive Vitest coverage of every
   rule case enumerated in this prompt.

You may also add `src/lib/migrations/failures.test.ts` if separating buffer
tests from runner tests makes the test file easier to read; both shapes are
acceptable.

Read `generator/predecessor-output.md` before writing any code. It quotes
the verbatim API surface of the type and path-utility modules you depend
on, including a load-bearing import-style detail.

## Spec references

The behavioural contract is FR-5 + FR-6 in
`.context/praxis/specs/inactive-fields-and-migrations/spec.md`. Read these
two requirements before authoring. The architecture section "Reconcile→migrate
composition" frames why this is a wrapper, not an internal step. The
"Failure buffering" section frames why the buffer is module-level.

## Required behaviour

### `failures.ts`

```typescript
import type { Path } from '@/types'
import type { MigrationRule } from '@/types'

export type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}

// One module-level array. Mutated by appendFailure; emptied by drainFailures.
// The buffer is intentionally module-scoped so it survives between the
// pre-mount reconcile (where failures are appended) and the post-mount
// useEffect (where they are drained — ifm-3-2's responsibility).

export function appendFailure(failure: MigrationFailure): void
export function drainFailures(): MigrationFailure[]  // returns + clears atomically
export function peekFailures(): readonly MigrationFailure[]  // read-only view, no clear
```

Notes:

- `drainFailures` must be atomic — it returns the current contents and clears
  the internal array in a single call so a StrictMode double-mount cannot
  drain twice and produce duplicate toasts. The simplest shape is `const out
  = buffer.splice(0); return out`.
- `peekFailures` exists for testability. The returned array is read-only by
  TypeScript convention; do not freeze it at runtime (callers cast away
  `readonly` if they need a mutable copy — that is fine).
- Do NOT export the buffer array directly. Accessor functions are the only
  surface.

### `runner.ts`

```typescript
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

The return shape is byte-aligned with `reconcileValues`'s return shape
(`src/lib/sectionsDataLayer.ts:159-166`). This alignment is load-bearing for
ifm-3-2's wiring in `main.tsx`.

Per-rule behaviour, in order of application:

1. **Source lookup** — resolve `rule.from` via `dottedToPath`. Look the path
   up in `lostValues` first; if not found, look in `values`. If neither
   contains the path, the rule is a no-op for this input — do nothing and
   continue to the next rule. (Source-missing is NOT a failure; it is the
   common case after a successful migration runs a second time.)

2. **Move rule (`'to' in rule`)** — validate the destination path:
   - If the destination path does not exist in `fieldConfigs`, append a
     `MigrationFailure` with `reason: 'target-missing'` and skip the rule.
   - If the destination lands on a field whose type would store an array
     value at runtime (`'repeater'`, `'sections'`, `'children'`), append a
     `MigrationFailure` with `reason: 'target-is-array'` and skip the rule.
   - Otherwise, write the source value into the destination path in
     `values`, then remove the source from wherever it was found
     (`lostValues` or `values`).

3. **Delete rule (`'delete' in rule`)** — no destination validation needed;
   remove the source value from wherever it was found. Always succeeds when
   the source is found; no-op when not found.

4. **Multi-rule ordering** — apply rules in declaration order. Each rule sees
   the post-state of all earlier rules. A rule that moves `a → b` followed
   by a rule that moves `b → c` is supported and must work.

Purity discipline:

- The function MUST NOT mutate `values`, `lostValues`, or any nested object
  in either. Use spreads and recursive copies as needed; do not modify
  inputs in place. The runner's only tolerated side effect is the
  `appendFailure` call into the module-level buffer.
- Helpers must be private (not exported) unless tests need them. Default to
  private and only export what tests cannot reach via the public function.

Field-config traversal:

- Walk `fieldConfigs` recursively to resolve a dotted destination path. For
  each segment of the path, look up a child config by `handle`. The
  recursion shape for v1 is intentionally narrow: descend through `tabs`
  (matching tab handles inside a `tabs` field's `fields`) and stop at the
  first non-traversable type. The spec rules out `repeater` / `sections` /
  `children` destinations explicitly (FR-5), so these are the leaves where
  `target-is-array` fires.
- A simple recursion is sufficient — there is no need to memoise or
  precompute a path index. If a future task profiles a hot path, we will
  optimise then.

### `runner.test.ts`

Cover every required case. Each test must assert both the return value AND
the failures-buffer state (via `peekFailures()` and `drainFailures()`).
Reset the buffer between tests with a `beforeEach(() => drainFailures())`.

Required test cases (minimum — add more if a corner emerges):

1. **Move from lostValues to a primitive in values** — source disappears
   from lostValues, target appears in values, buffer empty.
2. **Move from values to a primitive in values** — source disappears from
   values at the old path, target appears at the new path, buffer empty.
3. **Delete from lostValues** — source disappears, no target, buffer empty.
4. **Delete from values** — source disappears, no target, buffer empty.
5. **Source missing entirely** — no-op return (inputs returned unchanged
   structurally, though spread copies are fine), buffer empty.
6. **Target missing in fieldConfigs (move rule)** — inputs returned
   structurally unchanged, buffer has one `target-missing` failure with
   matching rule.
7. **Target is an array field (move rule)** — inputs returned structurally
   unchanged, buffer has one `target-is-array` failure with matching rule.
8. **Multi-rule chain (a→b then b→c)** — final state has `c` populated,
   `a` and `b` absent, buffer empty.
9. **Multi-rule with mixed success and failure** — first rule succeeds,
   second rule fails for target-missing, buffer has one failure, first
   rule's effect is preserved.
10. **Empty migrations array** — inputs returned structurally unchanged,
    buffer empty.
11. **Dotted-path traversal into a tabs branch** — move from
    `tabs.seo.meta_desc` to `tabs.seo.description` succeeds when both paths
    resolve through the tabs config.

For each test, use minimal `fieldConfigs` — only the leaves the test path
touches. Do not construct large fixture objects when a two- or three-field
config suffices.

## Reading the failures buffer in tests

```typescript
import { drainFailures, peekFailures } from './failures'
import { migrateAfterReconcile } from './runner'

beforeEach(() => {
  drainFailures()  // ensure clean state per test
})

it('appends target-missing for move with no destination config', () => {
  const out = migrateAfterReconcile(values, lostValues, fieldConfigs, [rule])
  expect(out).toEqual({ values, lostValues })
  const failures = peekFailures()
  expect(failures).toHaveLength(1)
  expect(failures[0].reason).toBe('target-missing')
  expect(failures[0].rule).toEqual(rule)
})
```

## What you do NOT do

- You do not wire the runner into `main.tsx`. That is ifm-3-2's job.
- You do not write a post-mount drain effect. That is ifm-3-2's job.
- You do not modify `EditorStateContext` or any React component. The
  runner is upstream of React entirely.
- You do not write Playwright specs. Browser-level coverage is ifm-3-2.
- You do not modify `sectionsDataLayer.ts`. The runner is an external
  wrapper around `reconcileValues`, not an internal step.
- You do not add helpers under `src/lib/migrations/` beyond what the
  runner and failures modules need. Do not pre-emptively extract a
  `pathOptions.ts` or similar — that is Phase 4's deliverable.

## Style / conventions

- Imports — `import type { ... }` for type-only imports per the
  verbatim-module-syntax convention. Read `generator/predecessor-output.md`
  for the load-bearing detail on `Path`.
- Module aliases — `@/types`, `@/lib/migrations/path`. Do not use barrel
  exports (per project CLAUDE.md). Direct paths only.
- Comments — default to none. One short line is fine when the WHY is
  non-obvious (e.g., a brief note on why `drainFailures` uses `splice(0)`).
  Do NOT add multi-paragraph docstrings.
- No `console.log`, no debug prints, no TODO markers.
- Test files use Vitest (`describe`, `it`, `expect`, `beforeEach`).
  Use `expect.toEqual` for structural equality, `expect.toBe` for identity
  when checking that inputs are NOT mutated.

## Validation loop

Run the three mechanical checks in order, fix everything that fails, and
re-run until clean. Treat any failure — including ones that name files
outside your diff — as in-scope. The
`test-failures-never-out-of-scope` lesson is load-bearing here.

```
cd /data/projects/wp-component-editor/
npm run type-check
npm run lint
npm run test -- src/lib/migrations/
```

The final `npm run test` filter targets your new module. If the
project-wide test run subsequently reveals a regression, fix it before
declaring the task complete.

## Output format

After completing implementation:

1. Write a brief process reflection to
   `handoffs/process-reflection-generator.md` using the format defined in
   `.context/praxis/templates/handoff/process-reflection.md`.
2. Write the generator result handoff to `handoffs/generator-result.md`
   using the format defined in
   `.context/praxis/templates/handoff/generator-result.md`. The Deviations
   section is required; if no deviation occurred, write "None" explicitly.
