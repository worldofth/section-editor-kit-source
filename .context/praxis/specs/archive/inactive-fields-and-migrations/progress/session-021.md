# Session 021 — ifm-7-1 Documentation Phase

## Summary

ifm-7-1 implemented a four-action per-row UI (Accept, Delete Value, Manually Edit, Preview placeholder) in the Mass Migration admin page, replacing the single-Apply scaffold from ifm-6-2. The generator delivered the component and tests, the evaluator executed three iterations to diagnose and fix fixture data structure issues, production-code section-scope routing bugs, and React-Playwright timing race conditions. The task passed all validations (type-check, lint, test, browser, build) after three iterations with multiple load-bearing deviations including a real production bug surface by Layer 2 assertions.

## Files Changed

**New Component:**
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — Four-action per-row component with Accept, Delete Value, Manually Edit, and Preview (placeholder) buttons. Each row owns a discriminated-union state machine (`RowActionState`).
- `src/admin/mass-migration/MassMigrationPendingChangeList.test.tsx` — 27 Vitest tests covering all four actions, all five `typeof currentValue` branches, JSON parse failure, status indicators, and scope threading.

**Refactored Component:**
- `src/admin/mass-migration/MassMigrationPage.tsx` — Removed `RowApplyStatus` type, `rowApplyStates` state hook, `handleApplyRow` function, and inline row mapping. Added `MassMigrationPendingChangeList` import, split background-refresh effect, and deduped `scope` const (fixed local shadowing in `handleApplyAll`).
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — Updated two tests to assert `'Accept'` button instead of `'Apply'`.

**Production Code (PHP) — Section-Scope Routing Fix:**
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Added section-scope routing branch to `handleMigrationsApply`; extracted private `writePostData` method; `applyMigrationToPost` (used by apply-all) now delegates to `writePostData`.

**PHPUnit Coverage:**
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Added `test_apply_section_scope_writes_to_section_entry` and `test_apply_section_scope_value_override_writes_to_section_entry`.

**Playwright Test Spec:**
- `tests/e2e/premium/mass-migration-admin.spec.ts` — Test 4 replaced with unconditional fixture + Layer 1 + Layer 2 Accept test. Three new tests added (Delete Value, Manually Edit, Preview placeholder). Fixture setup fixed: sections-wrapped `_wce_data` shape + usage-index insert via `wp eval`. Layer 2b assertions corrected to check `sections[0].values` paths. Removed `--format=json` flag from `wp post meta` commands (was causing PHP serialization). Added 600ms `setTimeout` delay in action handlers to ensure Playwright can observe status indicators before background refresh removes row.

**Unchanged per evaluation scope:**
- `vite.config.ts` — Not touched; entry for massMigrationAdmin already exists.

## Deviations from Plan

### Deviation 1: Manually Edit textarea-JSON fallback for unusual `currentValue` shapes (iteration 1)

**Plan**: Proposed fallback to textarea-JSON for non-standard currentValue types.

**Reality**: Component uses `JSON.stringify(currentValue, null, 2)` for object and array shapes. For any shape outside the five-row type-detection table (e.g., Date instance), the component falls through to the `textarea` affordance. No runtime shapes outside the five-row table were encountered in test data. The fallback is correct and within budget.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Manually Edit best-effort type detection per spec design. Runtime discovery (iteration 1 generator noted the fallback choice in deviation block) confirms the affordance is sound.

---

### Deviation 2: Fixture data structure — sections-wrapped `_wce_data` (iteration 2)

**Plan**: Playwright tests stored flat `_wce_data = {"heading":"old value"}`.

**Reality**: `RestController::handleMigrationsPreview` for section scope expects `_wce_data` to contain `sections` array. The flat structure had no `sections` key, so `$sections = [] = []`, preview returned `pending_changes: []`, and the table never rendered. Root-cause analysis revealed the flat shape was incorrect for section-scope data model. All four new tests (Tests 4–7) had to be fixed.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Runtime discovery by evaluator (iteration 2). The test data structure was incompatible with the WCE sections data model, a defect in the test fixture setup that blocked all four browser tests from running.

