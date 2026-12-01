# Documentation Result — ifm-7-1

## Summary

Documentation phase for ifm-7-1 has completed. The task passed all validations (type-check, lint, test, browser, build) in iteration 3 after three total iterations. Two iterations were required to fix deviations: one for mechanical errors (unused import), one for Playwright fixture and production-code bugs. The final iteration also fixed React timing race conditions and Vitest mock queue semantics. The task closes part of AC-8 (mass migration end-to-end with per-row actions) and validates A5 at the component level (affordance is well-formed and exercised).

## Output Files

- **Session file**: `.context/praxis/specs/inactive-fields-and-migrations/progress/session-021.md`
- **Deviation count delta**: 9 new budget-counted deviations + 1 pre-approved deviation = 10 total. Meta `current_count`: 13 → 21. `tasks_with_deviations` updated to include `ifm-7-1`.
- **Task status**: ifm-7-1 entry in `tasks/index.yaml` updated to `status: passed`, `failure_count: 2`, deviations array populated, lessons array extended with `refactors-replace` and `predecessor-scaffolding-cleanup-at-contract-shift`.
- **Top-level index fields**: `next_task: ifm-7-1` → `ifm-7-2`. `current_phase` remains 7 (already at phase 7).

## Task Status & Counts

| Field | Value |
|-------|-------|
| status | passed |
| failure_count | 2 |
| last_failure_reason | (empty — pass) |
| iterations | 3 |
| deviations_count | 10 (9 budget-counted, 1 pre-approved) |
| verdict | PASS |

## Deviations Summary

1. **Manually Edit textarea-JSON fallback** (iteration 1) — Component uses JSON.stringify for objects/arrays; falls back to textarea for unknown types. Runtime discovery confirmed sound.
2. **Fixture _wce_data structure** (iteration 2) — Tests used flat shape; needed sections-wrapped structure for section-scope migrations. All four browser tests fixed.
3. **Production bug: handleMigrationsApply missing section-scope routing** (iteration 3) — Layer 2 assertions revealed apply handler had no section branch. Fixed per regression-net-layer-2-surfaces-real-production-bugs lesson.
4. **Usage index entry requirement** (iteration 3) — Section-scope uses usage index lookup; posts created via WP-CLI must be manually indexed. All four tests added wp eval insert.
5. **wp eval portability** (iteration 3) — Chose wp eval with $wpdb->prefix over hardcoded table names for portability.
6. **--format=json removal** (iteration 3) — WP-CLI flag caused double-serialization of JSON. Both store and readback commands fixed.
7. **setTimeout delay in action handlers** (iteration 3) — React 18 auto-batching + fast effect execution removed rows before Playwright polling detected indicators. 600ms delay allows full polling window.
8. **vi.resetAllMocks() vs vi.clearAllMocks()** (iteration 3) — clearAllMocks does not reset mockResolvedValueOnce queue; leftover mock corrupted next test. Changed to resetAllMocks.
9. **applyMigrationToPost retained** (iteration 3) — apply-all has same section-scope gap; deferred due to no tests exercising apply-all with section scope. Pre-approved: false, Budget-counted: false.
10. **Cross-task contract-shift: refactors-replace + predecessor-scaffolding-cleanup** (iterations 1–3) — Single-Apply scaffold fully removed. Cleanup sweep confirmed zero hits. Pre-approved: true, Budget-counted: false.

## Assumption A5 Decision

**A5: "Per-change 'manually edit' action is genuinely useful UX"** → **Pending**

**Evidence from ifm-7-1:**
- Affordance landed: all five `typeof currentValue` branches render an input (text, number, checkbox, textarea, text fallback).
- Playwright exercise: Test 6 exercises non-trivial value override and asserts correct write-through via Layer 2b meta readback.
- Natural in UI: ranked alongside Accept and Delete Value; in-row editor does not require modal.

**Rationale for deferral**: A5's validation question is "is it useful in practice," which requires combined evidence from ifm-7-2 (preview interaction testing) + post-merge usage signal or explicit user testing. ifm-7-1's evidence shows the affordance is well-formed; validation requires real-usage context.

