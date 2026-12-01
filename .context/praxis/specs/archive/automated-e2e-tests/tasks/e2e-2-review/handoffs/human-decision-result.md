# Human Decision Result — Phase 2 Review

Timestamp: 2026-05-07T16:52:42Z

## Decision 1: Code Findings — REQUEST_CHANGES

Scope of fixes for review-fix:

- **M1**: Fix. Update `spec.md` Assumption Validation Log entry A5 from `Pending` to `Confirmed` (or `Refined` if cross-suite-run aspect is being deferred), with Validated When = `Phase 2 (e2e-2-1)`, Validation Method describing the storageState materialisation evidence, and Outcome citing byte sizes and rootURLs per the review.
- **M3**: Fix. Update `tasks/index.yaml` `meta.deviation_tracking.current_count` to reflect the actual count of `budget_counted: true` entries (currently 3 from e2e-2-1) and append `e2e-2-1` to `tasks_with_deviations`.

Findings NOT in scope for review-fix (acknowledged but no remediation needed):

- **H1**: Already remediated by orchestrator commit `8ec03d9c [ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep`. The systemic cause flows into Decision 3 (TR1/TR2 reconciliation).
- **M2**: Soft pattern observation. Remediation is structural via Decision 3 / Recommendation 1, not per-task.
- **L1, L2, L3**: Acknowledged. L1 is a defensible choice; L2 feeds Recommendation 5 (moot under Option A); L3 is trivial commit-grain churn.

Note on M3 framing: the human clarified that `expected_per_10_tasks: 4` is a reflection signal (descriptive, not constraining). Going over the expected count does not trigger anything automated — it is intended as a measurement instrument surfaced during /pause or end-of-spec retrospective. The fix is simply to keep the meta-counter and `tasks_with_deviations` accurate; the "budget nearly used" framing in the review report should be read as descriptive, not as a constraint warning.

## Decision 2: Lessons — APPROVE ALL

- **Action 1**: Approve. Extend `.context/praxis/lessons/cross-source-schema-parity.md`'s examples list to include Playwright project names and storageState paths.
- **Action 2**: Approve as scoped — defer `env-var-timing` lesson capture to Phase 8 (`e2e-8-1`). No action this phase.
- **Action 3**: Approve as no-change — the `test-failures-never-out-of-scope` lesson is comprehensive as authored.
- **Action 4**: Approve as scoped — note about `parallel-mode-debt-vitest-globs.md` and the Playwright touchpoint stays deferred to Phase 8. No action this phase.

## Decision 3: Template Catalogue — APPROVE ALL

- **Recommendation 1 (HIGH)**: Approve **Option A** (lesson wins). Remove the "Failed checks all classified `baseline: true`, no qualitative issues → `pass`" row from the evaluator template's verdict table. Replace TR1's prose with the directive that a `baseline: true` failure is fail-eligible, not pass-eligible. Specific edit target: `.context/praxis/templates/evaluator/prompt.md` lines 122-138 (Baseline-Failure Triage section) and lines 290-300 (verdict rules table). Use the prose from Recommendation 1 Option A in the review report verbatim.

- **Recommendation 2 (high)**: Approve. Broaden TR2's scope in `.context/praxis/templates/generator/general.md` (lines 79-90, Known peer-dependency conflicts section). Add the `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` preflight directive at the top of the section, with the explicit instruction that missing peer dependencies are within scope to fix as part of any task that runs validations against them.

- **Recommendation 3 (medium)**: Approve. Strengthen `.context/praxis/templates/documentation/standard.md`'s Assumption Validation Log update instruction. Convert the contemplative pass into a checklist sub-step: for each row in the log, check whether this task's evidence supports a status change, perform the edit if so, or note the override decision in the documentation handoff.

- **Recommendation 4 (medium)**: Approve. Author a new advisory at `.context/praxis/templates/generator/playwright-spec.md` covering: (a) WHATWG URL trailing-slash invariant for any base URL with subpath; (b) `@wordpress/e2e-test-utils-playwright` two-URL design (instance `baseURL` + module-level `WP_BASE_URL`) with the pre-imports `process.env.WP_BASE_URL` assignment pattern; (c) `node_modules/<pkg>/build-types/` directory as the contract for the v1.45.0 API surface (`storageStatePath` not `storageState`); (d) CJS source-order discipline that makes pre-imports env-var assignment work in Playwright's runner.

- **Recommendation 5 (low)**: Skip — moot under Option A (TR1's stash-test pattern is being removed, not retained with guardrails).

- **Recommendation 6 (medium)**: Approve. Add an explicit step to `.context/praxis/templates/documentation/standard.md` for updating `meta.deviation_tracking.current_count` and `tasks_with_deviations` when per-task `deviations` entries have `budget_counted: true`.

## Routing Summary for Review-Fix

The review-fix step receives this scope:

**Code remediation (M1, M3 only)**:
1. Update `spec.md` Assumption Validation Log entry A5.
2. Update `tasks/index.yaml` `meta.deviation_tracking.current_count` and `tasks_with_deviations`.

**Lesson edits**:
1. Extend `.context/praxis/lessons/cross-source-schema-parity.md` examples list.

**Template edits**:
1. Evaluator template TR1 reconciliation (Option A).
2. Generator template TR2 broadening + npm ls preflight.
3. Documentation template Assumption Log audit checklist.
4. New `templates/generator/playwright-spec.md` advisory.
5. Documentation template deviation meta-counter step.

The review-fix agent should produce a single coherent set of edits and document each in its handoff for the documentation step.