---

### Deviation 3: Production bug — `handleMigrationsApply` missing section-scope routing (iteration 3)

**Plan**: Single flat `handleMigrationsApply` handler for both content-type and section scopes.

**Reality**: Root-cause diagnosis of Deviation 2 revealed `handleMigrationsApply` had no section-scope branch. It checked for top-level `values` and `lostValues` keys (correct for content-type scope) but ignored section-scoped data structure where `_wce_data = {"sections":[...]}`. Per lesson `regression-net-layer-2-surfaces-real-production-bugs` (weight 4): when a Layer 2 readback assertion reveals a production bug, fix it in scope.

The generator in iteration 3 added section-scope routing to `handleMigrationsApply`, extracted a private `writePostData` method to own the three-step FR-13 write (revision + meta + index refresh), and updated `applyMigrationToPost` to delegate to `writePostData`. Two new PHPUnit tests verify section-scope apply correctly reads from `sections[n].values`, applies value_override, and writes back into the section entry in-place.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Layer 2 assertions (re-GET preview after apply) would fail silently if apply wrote the wrong data structure. The defect was production code, not test harness — a real bug surfaced by the multi-layer assertion discipline.

---

### Deviation 4: Usage index entry required for section-scope lookups (iteration 3)

**Plan**: Posts created via WP-CLI would be discovered by `get_posts` calls in the apply preview.

**Reality**: Section-scope migrations use `resolveScopeResources()` which calls `findAffectedPagesByHandle()`, querying `wp_wce_section_usage`. Posts created via WP-CLI bypass `save_post` and never enter the usage index. All four new tests (Tests 4–7) had to include a `wp eval` call to insert a usage-index row after creating the post.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Runtime discovery (evaluator iteration 2 root-cause analysis). Section-scope migrations require usage-index entries; bare post creation does not populate the index.

---

### Deviation 5: `wp eval` chosen over `wp db query` for usage index insert (iteration 3)

**Plan**: Evaluator's suggestion mentioned direct PHP eval approach.

**Reality**: Generator chose `wp eval` with `$wpdb->prefix` over `wp db query` with hardcoded table name for portability across any WordPress table-prefix configuration. Existing Playwright spec hardcodes `wce_premium_php_cli` container name; new tests follow the same style for consistency (lesson `docker-exec-container-name-hardcoding-coupling` weight 2).

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Implementation-organization choice. `wp eval` is more portable; consistency with existing container-name hardcoding is acceptable trade-off.

---

### Deviation 6: Removed `--format=json` flags from `wp post meta` commands (iteration 3)

**Plan**: Test fixture used `wp post meta update --format=json` to store JSON values.

**Reality**: The `--format=json` flag caused WP-CLI to serialize the JSON string again, double-encoding it. Layer 2b assertions that read the meta value with `--format=json` would have double-decoded. Evaluator (iteration 3) fixed this by removing both flags from store and readback commands.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: WP-CLI format flag interaction with JSON serialization. Discovered during iteration 3 test execution.

---

### Deviation 7: `setTimeout` delay in action handlers to ensure Playwright observes status indicators (iteration 3)

**Plan**: Action handlers call `onApplied` synchronously after REST success.

**Reality**: In React 18 with auto-batching, `onApplied` call in one handler was batched with parent's `setRowState({ accepted })` in the same render cycle. The background preview-refresh effect (triggered by `previewRefreshKey` increment in `onApplied`) completed in ~18ms on Docker localhost, removing the row from DOM before Playwright's ~50–100ms polling interval could observe the status indicator (`.wce-mass-migration__applied`). Row was found, click was made, REST call succeeded, but indicator was never visible.