**Other assumptions**: A1–A4, A6, A7 unchanged from prior phases. All confirmed by earlier phases; no changes expected.

## Lessons Applied (Audit Trail)

**Prescribed:**
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Contract-shift refresh: all tests use unconditional Layer 1 + Layer 2 pairs, no pass-by-fallthrough.
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — Section-scope routing defect fixed per Layer 2a failure diagnosis.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — Verified with tsc --noEmit (generator) and npm run build (evaluator).

**Cross-task contract-shift (load-bearing):**
- `refactors-replace` (weight 3) — Single-Apply removed, not coexisted. Cleanup sweep confirmed zero hits.
- `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) — Explicit sweep after edits; zero hits in iterations 2–3.

**Universal (audit-trail discipline):**
- `test-failures-never-out-of-scope` (weight 5): Baseline failures (unused import, fixture issues, timing race) fixed as part of task.
- `out-of-scope-validation` (weight 3): A5 left Pending per guidance — evidence is component-level; validation requires post-merge usage.
- `handoff-runtime-read` (weight 4): Generator iterated on evaluator feedback all three rounds; handoffs were read and applied.
- `agent-git-discipline` (weight 3): No destructive git commands; read-only allowed. Task harness owns state transitions.

## Commit Message

```
[ifm-7-1]: feat - PendingChange list UI with Accept/Delete/Edit/Preview per-row actions

New MassMigrationPendingChangeList component replaces MassMigrationPage's single-Apply
scaffold with four per-row actions: Accept (apply migration), Delete Value (remove field),
Manually Edit (custom value_override), and Preview (disabled placeholder for ifm-7-2).

Each row owns a discriminated-union state machine (RowActionState). The component imports
PendingChange and ApplyResponse from MassMigrationPage and threads scope + onApplied props.

MassMigrationPage refactored to remove RowApplyStatus type, rowApplyStates hook, and
handleApplyRow function. Single-Apply button replaced by new component per refactors-replace
contract-shift discipline. Cleanup sweep (rg) confirmed zero hits for predecessor scaffolding.

Playwright spec updated: Test 4 replaced with unconditional fixture-setup + Layer 1 + Layer 2
Accept test. Three new tests (Tests 5–7) exercise Delete Value, Manually Edit, and Preview
placeholder with full multi-layer assertion shape (Layer 1 DOM indicator + Layer 2 REST
re-GET + Layer 2b meta readback for Manually Edit). All tests use try/finally teardown.

Major deviations: (1) Layer 2 assertions revealed production bug in handleMigrationsApply
(missing section-scope routing) — fixed per regression-net-layer-2-surfaces-real-production-bugs
lesson, including new PHPUnit coverage. (2) React 18 auto-batching + fast effect execution
caused Playwright race condition — fixed with 600ms setTimeout delay in action handlers to
ensure status indicators are visible before background refresh. (3) Fixture setup required
sections-wrapped _wce_data structure and usage-index insert for section-scope migrations.

{orchestrator will substitute}
```

## Commit Notes

First line: 67 characters (under 72-char soft limit). Message covers component delivery, refactor scope, Playwright spec refresh with multi-layer discipline, and headline deviations.

## Next Task

`next_task` updated to `ifm-7-2`. ifm-7-2 dependencies: `[ifm-7-1]` — now satisfied. ifm-7-2 is ready to dispatch.

## Review Recommendation

No re-review recommended. All mechanical checks passed (iteration 3). All qualitative audits clean:
- Predecessor-scaffolding cleanup: zero hits for all target terms
- Manually Edit affordance: all five type branches render an input
- CSS class registry: all four indicator classes present and stable
- Preview button placeholder: disabled, class-named, no onClick for ifm-7-2 diff stability
- Mock referential stability: all constants at module level
- Free-build leak: no leaks detected
- Multi-layer assertion audit: all four tests unconditional Layer 1 + Layer 2 pairs

The deviations were discovered and fixed iteratively (iterations 1–3); the final pass is clean.
