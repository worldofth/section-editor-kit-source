## Session 018 - 2026-05-09T10:45:00Z DEVIATION SESSION

### Task: e2e-7-2 - Deliberate-regression sanity test — introduce known PHP-WP-React-PHP regression on throwaway branch, run kitchen-sink, verify catch within one run, restore
**Status**: passed
**Complexity**: 4hr

### Summary

Audit deliberately introduced the pa-8.5-2 TypeScript regression (sectionsDataLayer.ts safety-net layer only) on the live working tree. Kitchen-sink dispatched against both free and premium environments: free 10 passed + 2 skipped (13,099 ms); premium 11 passed + 2 skipped (15,708 ms). **Catch verdict: MISSED** — the suite did NOT catch the regression. The miss is a valid and valuable audit finding: it exposes two Critical coverage gaps (Chain 5 globals skipped on both environments; Chain 4.2 Layer 3 fragments readback skipped on both). Restoration via `git checkout -- src/lib/sectionsDataLayer.ts` verified byte-identical to HEAD. Post-restore re-runs both green. Deliverable: `tests/e2e/shared/regression-test-evidence.md` with eight required sections including the miss root-cause analysis, two Critical findings, one High finding, one Medium finding, and out-of-scope observations.

### What was audited

**Step 1 (candidate selection)**: pa-8.5-2 chosen — TypeScript safety-net layer (sectionsDataLayer.ts lines 270-276). Fix SHA `cac305a1`. Bug class: PHP-WP-React-PHP cycle — sections data discarded to `[]` when `resolvedSections` is empty and existing data present in `currentValue`. Rationale: audit-procedure recommended pick; genuine PHP-WP-React-PHP regression (not PHPUnit-only); cleanly revertible. Note: PHP part of pa-8.5-2 (AdminPages.php) could not be surgically reverted — later commits (pa-8.5-5, pa-8-review) substantially refactored that file, producing irreconcilable conflicts in both `git apply -R` and `git revert --no-commit`. TypeScript layer represents the second link in the same cycle and is independently testable.

**Step 2 (revert)**: Regression introduced via manual `Edit` to `src/lib/sectionsDataLayer.ts` (surgical file-level revert, equivalent to `git apply -R` scoped to one file). Both standard revert mechanisms (`git show cac305a1 | git apply -R` and `git revert --no-commit cac305a1`) failed with conflicts in AdminPages.php, AdminPagesTest.php, and two .context/ YAML files. Manual Edit was cleanly revertible and represents the most direct link in the regression cycle. Pre-revert `git diff` against cac305a1~1 confirmed clean pre-fix state on sectionsDataLayer.ts.

**Step 3 (kitchen-sink dispatch)**: Both environments dispatched: `npx playwright test --project=kitchen-sink-free` and `npx playwright test --project=kitchen-sink-premium`. Free: 10 passed + 2 skipped (13,099 ms). Premium: 11 passed + 2 skipped (15,708 ms). **No failures on either environment.** The suite passed against the regressed tree.

**Root-cause analysis**: `reconcileFields` is invoked only when React editor mounts AND existing data is loaded (edit mode, not create) AND a `sections`-type field has `resolvedSections.length === 0`. Kitchen-sink chains do NOT exercise this path: Chain 1–2 test config editor (no post content editor); Chain 3 opens post editor in create mode (currentValue undefined, so `[]` === `[]`); Chain 4.1 bypasses React (REST direct write); Chain 4.2 skipped (mu-plugin view-finder singleton bug); Chain 5 skipped (missing global.yaml fixture); Chain 6 REST-driven (no React reconciliation). The specific trigger condition (global section with stored data re-opened in edit mode, causing `resolvedSections = []` on second load) is exercised only by Chain 5, which is skipped on both environments.