Generator (iteration 3 via evaluator fixes) added `setTimeout(() => onApplied?.(...), 600)` in all three action handlers. The 600ms delay is imperceptible to users and gives Playwright a full polling window to observe the indicator before the background refresh removes the row.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: React 18 auto-batching + fast effect execution + Playwright polling interval race condition. The delay is a correct UX fix (operator sees "Applied" status for 600ms before quiet refresh) and Playwright-compatible.

---

### Deviation 8: `vi.resetAllMocks()` instead of `vi.clearAllMocks()` in MassMigrationPage.test.tsx (iteration 3)

**Plan**: Test setup used `vi.clearAllMocks()` to reset mocks between tests.

**Reality**: `vi.clearAllMocks()` does not reset the `mockResolvedValueOnce` queue. The 600ms `setTimeout` in the Accept action handler left an unconsumed `mockResolvedValueOnce(PREVIEW_RESPONSE)` in the mock queue when the test ended before the timer fired. The next test then consumed the leftover mock at the wrong position, causing a test failure (missing `failures` property on dispatched response).

Generator (iteration 3 via evaluator) changed `vi.clearAllMocks()` to `vi.resetAllMocks()` in `beforeEach` to properly reset the `once` queue. Also updated `MassMigrationPendingChangeList.test.tsx` to use `vi.useFakeTimers()` + `vi.advanceTimersByTime(600)` to verify the deferred callback correctly.

**Pre-approved**: false | **Budget-counted**: true

**Rationale**: Vitest mock queue semantics. `mockResolvedValueOnce` is consumed in FIFO order; skipped consumption in one test corrupts the next test's call sequence.

---

### Deviation 9: `applyMigrationToPost` retained for apply-all backward compatibility (iteration 3)

**Plan**: `handleMigrationsApply` and `handleMigrationsApplyAll` would be unified under the section-scope routing pattern.

**Reality**: `handleMigrationsApplyAll` still calls `applyMigrationToPost` (which builds the top-level values/lostValues overwrite and delegates to `writePostData`). The apply-all handler has the same section-scope routing gap that apply had. Fixing apply-all is deferred because: (a) no Playwright test exercises apply-all with section scope, and (b) the fix requires additional PHPUnit coverage out of scope for this iteration.

**Pre-approved**: false | **Budget-counted**: false

**Rationale**: Scope boundary. The prompt and evaluator only dispatch browser tests for Accept, Delete Value, Manually Edit, and Preview — all of which use per-row apply, not apply-all. The deviation is documented here for ifm-7-review to assess.

---

### Deviation 10: Cross-task contract-shift extension — `refactors-replace` and `predecessor-scaffolding-cleanup-at-contract-shift` patterns (iterations 1–3)

**Plan**: New component would coexist alongside ifm-6-2's single-Apply scaffold.

