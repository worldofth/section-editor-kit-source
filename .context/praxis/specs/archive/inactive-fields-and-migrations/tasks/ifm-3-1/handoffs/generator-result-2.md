# Generator Result — ifm-3-1 (iteration 2): `migrateAfterReconcile` pure function + failures buffer

## What was implemented

This iteration addresses the single finding from evaluator-result-1.md: `resolveFieldConfig` was descending into `repeater.fields`, which allowed a destination path like `items.title` (where `items` is a repeater) to bypass the `target-is-array` guard and silently succeed as a migration.

**Two changes were made:**

1. **`src/lib/migrations/runner.ts` — `resolveFieldConfig` traversal fix.** Changed the terminal case for non-traversable types with a remaining tail from `return null` to `return match`. Previously, when the path had remaining segments and the current match was not a `tabs`/`tab` type, the function returned `null` (which surfaced as `target-missing`). Now it returns the matched field config (e.g., the repeater itself), so the caller's `ARRAY_FIELD_TYPES.has(destConfig.type)` check fires correctly as `target-is-array`.

   The traversal condition itself was already corrected (removing `'repeater'` from the traversable set), but the return value at the non-traversable branch also needed to change from `null` to `match` to produce the right failure reason.

2. **`src/lib/migrations/runner.test.ts` — added test 7d.** New test case: destination path `items.title` where `items` is a repeater field with a `title` leaf. Asserts that the runner produces exactly one `target-is-array` failure and the source remains in `lostValues` unchanged.

## Files changed

- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — Fixed `resolveFieldConfig`: non-traversable types with a remaining tail now return `match` instead of `null`, ensuring `target-is-array` fires for paths like `repeater.subfield`.
- `/data/projects/wp-component-editor/src/lib/migrations/runner.test.ts` — Added test 7d covering the `repeater.subfield` destination case.

Unchanged from iteration 1 — see `generator-result-1.md` lines 1–20:
- `src/lib/migrations/failures.ts` — No change.
- All other test cases (1–11b, mutation-guard) — No change.

## Deviations

The evaluator's suggestion said to change only the traversal condition (`match.type === 'tabs' || match.type === 'tab'`). The condition change was correct, but the fix also required changing `return null` to `return match` at the non-traversable branch. Without that second change, a path like `items.title` still produces `target-missing` (null return → `destConfig === null`) rather than `target-is-array` (repeater config returned → `ARRAY_FIELD_TYPES.has('repeater')`). The evaluator's suggestion was complete as a code-path description but did not call out the terminal return value change explicitly.

## Coordination notes

None. The fix is entirely internal to `resolveFieldConfig`; no exported API changed and the return contract of `migrateAfterReconcile` is unaffected.

## Lessons applied

**`test-failures-never-out-of-scope` (weight 5)** — Applied by re-running the full validation loop (type-check, lint, targeted test) after the fix. All 27 tests pass (11 path tests + 16 runner tests including the new 7d); type-check and lint are clean.
