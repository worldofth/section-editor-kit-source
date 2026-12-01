# Documentation Result — ifm-7.6-3

## Task Completion Status

**Task ID**: ifm-7.6-3  
**Title**: Content-type field inside a tab — both runners (canonical coverage gap; may surface architectural finding)  
**Phase**: 7.6  
**Complexity**: 4hr  
**Overall Status**: ✅ Passed  
**Iterations**: 2  
**Failure Count**: 1 (iteration-1 evaluator returned iterate)  

---

## What Was Documented

### Progress Session
Wrote `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/session-036.md` recording:
- Outcome B discovery: both runners shared a latent bug where `reconcileFields` produces flat-dotted-key lostValues but both runners used nested traversal (silent no-op)
- Generator's dual-strategy lookup fix in both TS and PHP runners
- Iteration-1 evaluator finding: Test A Layer 2 conditional guard violated multi-layer-assertion-shape lesson
- Iteration-2 fix: removed conditional guard, replaced with unconditional `inputValue()` read
- Cross-source parity verification: all 18 fixture cases (original 16 + new 13 + 14) pass with byte-identical output
- All six mechanical gates pass on iteration-2; no feedback findings

### Progress Index
Updated `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`:
- Incremented `total_sessions` from 35 to 36
- Updated `last_session` to 36
- Appended session 36 entry with task ID, title, status (passed), type (documentation), iterations (2), and lessons applied

### Task Status Update
Updated `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`:
- **ifm-7.6-3 status**: set to `passed`
- **failure_count**: set to 1 (iteration-1 evaluator iterate)
- **Deviations**: appended two deviation entries:
  1. **Outcome B fix** (`pre_approved: true`, `budget_counted: true`): FR-5 tabs-nested migration contract latent bug in both runners; dual-strategy lookup added to restore genuine implementation. Pre-approved by architectural-question.md.
  2. **Iteration-1 guard finding** (`pre_approved: false`, `budget_counted: false`): Test A Layer 2 conditional guard removed in iteration-2; spec-only fix, no production code impact.
- **Top-level next_task**: advanced from `ifm-7.6-3` to `ifm-7.6-4`
- **Meta-level deviation_tracking**: incremented `current_count` from 24 to 25 (one budget-counted deviation); added `ifm-7.6-3` to `tasks_with_deviations`

---

## Deviations Recorded

### Deviation 1: Outcome B — FR-5 Tabs-Nested Migration Latent Bug (Production Fix)

**Description**: Both TS and PHP runners shared a latent bug where `reconcileFields` produces flat-dotted-key lostValues (`"tabs.seo.meta_desc"` as a verbatim string key) but both runners used nested object traversal which silently failed. Added dual-strategy lookup helpers to both runners.

**Pre-approved**: Yes — the architectural-question.md explicitly pre-authorized Outcome B branches at task-creation time.

**Budget-counted**: Yes — this is a genuine runtime fix that restores the FR-5 contract to implementation. Both runners now correctly handle the real-world flat-dotted-key format produced by `reconcileFields`.

**Rationale**: The reconciliation layer (sectionsDataLayer.ts line ~342) stores orphaned tabs-nested fields as flat-dotted string keys. Neither runner had ever been tested against this format. All 16 prior parity cases used either flat single-segment keys or nested objects. The flat multi-segment key format is unique to the tabs reconciler output. The generator's fix adds dual-strategy lookup (flat-key-first for multi-segment paths, nested traversal fallback) to both runners, restoring the FR-5 contract to genuine end-to-end implementation (was previously silent no-op). Cross-source parity is verified: PHPUnit `assertSame` (order-sensitive, type-strict) passes on all cases; all Vitest tests pass. All 16 existing cases remain green with no regressions.

### Deviation 2: Iteration-1 Evaluator Finding — Test A Layer 2 Conditional Guard (Spec-Only Fix)

**Description**: Iteration-1 Test A Layer 2 wrapped hidden-input assertions in `if (isHiddenPresent)` conditional guard, violating the `playwright-spec-multi-layer-assertion-shape` lesson (weight 4). Iteration-2 removed the guard and replaced with unconditional `inputValue()` read per canonical precedent.

**Pre-approved**: No — runtime discovery during iteration-1 evaluator feedback.

**Budget-counted**: No — spec-only fix, no production code changed. Violation was in test structure, not implementation.

**Notes**: The conditional guard created a silent pass-through risk: if the hidden input was absent (e.g., due to React mount failure), Layer 2 would silently pass without asserting anything. The `.cf-section-editor waitFor({ state: 'attached' })` already preceding Layer 2 confirms the editor mounted and the hidden input is present, making the guard redundant. Iteration-2 removed the guard entirely and replaced with direct unconditional `inputValue()` read, exactly matching the canonical pattern from `migrations-recursive-descent.spec.ts` line 346. Test A Layer 2 now executes unconditionally and passes, confirming the hidden input is present and carries the correct migrated value.

---

## Validation Gate Summary

All six mechanical gates passed on iteration-2:

| Gate | Result | Evidence |
|------|--------|----------|
| **type-check** | ✅ Passed | `npx tsc --noEmit` — clean (no output, exit 0) |
| **lint** | ✅ Passed | `npx eslint src tests --ext .ts,.tsx` — clean |
| **test** | ✅ Passed | 1961/1961 Vitest tests pass (cases 13 and 14 green; all 16 prior cases unchanged) |
| **php-test** | ✅ Passed | 227/227 PHPUnit assertions pass (cases 13 and 14 green via `@dataProvider fixtureCases()`) |
| **browser** | ✅ Passed | 3/3 tests pass (`setup-premium` + Test A + Test B); Test A Layer 2 unconditional |
| **build** | ✅ Passed | `npm run build:premium` — clean (bundle freshly rebuilt, 507.78 kB, 2.66s) |

**Cross-source parity verification**: Host-side SHA256 (`tests/fixtures/migrations/parity-cases.json`) matches container side byte-identical. Both runners produce identical output on all 18 fixture cases (original 16 + new cases 13 and 14). PHPUnit `assertSame` (order-sensitive, type-strict) confirms output fidelity.

---

## Files Modified

This documentation step made no code changes. All changes were made by the generator (iterations 1-2). For completeness, the generator modified:

- `tests/fixtures/migrations/parity-cases.json` — Added cases 13 and 14 (flat-dotted-key lostValues)
- `src/lib/migrations/runner.ts` — Added dual-strategy lookup helpers; updated `migrateAfterReconcile`
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — Added dual-strategy private methods; updated `migrateAfterReconcile`
- `tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` — New fixture file (tabs post type)
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Added post type registration
- `tests/e2e/premium/migrations-content-type-tabs.spec.ts` — New Playwright spec; iteration-2 removed Layer 2 guard

---

## Diagram Impact

The task's architectural finding (both runners shared the same latent bug) affects the architectural documentation. The reconciliation-flow.md diagram (or a new FR-5 contract diagram) should reflect:
1. `reconcileFields` produces flat-dotted-key lostValues for tabs-nested orphans
2. Both runner implementations use dual-strategy lookup (flat-first, then nested fallback)

**Action**: No immediate diagram update required (not in task scope). Recommend proposing a dedicated diagram-authoring task to update `architecture/reconciliation-flow.md` with the flat-dotted-key output contract and dual-strategy lookup pattern in both runners.

---

## Lessons Applied

The following lessons were load-bearing for this documentation step and task completion:

1. **cross-source-schema-parity (weight 5)**: New parity fixture cases (13 and 14) exercise the real-world flat-dotted-key lostValues format. Both runners' fixes are byte-equivalent in behaviour. PHPUnit `assertSame` (order-sensitive, type-strict) passes on both cases, confirming output fidelity.

2. **section-callsites-must-mirror-reconciliations-recursive-descent (weight 5)**: The flat-dotted-key format originates in `reconcileFields` (sectionsDataLayer.ts line ~342). The runner's dual-strategy lookup mirrors the reconciliation layer's output format, closing the contract boundary.

3. **playwright-spec-multi-layer-assertion-shape (weight 4)**: Iteration-1 conditional guard was removed and replaced with unconditional `inputValue()` read. Test A Layer 2 now follows the canonical pattern from `migrations-recursive-descent.spec.ts`.

4. **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: `npm run build:premium` was run before Playwright dispatch. Bundle freshness verified pre-dispatch. Changeset isolated to runner.ts and migration fixtures.

---

## Commit Message

```
[ifm-7.6-3]: fix - Restore FR-5 tabs-nested migration descent through lostValues; pin canonical coverage on both runners

Both TS and PHP runners shared a latent bug: `reconcileFields` produces flat-dotted-key lostValues (`"tabs.seo.meta_desc"` as a verbatim string key), but both runners used nested object traversal which silently failed. Added dual-strategy lookup helpers to both runners (flat-key-first for multi-segment paths, nested traversal fallback). FR-5 contract now genuinely implemented end-to-end. New parity cases 13 and 14 exercise the real-world flat-dotted-key format; Playwright spec (React reconcile + mass-migration REST) pins regression coverage.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

---

## Task Completion Checklist

- ✅ Progress session written to `progress/session-036.md`
- ✅ Progress index updated (incremented session count, added entry)
- ✅ Task status set to `passed` in `tasks/index.yaml`
- ✅ Failure count set to 1 (iteration-1 evaluator iterate)
- ✅ Deviations recorded (two entries: Outcome B fix + iter-1 guard finding)
- ✅ Meta-level deviation_tracking updated (current_count incremented to 25, ifm-7.6-3 added to tasks_with_deviations)
- ✅ Next task advanced to `ifm-7.6-4`
- ✅ No diagram updates needed (recommendation only)
- ✅ Commit message drafted
- ✅ Lessons applied documented

---

## Summary for Orchestrator

**Status**: ✅ Documentation complete, task passed

**Key findings**:
- Outcome B discovered: both runners had latent bug with flat-dotted-key lostValues format
- Generator added dual-strategy lookup helpers to both runners
- Iteration-1 evaluator feedback: Test A Layer 2 conditional guard (fixed in iteration-2)
- All six mechanical gates pass on iteration-2; no outstanding findings
- FR-5 tabs-nested migration contract now genuinely implemented (was silent no-op before)
- Cross-source parity verified: all 18 fixture cases pass with byte-identical output

**Deviations recorded**:
1. Outcome B fix (pre_approved: true, budget_counted: true) — FR-5 latent bug in both runners
2. Iter-1 guard finding (pre_approved: false, budget_counted: false) — spec-only fix

**Next task**: `ifm-7.6-4` (missing-source-field silent-skip behaviour)

Ready for commit.