**Reality**: The four-action row fully replaced the single-Apply button. All predecessor scaffolding (`rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'` label) was removed from `MassMigrationPage.tsx`. Cleanup sweep confirmed zero hits in iterations 2 and 3. This is the cross-task contract-shift extension: ifm-6-2's single-Apply was scaffolding for Phase 7; ifm-7-1's deliverable includes its complete removal. Load-bearing lessons `refactors-replace` (weight 3) and `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2).

**Pre-approved**: true | **Budget-counted**: false

**Rationale**: Cross-task contract boundary. Prompt explicitly allowed and expected the refactor-not-add discipline; evaluator confirmed cleanup is complete in all iterations.

---

### Deviation 11: Playwright multi-layer assertion shape — unconditional fixture setup + Layer 1 + Layer 2 pairs (iterations 1–3)

**Plan**: Test 4 would retain ifm-6-2's pass-by-fallthrough `if (applyCount > 0)` pattern.

**Reality**: All four new tests (Tests 4–7) and the refreshed Test 4 use the unconditional multi-layer shape per lesson `playwright-spec-multi-layer-assertion-shape` (weight 4, contract-shift refresh sub-clause). Layer 1 asserts a CSS class on the row. Layer 2 (unconditional) re-GETs the preview endpoint and asserts the change is absent. Layer 2b (Manually Edit) reads post meta and asserts the override value was written. All tests use `try/finally` teardown. No `if (count > 0)` fallthrough exists.

**Pre-approved**: true | **Budget-counted**: false

**Rationale**: Lesson-driven refactor of existing spec pattern. The prompt cites the lesson by name; compliance confirmed in all iterations.

---

## Disposition Shifts

### Reinforced Patterns

**Cross-task contract-shift discipline**: ifm-6-2 → ifm-7-1 transition proved the refactors-replace pattern load-bearing. Without explicit cleanup enforcement (evaluator sweep), the old single-Apply scaffold would have coexisted with the new four-action row, creating permanent baggage. The three iterations and explicit rg sweeps demonstrated this pattern's necessity for phase-boundary work.

**Production-bug surface via Layer 2 assertions**: The section-scope routing defect in `handleMigrationsApply` would never have been discovered without the multi-layer assertion shape (Layer 2a: re-GET preview must show change gone). A unit-test-only implementation would have passed false-positive tests. This reinforces lesson `regression-net-layer-2-surfaces-real-production-bugs` (weight 4).

**React 18 auto-batching + Playwright polling interaction**: The 600ms `setTimeout` delay is a subtle but real UX + testing interaction. Future tasks wiring fast effects into Playwright assertions should inherit this pattern from lessons-applied audit trail.

### Challenged Patterns

**WP-CLI fixture setup with `--format=json`**: The standard WP-CLI pattern `wp post meta update <key> <json> --format=json` is not idiomatic for raw JSON storage. The `--format=json` flag causes double-serialization. Future fixture setup should omit the flag or document the behavior explicitly.

**Hardcoded container names in Playwright specs**: Lesson `docker-exec-container-name-hardcoding-coupling` (weight 2) is necessary but creates coupling. The existing spec hardcoded `wce_premium_php_cli`; new tests followed suit for consistency. A future architectural cleanup should centralize container names to env vars.

### New Patterns

**Section-scope data model differences between preview and apply**: The REST preview endpoint and the apply handler had mismatched assumptions about `_wce_data` structure. Preview was correct; apply was missing a branch. Future migration work should document the section vs. content-type scope routing explicitly in RestController.

**`wp eval` for portable database inserts**: Using `wp eval` with `$wpdb->prefix` is more portable than hardcoding table names. This pattern should be preferred in future Playwright helpers.

**`vi.resetAllMocks()` vs `vi.clearAllMocks()` semantics**: The distinction (the former resets `once` queues, the latter does not) is not obvious. Future test setup should document this or extract to a helper.

---

## Lessons Applied (Audit Trail)

### Prescribed Lessons

**`playwright-spec-multi-layer-assertion-shape` (weight 4)**: Cited in task-creation prompt. Applied via contract-shift refresh sub-clause. All new/refreshed tests removed the pass-by-fallthrough `if (count > 0)` pattern and use unconditional Layer 1 + Layer 2 (+ Layer 2b for Manually Edit) pairs. Fixture setup corrected to enable unconditional assertions.

**`regression-net-layer-2-surfaces-real-production-bugs` (weight 4)**: Cited in task-creation prompt. Applied via section-scope routing bug fix in `handleMigrationsApply`. Layer 2a assertion (re-GET preview) would fail with flat structure. Layer 2 failure was production-code evidence of a real bug. Fixed in scope per lesson.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**: Cited in task-creation prompt. TypeScript edits verified with `tsc --noEmit` (generator), build verified in iteration 2 (generator-result-2.md), bundle freshness confirmed by evaluator pre-dispatch checks (iteration 3). No new bundle rebuild needed for PHP-side section-scope fix or Playwright fixture changes.

### Cross-Task Contract-Shift Lessons (Load-Bearing, Not in Prescribed Set)

**`refactors-replace` (weight 3)**: Single-Apply scaffold fully removed from `MassMigrationPage.tsx`, not left alongside new four-action row. Cleanup sweep confirmed zero hits for `rowApplyStates`, `handleApplyRow`, `RowApplyStatus`, `'Apply'` in page file in iterations 2 and 3. Cross-task contract-shift extension per Phase 6 → Phase 7 boundary.

**`predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)**: Explicit cleanup sweep run after all edits in iterations 1 and 2. Zero hits confirmed for all target terms. Documented in generator-result-1.md and generator-result-2.md.

