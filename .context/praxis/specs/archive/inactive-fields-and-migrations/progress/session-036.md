# Progress Session 36 — ifm-7.6-3 Documentation

**Task**: ifm-7.6-3 — Content-type field inside a tab — both runners (canonical coverage gap; may surface architectural finding)

**Phase**: 7.6

**Status**: Passed

**Iterations**: 2

**Date**: 2026-05-19

---

## Summary

The generator discovered **Outcome B** from the architectural-question.md: both TS and PHP runners shared a latent bug where the `reconcileFields` function produces flat-dotted-key lostValues (`"tabs.seo.meta_desc"` as a verbatim string key) but both runners were using nested object traversal (`getAtPath`) which silently failed to find these keys. The fix added dual-strategy lookup helpers (`getAtPathFromLostValues`, `deleteAtPathFromLostValues`) to both runners that check for flat-dotted keys first, then fall back to nested traversal. This is a substantial runtime fix that restores the FR-5 tabs-nested migration contract to genuine implementation (was previously a silent no-op).

The evaluator's iteration-1 feedback identified a Test A Layer 2 conditional guard that violated the `playwright-spec-multi-layer-assertion-shape` lesson; iteration-2 removed the guard and replaced it with an unconditional `inputValue()` read, matching the canonical precedent from `migrations-recursive-descent.spec.ts`. Both iterations now pass all six mechanical gates and both Playwright tests.

---

## Deviations from Plan

The task spec included `requires_human_review: true` and explicitly pre-authorized three possible outcomes (A, B, C) in the architectural-question.md. **Outcome B was discovered**: both runners failed the new fixture cases (13 and 14) that exercise flat-dotted-key lostValues format.

**Root cause**: `reconcileFields` in `sectionsDataLayer.ts` (line ~342) stores orphaned tabs-nested fields as flat-dotted string keys when reconciling. Neither runner had ever been tested against this format. All 16 prior parity cases used either flat single-segment keys (`{"meta_desc": "value"}`) or nested objects (`{tabs: {seo: {meta_desc: "value"}}}`). The flat multi-segment key format is unique to the tabs reconciler output and represents the real-world output shape from the reconciliation layer.

**Generator's fix**:

TS runner (`src/lib/migrations/runner.ts`):
- Added `getAtPathFromLostValues(path: string, lostValues: Record<string, unknown>)` — checks if the entire dotted path is a literal key first (multi-segment path case), then falls back to nested traversal for single-segment keys
- Added `deleteAtPathFromLostValues(path: string, lostValues: Record<string, unknown>)` — mirrors the lookup strategy for deletion
- Updated `migrateAfterReconcile` to use these helpers for all lostValues operations

PHP runner (`site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`):
- Added three private methods: `pathExistsInLostValues`, `getAtPathFromLostValues`, `deleteAtPathFromLostValues`
- All three use identical dual-strategy logic: check `count($segments) > 1 && isset($lostValues[$path])` first (flat key), then nested traversal fallback
- Updated `migrateAfterReconcile` to call these for all lostValues operations

**Cross-source parity verification**: Both runners produce byte-identical output on all 18 fixture cases (the original 16 plus cases 13 and 14). PHPUnit `assertSame` (order-sensitive, type-strict) passes; all Vitest tests pass. The fixture pairs surface the real-world flat-dotted-key format and the dual-strategy lookup is the required implementation for FR-5 to hold genuinely, not aspirationally.

**Playwright spec iteration-1 finding**: Test A Layer 2 wrapped the hidden-input assertions in `if (isHiddenPresent)` — a conditional guard that silently passed if the hidden input was absent (e.g., due to a React mount failure). This violated the `playwright-spec-multi-layer-assertion-shape` lesson (weight 4): Layer 2 must be unconditional where the input is present in the page topology. The `.cf-section-editor waitFor({ state: 'attached' })` already preceding Layer 2 confirms the editor mounted and the hidden input is present, making the guard redundant and masking potential regressions.

**Iteration-2 fix**: Replaced the conditional guard with a direct unconditional `inputValue()` read, exactly matching the canonical precedent from `migrations-recursive-descent.spec.ts` line 346. Removed the `isHiddenPresent` variable and surrounding `if` block entirely. Test A Layer 2 now executes unconditionally and passes, confirming the hidden input is present and carries the correct migrated value.

