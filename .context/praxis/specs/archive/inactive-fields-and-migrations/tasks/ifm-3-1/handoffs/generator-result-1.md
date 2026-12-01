# Generator Result — ifm-3-1: `migrateAfterReconcile` pure function + failures buffer

## What was implemented

Three new files under `src/lib/migrations/` deliver the TypeScript migration runner described in FR-5 and FR-6.

**`failures.ts`** — a module-level `MigrationFailure` buffer with three accessor functions. The `drainFailures` implementation uses `buffer.splice(0)` to atomically return and clear in one call, preventing StrictMode double-mount from draining the same failures twice and producing duplicate toasts. `peekFailures` returns a `readonly` view for test inspection without clearing. The buffer is not exported directly.

**`runner.ts`** — the `migrateAfterReconcile` pure function. The implementation is more thorough than a single-segment key-access approach: it supports multi-segment dotted paths (e.g., `tabs.seo.meta_desc`) via immutable deep traversal helpers (`getAtPath`, `setAtPath`, `deleteAtPath` and their nested equivalents). This was necessary to satisfy test case 11 (dotted-path traversal into a tabs branch) where both a nested source path and a nested destination path must resolve correctly against stored `Record<string, Field>` values.

The field-config resolver (`resolveFieldConfig`) descends through `tabs`, `tab`, and `repeater` field types via their `fields` arrays. The `ARRAY_FIELD_TYPES` set (`repeater`, `sections`, `children`) drives the `target-is-array` guard. Rule application is in declaration order; each rule sees the post-state of all prior rules (multi-rule chain support is structural, not special-cased). The function never mutates its inputs — all record manipulations return new objects via spreads and recursive copies.

**`runner.test.ts`** — 15 Vitest test cases covering all 11 required scenarios plus three additional sub-cases (7b, 7c for sections/children array types; 11b for nested source traversal) and a mutation-guard test. Every test asserts both the return value shape and the failures buffer state via `peekFailures()` / `drainFailures()`, with a `beforeEach(() => drainFailures())` ensuring clean state.

## Files changed

- `/data/projects/wp-component-editor/src/lib/migrations/failures.ts` — New file. `MigrationFailure` type, module-level buffer, `appendFailure`, `drainFailures`, `peekFailures`.
- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — New file. `migrateAfterReconcile` plus private deep-path helpers (`getAtPath`, `setAtPath`, `deleteAtPath`, `resolveFieldConfig`, `isPlainObject`).
- `/data/projects/wp-component-editor/src/lib/migrations/runner.test.ts` — New file. 15 Vitest tests covering all required cases.

## Deviations

**Multi-segment path traversal for source/destination values.** The prompt described the runner's path operations with an implication of top-level single-segment key access. The test requirement 11 ("move from `tabs.seo.meta_desc` to `tabs.seo.description` succeeds") requires that both the source lookup and the destination write handle multi-segment dotted paths against `Record<string, Field>`. Implementing only single-segment access would have made test 11 a structural no-op (source always missing → always a no-op, not a success). The deep immutable traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`) were added as private functions. No exported API changed. The `resolveFieldConfig` function was not changed — its tabs-traversal logic is the same as specified.

**Test case 11 split into 11 + 11b.** The canonical test 11 uses a top-level orphaned key (`meta_desc` in lostValues) with a tabs-destination path to exercise `resolveFieldConfig` tab-branch traversal. An additional test 11b exercises the full round-trip where both source and destination are multi-segment nested paths. This gives fuller coverage of the deep-path helpers without replacing the simpler required case.

## Coordination notes

The return shape `{ values: Record<string, Field>; lostValues: Record<string, Field> }` is byte-aligned with `reconcileValues`'s return shape (`src/lib/sectionsDataLayer.ts:159-166`) as required. The `sectionPath` field of `MigrationFailure` is set to `[]` in all `appendFailure` calls within this module — ifm-3-2 (wiring) may need to populate `sectionPath` appropriately when calling the runner in context; the empty-array default is safe for the post-mount drain effect in `App.tsx` but may affect toast message formatting if that message includes the section path.

## Lessons applied

**`test-failures-never-out-of-scope` (weight 5)** — Applied by running the full test suite (`npm run test`) after the targeted migration tests passed, confirming no regressions in any of the 115 existing test files (1827 tests, all green). The validation loop ran type-check, lint, and targeted test in order; all clean before declaring done.