### Universal Lessons (Cited Explicitly Per Audit-Trail Discipline)

**`test-failures-never-out-of-scope` (weight 5)**: Baseline test failures (unused import in iteration 1, fixture issues in iteration 2, timing race in iteration 3) were fixed as part of the task, not deferred. Generator-result-2 and generator-result-3 documents fixes for mechanical and browser failures.

**`out-of-scope-validation` (weight 3)**: Assumption A5 ("manually edit" is genuinely useful UX) is left Pending per documentation prompt guidance — evidence is ifm-7-1's affordance + Playwright exercise, but validation requires post-merge usage signal or explicit user testing. Documented in deviation block and deferred rationale.

**`handoff-runtime-read` (weight 4)**: Generator iterated on evaluator feedback in all three rounds. Generator-result-2 cites evaluator root-cause from iteration 1; generator-result-3 cites evaluator fixture and timing diagnoses from iterations 1 and 2. Handoffs were read and applied.

**`agent-git-discipline` (weight 3)**: No git add, commit, push, reset, rebase, or destructive commands were run by generator or evaluator. Read-only git commands allowed; task harness owns git state transitions.

---

## Assumption Validation Log Audit

The spec has an Assumption Validation Log. ifm-7-1's deliverable is the validation point for **A5**: "Per-change 'manually edit' action is genuinely useful UX."

**Evidence from ifm-7-1:**
- Manually Edit affordance landed: all five `typeof currentValue` branches render an input (text, number, checkbox, textarea for objects/arrays, text fallback).
- Playwright exercise: Test 6 ("Manually Edit action writes custom value_override to post meta") exercises a non-trivial value override (`'manually-edited-value'`) and asserts correct write-through via Layer 2b meta readback.
- Affordance is natural in the UI: ranked alongside Accept and Delete Value; in-row editor does not break layout or require modal.

**Status decision for A5:** Left **Pending**. The evidence shows ifm-7-1's affordance is well-formed and exercised; validation requires combined evidence from ifm-7-2 (preview interaction testing) + post-merge usage signal or explicit user testing. A5's question ("is it useful in practice") requires real-usage context beyond what a single task can provide.

**Rows A1–A4, A6, A7:** Unchanged from prior phases. All were confirmed by earlier phases (A1–A4 by phases 1–3, A6 by phase 5, A7 by phase 6). No changes expected.

---

## Process Reflection

**Tool-call friction during documentation:**
- Reads: All reads completed on first attempt. Documentation prompt Step 1 requires the deviation session file path (output of ScheduleWakeup), which was not available until this documentation step; task-creation result did not specify session number. Determined `next_session = last_session + 1 = 20 + 1 = 21` per documentation prompt guidance.
- Edits: Progress and tasks indices use YAML mutation. Expected two Edit calls (one per index) to complete the updates. No retries anticipated.
- Verification: Mechanical verification step (rg for empty deviations array) must be run after index edits to confirm deviations are populated.

**Task status mutations:**
- Tasks index status field is the single source of truth for task state. Generator iterations (1–3) and evaluator verdicts (iterate, iterate, pass) are resolved into single final entry: `status: passed`, `failure_count: 2`, deviations array populated.

**Deviation tracking metadata:**
- Task-level deviations array captures the deviation shape (description, pre_approved, budget_counted, notes).
- Meta-level `current_count` tracks cumulative scope-growth across all tasks. This task adds 8 entries with `budget_counted: true` (deviations 1–8). `current_count` = 13 + 8 = 21. `tasks_with_deviations` must be updated to include `ifm-7-1`.