---

## Disposition Shifts

### Patterns reinforced

**Cross-source parity as a latent-bug surface (weight 5)**: The flat-dotted-key format was introduced by `reconcileFields` but never exercised in testing until this task. Both runners happened to implement traversal in a way that silently skipped these keys. If only one runner had been implemented (or tested), the bug would have shipped. Fixture-driven cross-runner testing caught this before production exposure. The lesson `cross-source-schema-parity` was fully load-bearing here.

**Playwright-spec multi-layer shapes as regression nets (weight 4)**: The iteration-1 conditional guard looked "safe" (guard before read) but created a silent pass-through risk. The spec-multi-layer lesson pins the requirement: unconditional Layer 2 wherever the UI state is present. This is a clear disciplinary dividend — the guard was replaced with simpler, more robust code.

**FR-5 contract validation through discovery discipline**: The architectural-question.md pre-approved all three outcomes (A, B, C) and explicitly prescribed the sequence (write tests before inspecting source; categorize the outcome; act accordingly). This discipline caught the Outcome B divergence immediately and justified the runtime fix without requiring human decision-making mid-task. The fix scope is contained, pre-approved, and well-documented in the task spec itself.

### New patterns

**Dual-strategy lookup as the canonical shape for cross-source parity under format variance**: The reconciliation layer produces flat-dotted keys; the runner layer consumes nested objects (both from values and lostValues). Neither format is "wrong" — they represent different serialization decisions. The dual-strategy lookup (check flat first, nested fallback) is the implementation pattern that bridges both without losing fidelity. This pattern is reusable if other reconciliation output shapes diverge from runner input expectations in future tasks.

---

## FR-5 Contract Status Post-Fix

**Before this task**: FR-5 claimed tabs-traversal support; both runners were silently no-op on the real-world flat-dotted-key lostValues output. The contract was aspirational.

**After this task**: Both runners implement dual-strategy lookup and produce byte-identical output on all 18 fixture cases, including cases 13 and 14 that exercise the real-world flat-dotted-key format. The contract is now genuinely implemented end-to-end. The Playwright spec (Test A + Test B) pins the regression net on both React edit-time and mass-migration REST surfaces.

---

## Validation Results

All six mechanical gates pass on iteration-2:

- **type-check**: `npx tsc --noEmit` — clean
- **lint**: `npx eslint src tests --ext .ts,.tsx` — clean
- **test**: 1961/1961 Vitest tests pass (cases 13 and 14 green; all 16 prior cases unchanged)
- **php-test**: 227/227 PHPUnit assertions pass (cases 13 and 14 green via `@dataProvider fixtureCases()`)
- **browser**: 3/3 tests pass (`setup-premium` + Test A + Test B). Test A Layer 2 executes unconditionally and passes, confirming the hidden input is present and carries the correct migrated value.
- **build**: `npm run build:premium` — clean (bundle freshly rebuilt)

All 16 existing parity cases remain unchanged and passing. No regressions in any fixture case or browser test.

---

## Lessons Applied

**cross-source-schema-parity (weight 5)**: The new parity fixture cases (13 and 14) exercise the real-world flat-dotted-key lostValues format that reconcileFields produces. Both runners' fixes are byte-equivalent in behaviour. PHPUnit `assertSame` (order-sensitive, type-strict) passes on both cases, confirming output fidelity across TS and PHP runners. The fixture-driven test approach caught the latent divergence immediately.

**section-callsites-must-mirror-reconciliations-recursive-descent (weight 5)**: The flat-dotted-key format originates in `reconcileFields` (line ~342 of sectionsDataLayer.ts). The runner's dual-strategy lookup now mirrors the reconciliation layer's output format. This closes the contract boundary: reconciliation produces flat-dotted keys for tabs-nested orphans; runners consume them correctly via dual-strategy lookup.

**playwright-spec-multi-layer-assertion-shape (weight 4)**: Iteration-1 conditional guard was removed and replaced with unconditional `inputValue()` read in iteration-2. Test A Layer 2 now follows the canonical pattern from `migrations-recursive-descent.spec.ts`. The `.cf-section-editor waitFor({ state: 'attached' })` serves as the mount confirmation; no additional guard is needed or appropriate.

**bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: `npm run build:premium` was run before Playwright dispatch on both iterations. Bundle freshness was verified pre-dispatch. Changeset was isolated to runner.ts and migration fixtures; bundle was rebuilt and confirmed clean before browser test execution.

---

## Iteration Summary

### Iteration 1

**Generator work**: Added two new parity cases (13 and 14) to fixture file. Implemented dual-strategy lookup helpers in both TS and PHP runners. Created new post type fixture (`wce_e2e_test_tabs`) and registered in mu-plugin. Authored Playwright spec with Test A (React reconcile) and Test B (mass-migration REST).

**Evaluator verdict**: All six mechanical gates passed. One feedback finding: Test A Layer 2 conditional guard violates `playwright-spec-multi-layer-assertion-shape` lesson — guard should be replaced with direct unconditional read per canonical precedent.

### Iteration 2

**Generator work**: Removed `isHiddenPresent` conditional guard from Test A Layer 2. Replaced with direct unconditional `inputValue()` read matching `migrations-recursive-descent.spec.ts` line 346. Added inline comment explaining why Layer 2 is unconditional (references lesson and mount confirmation rationale).

**Evaluator verdict**: All six mechanical gates passed. No feedback findings. Test A Layer 2 executes unconditionally and passes, confirming the hidden input is present and carries the correct migrated value.

---

## Files Modified

- `/data/projects/wp-component-editor/tests/fixtures/migrations/parity-cases.json` — Added cases 13 and 14 (flat-dotted-key lostValues source with tabs-nested migration rules)
- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` — Added `getAtPathFromLostValues`, `deleteAtPathFromLostValues` dual-strategy helpers; updated `migrateAfterReconcile`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — Added three private methods (`pathExistsInLostValues`, `getAtPathFromLostValues`, `deleteAtPathFromLostValues`); updated `migrateAfterReconcile`
- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` — New fixture file for the `wce_e2e_test_tabs` post type (tabs shape with seo and content tabs)
- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Added `wce_e2e_test_tabs` post type registration
- `/data/projects/wp-component-editor/tests/e2e/premium/migrations-content-type-tabs.spec.ts` — New Playwright spec (Test A + Test B); iteration-2 removed conditional guard from Layer 2

---

## Diagram Impact

The task's architectural finding (Outcome B: both runners shared the same latent bug) does affect the architectural documentation. The reconciliation-flow.md diagram or a new FR-5-contract diagram should reflect that:
1. `reconcileFields` produces flat-dotted-key lostValues for tabs-nested orphans
2. Both runner implementations use dual-strategy lookup (flat-first, then nested fallback) to consume these correctly

No diagram was specified in the task's `diagrams` array; the task was scoped as coverage-and-testing, not architectural documentation. **Recommendation**: Propose updating `architecture/reconciliation-flow.md` to document the flat-dotted-key output contract and the dual-strategy lookup pattern in both runners. This is a structural update (not a simple text change) and is deferred to a dedicated diagram-authoring task.

---

## Task Status Update

- **Status**: `passed` — All six mechanical gates pass on iteration-2; no feedback findings
- **Failure count**: 1 — Iteration-1 evaluator returned iterate due to Test A Layer 2 guard finding
- **Last failure reason**: Clear (test spec conditional guard) and resolved by iteration-2
- **Next task**: `ifm-7.6-4` (missing-source-field silent-skip behaviour)

---

## Commit Candidate

```
[ifm-7.6-3]: fix - Restore FR-5 tabs-nested migration descent through lostValues; pin canonical coverage on both runners

Both TS and PHP runners shared a latent bug: `reconcileFields` produces flat-dotted-key lostValues (`"tabs.seo.meta_desc"` as a verbatim string key), but both runners used nested object traversal which silently failed. Added dual-strategy lookup helpers to both runners (flat-key-first for multi-segment paths, nested traversal fallback). FR-5 contract now genuinely implemented end-to-end. New parity cases 13 and 14 exercise the real-world flat-dotted-key format; Playwright spec (React reconcile + mass-migration REST) pins regression coverage.
```