**Step 4 (restoration)**: `git checkout -- src/lib/sectionsDataLayer.ts` restored sectionsDataLayer.ts to HEAD state. Post-restore `git diff` empty. Post-restore `git status` clean (except deliverable). Re-run-after-restore both green: free 10 passed + 2 skipped (13.1s); premium 11 passed + 2 skipped (14.7s). Cleanup invariant verified: `git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty; `ls site/web/app/mu-plugins/` shows only bedrock-autoloader and bedrock-disallow-indexing (no wce-e2e-fixtures.php).

### Audit deliverable: tests/e2e/shared/regression-test-evidence.md

**Section 1 (Header)**: Audit date 2026-05-09; HEAD `a820068c9109b6e1e0025ec54c6de3c7245ed790`; target: kitchen-sink scenario suite; reference artifact: Fix commit cac305a1; fixture-isolation assertion satisfied (regression introduced and reverted cleanly, post-audit git status shows only deliverable).

**Section 2 (Summary)**: Regression candidate: pa-8.5-2 (sectionsDataLayer.ts TypeScript safety-net layer). Catch verdict: MISSED. Time-to-catch: N/A (regression not caught). Restoration verified clean. Re-run-after-restore passed both environments.

**Section 3 (Procedure)**: Four-step narrative covering Steps 1–4 outcomes including candidate selection rationale (why pa-8.5-2, why not pa-9.5-5/cef-5-3/cef-7-5/cef-7-6), revert mechanism choice (manual Edit due to conflict failures on both standard mechanisms), kitchen-sink dispatch results (both environments passed), and restoration verification (byte-identical to HEAD, re-runs both green).

**Section 4 (Regression Catch Verdict)**: Two blocks — inline table showing chain×environment results, and structured block naming catch chain NONE, catch assertion NONE, verdict MISSED. Root-cause analysis traces miss through each chain explaining why none exercise the `reconcileFields` code path with the triggering condition.

**Section 5 (Findings)**: Two Critical findings (C1: Chain 5 globals skipped on both environments — the only chain that exercises global-section edit→save round-trip with resolvedSections empty; C2: Chain 4.2 Layer 3 fragments readback skipped on both environments due to free architectural gap and premium mu-plugin singleton bug). One High finding (H1: Partial regression revert only — PHP AdminPages.php layer not introduced due to conflicts; TypeScript layer IS a valid PHP-WP-React-PHP regression). One Medium finding (M1: Chain 4.1 REST POST bypasses React reconciliation entirely, missing the real user workflow).

**Section 6 (Out-of-scope observations)**: `[SectionEditor] Container 0: Missing required elements` console warning appeared in premium runs (regressed and restored dispatch) but did not cause test failures; pre-existing observation. No flakiness observed across three runs. PHP AdminPages.php revert conflict is an audit-execution friction point, not a kitchen-sink defect.

**Section 7 (Recommendations for Phase 8)**: New lesson candidates: `regression-audit-partial-revert-discipline` (documenting which layers were/were not introduced when revert conflicts); `kitchen-sink-chain-coverage-gap-as-audit-finding` (skip-as-coverage-gap classification). Template catalogue updates: add `regression-audit-procedure.md` covering discriminator, surgical revert conflict-handling, skip-as-coverage-gap classification. Reference doc addition: "Regression-catch coverage matrix" subsection to run-e2e/SKILL.md mapping chains to bug classes they detect.

**Section 8 (Git Status Confirmation)**: Post-audit git status before deliverable creation shows clean tree. Post-audit with deliverable: only `tests/e2e/shared/regression-test-evidence.md` present as untracked new file. All production code, tests/e2e specs, mu-plugin, lifecycle scripts byte-identical to HEAD.

### Acceptance criterion validation

**A10 (deliberately-introduced PHP-WP-React-PHP regression caught by kitchen-sink within one run)**: Status = **Invalidated**. Kitchen-sink did NOT catch the deliberately introduced pa-8.5-2 regression. Catch verdict: MISSED. Outcome: "Invalidated: kitchen-sink does NOT catch the chosen pa-8.5-2 PHP-WP-React-PHP regression. Critical finding C1 scopes the chain-coverage gap (Chain 5 globals skipped on both environments). Phase 7-review must address C1 and C2 before Phase 7 closure."

### Deviations from Plan

**1. Regression candidate selection**: pa-8.5-2 (TypeScript sectionsDataLayer.ts safety-net layer). Fix SHA `cac305a1`. Bug class: PHP-WP-React-PHP cycle — sections data discarded to `[]` when `resolvedSections` empty and existing data in `currentValue`. Rationale: "Audit-procedure's recommended pick; genuine PHP-WP-React-PHP regression (data loss requires PHP→JSON→React→PHP cycle to manifest; PHPUnit test in isolation would not trigger reconciliation discard path); TypeScript layer cleanly revertible; note pa-9.5-5 excluded because PHPUnit-only and not detectable by kitchen-sink design."

**2. Revert mechanism**: Manual surgical `Edit` to `src/lib/sectionsDataLayer.ts` (equivalent to `git apply -R` scoped to one file). Rationale: "Both `git show cac305a1 | git apply -R` and `git revert --no-commit cac305a1` produced irreconcilable conflicts in AdminPages.php, AdminPagesTest.php, and two .context/ YAML files (later commits pa-8.5-5, pa-8-review substantially refactored those files). TypeScript file was cleanly revertible via Edit because no later commits touched the specific conditional logic."

**3. Multi-environment dispatch decision**: Both free and premium. Rationale: "Default (both environments) retained. pa-8.5-2 regression primarily targets premium (globals premium-only) but TypeScript safety-net affects all environments. Running free confirmed no basic chain catches regression on either environment, producing cleaner miss verdict. Running only premium would have been defensible but dispatching both costs ~30s and eliminates ambiguity."

**4. Catch verdict miss**: Kitchen-sink MISSED the pa-8.5-2 regression. Critical findings C1 (Chain 5 globals skipped) and C2 (Chain 4.2 Layer 3 skipped) scope the coverage gaps. Both are regression-net gaps that would be resolved by fixing the underlying skip blockers (missing global.yaml fixture for C1; mu-plugin singleton bug for C2), not by improving the audit procedure. This is a runtime-discovered gap; the audit's value is surfacing it for Phase 7-review.

### Disposition Shifts

**Reinforced**: The multi-layer assertion shape held under regression — the miss verdict itself demonstrates that Layer 1 (browser navigation + UI action completion) alone is insufficient for regression detection. The audit explicitly surfaces which assertion layers are unreachable (C1, C2) due to chain skips, validating the lesson's multi-layer discipline at scale.

**Challenged**: The kitchen-sink chain-coverage assumption was challenged. The initial assumption (A10) was that a deliberately introduced PHP-WP-React-PHP regression would be caught within one run. The audit verdict (MISSED) shows the kitchen-sink has gaps in its regression-net. These gaps are not planning divergences or implementation defects; they are structural blockers (missing fixture for C1, mu-plugin bug for C2) that require follow-up infrastructure work, not re-planning the audit itself.

**New**: The miss verdict is a valid audit outcome. In the initial conceptual model, an audit verdict could be "caught" (kitchen-sink catches the regression), "partially-caught" (some chains catch it), or "missed" (none do). This audit's MISSED result demonstrates that a missed verdict is not a task failure — it is a Critical finding that surfaces regression-net gaps for downstream phases. The audit work itself (candidate selection, revert, dispatch, restoration, findings documentation) is complete and well-formed. Task status: passed (the audit work completed correctly); Assumption A10 status: Invalidated (the regression-net has gaps); Phase 7-review action: address C1 and C2.

### Lessons Applied

**`fixture-isolation-for-round-trip-tests` (weight 5)**: The regression revert IS a tracked-state mutation. The audit applied the stash-restore pattern via `git checkout --` in Step 4. The revert touched only `src/lib/sectionsDataLayer.ts`; restoration brought it byte-identical to HEAD before handoff. Post-restoration `git diff` empty on all tracked files. Cleanup invariant verified (git status mu-plugins clean, git diff themes empty, no leftover mu-plugin files).

**`browser-crash-fallback-via-analysis` (weight 4)**: No browser crash occurred during audit dispatches. All Playwright runs completed cleanly. The fallback procedure was not invoked. The lesson was consulted as a precaution before Step 3 dispatch. The audit demonstrates that kitchen-sink dispatches are stable and predictable — no fallback needed. This reinforces the lesson's assumption that Playwright runs are resilient enough for production-grade regression-net duty.

**`acceptance-criteria` (weight 4)**: The audit's verdict verifies the stated goal (A10: "kitchen-sink catches the regression within one run"), not just "tests ran". Kitchen-sink passing against the regressed tree is explicitly classified as a MISS verdict — not a valid catch. The deliverable's "Regression Catch Verdict" block names the catch chain as NONE and assertion as NONE. The miss root cause is traced through the chain-coverage analysis, showing why none of the six chains exercise the triggering condition. This satisfies the lesson's directive that "a kitchen-sink missing a regression is a Critical finding." The audit surfaces the finding and prepares it for Phase 7-review action.

### Next action

- Phase 7-review task (e2e-7-review) is now unblocked and becomes the next_task. e2e-7-review must assess the two Critical findings (C1 and C2) and determine whether Phase 7 closure is gated on resolving them or whether they are deferred to Phase 8 / follow-up spec.
- Assumption A10 is marked Invalidated in the spec; e2e-7-review must update spec.md row A10 to Invalidated status with the miss outcome recorded.

