# Session 005 - 2026-05-07T17:40:00Z

## Task: e2e-2-review - Phase 2 review — auth setup + project topology

**Status**: passed
**Complexity**: 1hr
**Type**: review-fix (REQUEST_CHANGES path)

## Summary

Phase 2 review REQUEST_CHANGES verdict received and remediated. The review surfaced three findings (one High, two Medium) and six template-evolution recommendations. Review-fix applied all human-approved scope: two code-trail edits (spec.md Assumption Validation Log A5 update, tasks/index.yaml deviation meta-counter), one lesson extension (cross-source-schema-parity with Playwright examples), and four template edits plus composition-diagram synchronisation (evaluator TR1 reconciliation Option A, generator TR2 broadening, documentation Step 3a + 3b Assumption Log audit + deviation meta-counter instructions, and new playwright-spec.md advisory). All mechanical validations remained green at HEAD (type-check, lint, test, build — no source code was modified). Phase 2 is now clean and Phase 3 (Fixture infrastructure) is unblocked.

## Review Findings and Resolution

### Critical Findings
None.

### High Findings

**H1: e2e-2-1 was passed under the now-superseded "baseline: true permits pass" convention; iteration 4's evaluator recorded typecheck failed, test failed, build failed and still returned verdict pass.**

The proximate cause was the missing `@testing-library/dom` peer dependency of `@testing-library/react`, which caused type-check and test validation to fail. The orchestrator's separate commit `8ec03d9c [ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep` remediated this during evaluator iteration 1. Review re-validated all four gates green at HEAD (type-check exit 0, lint exit 0, tests 1761/1761 pass, build exit 0).

The systemic cause flows into template evolution: the Baseline-Failure Triage (TR1) section of `.context/praxis/templates/evaluator/prompt.md` explicitly authorised `verdict: pass` when failed checks were all classified `baseline: true`. The new lesson `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5, weight-class fundamental) explicitly forbids this. TR1 has been reconciled per human approval (Option A: the lesson wins; stash-test pattern is diagnostic-only, not verdict-shifting).

**Status**: H1 is not a finding requiring review-fix scope (orchestrator's commit already landed); the systemic response is the TR1 template reconciliation.

### Medium Findings

**M1: Assumption Validation Log entry A5 in spec.md still showed "Pending" despite Phase 2's browser phase passing cleanly with both storageState files materialised and re-readable.**

The Phase 2 evidence supports validation: `playwright/.auth/free.json` (2044 bytes, 7 cookies, rootURL `…/index.php?rest_route=/`); `playwright/.auth/premium.json` (2215 bytes, 8 cookies, rootURL `…/wp-json/`); both setup projects exited 0; cookie-domain spot-check confirmed no cross-environment contamination (no `free.` subdomain in premium.json).

**Status**: FIXED. The A5 row was updated (file `.context/praxis/specs/automated-e2e-tests/spec.md` line 67). Set `Current Status` from `Pending` to `Refined` (the cross-suite-run survival aspect is deferred; only the single-run REST-login-produces-valid-storageState half is validated). Set `Validated When` to `Phase 2 (e2e-2-1)`. Set `Validation Method` to a description of the storageState materialisation evidence. Set `Outcome` to a one-sentence confirmation citing the byte sizes and rootURLs.

**M2: Iteration-1 evaluator pre-classified the `@testing-library/dom` baseline failures based on commit-history analysis rather than running stash-test independently, then carried that classification forward through iterations 2-4 without re-running the stash test.**

This is a soft pattern observation that becomes load-bearing under the new lesson. The carry-forward was locally rational under TR1 as previously written (unchanged diff → unchanged error set → no new signal from re-running). Under the new lesson, however, the chain is the failure.

**Status**: NOT IN REVIEW-FIX SCOPE. M2 remediation is structural (TR1 template reconciliation), not per-task. The orchestrator has approved this finding as out-of-scope for review-fix; the systemic response is the TR1 revision.

**M3: The meta-counter `deviation_tracking.current_count` was left at 0 despite e2e-2-1 adding three budget-counted deviations (storageState API parameter, trailing slash, WP_BASE_URL env timing).**

The `tasks_with_deviations` array was also empty; without the meta-counter being maintained, the spec-level budget signal (`expected_per_10_tasks: 4`) cannot be checked.

**Status**: FIXED. The `meta.deviation_tracking` block in `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` (lines 35-39) was updated. Set `current_count` from 0 to 3. Set `tasks_with_deviations` from `[]` to `[e2e-2-1]`. The Docker per-site env override deviation remains `budget_counted: false` per its existing `notes` field.

### Low Findings
L1, L2, L3 were acknowledged but out-of-scope for review-fix per human approval. No remediation applied.

## Human Decisions Applied

**Decision 1 (Code Findings)**: Approved M1 and M3 fixes. H1 acknowledged as already remediated by orchestrator commit. M2 and L1-L3 acknowledged, no review-fix scope.

**Decision 2 (Lessons)**: Approved all four lesson actions. Action 1 (extend cross-source-schema-parity.md) applied this phase. Actions 2-4 approved as scoped (defer env-var-timing capture to Phase 8, keep test-failures-never-out-of-scope as-is, defer parallel-mode-debt Playwright note to Phase 8).

**Decision 3 (Template Catalogue)**: Approved all six recommendations. Recommendation 1 (TR1 reconciliation Option A) applied this phase. Recommendations 2-4, 6 applied this phase. Recommendation 5 marked as moot under Option A.

## Remediation Applied

### Code edits (2 files)

1. **spec.md** (Assumption Validation Log A5 update): Updated line 67 with Refined status, Phase 2 evidence, and cross-suite-run deferral note.

2. **tasks/index.yaml** (deviation meta-counter): Updated lines 35-39 with current_count = 3 and tasks_with_deviations = [e2e-2-1].

### Lesson edits (1 file)

1. **cross-source-schema-parity.md**: Extended the "When it applies" bulleted list with a new fifth bullet covering Playwright project names (`setup-free`/`setup-premium`) and storageState paths (`playwright/.auth/free.json`/`playwright/.auth/premium.json`). Style matches existing list; weight (5 / fundamental) unchanged.

### Template edits (5 files)

1. **evaluator/prompt.md** (Recommendation 1 — TR1 reconciliation, Option A):
   - Renamed the Baseline-Failure Triage section heading to `Baseline-Failure Triage (Stash-Test Pattern — Diagnostic Only)`.
   - Rewrote the prose to state: "If a mechanical check fails, the verdict is NOT `pass`. The stash-test pattern is still useful for diagnosing whether the failure is from this diff or pre-existing, but the result is `iterate` (with the failure as a finding for the generator) or escalation to the human (if the failure is environmental and the generator cannot fix it). A `baseline: true` failure is a fail-eligible discovery, not an absolution."
   - References the `test-failures-never-out-of-scope` lesson (weight 5).
   - Removed the verdict-table row "Failed checks all classified `baseline: true`, no qualitative issues → `pass`".
   - Added explicit verdict-table rows for "Any mechanical check fails" at iteration < 3 (→ `iterate`) and iteration = 3 (→ `fail`).

2. **generator/general.md** (Recommendation 2 — TR2 broadening):
   - Added a new directive paragraph at the top of the Known peer-dependency conflicts subsection.
   - Instructs the generator to run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` before starting any task with type-check, test, or build validations.
   - Names the canonical `@testing-library/dom` peer-of-`@testing-library/react` failure mode.
   - References `test-failures-never-out-of-scope` lesson to reinforce the lesson win.

3. **documentation/standard.md** (Recommendations 3 + 6 — Assumption Log audit + deviation meta-counter):
   - Added Step 3a (Assumption Validation Log Audit): A conditional four-point checklist for each row in the log (read row, check evidence, perform edit if status change needed, or note override decision in handoff).
   - Added Step 3b (Deviation Meta-Counter Update): A conditional step to count `budget_counted: true` entries and increment `meta.deviation_tracking.current_count` by `n` (not by 1), plus append task ID to `tasks_with_deviations`. Explicitly carves out pre_approved and orchestrator-level deviations as NOT incrementing.

4. **documentation/deviation.md** (parity edits — same Step 3a + meta-counter shape):
   - Mirrored Step 3a (Assumption Validation Log Audit) for consistency with standard.md.
   - Updated Step 4 (Record the Deviation) to use the count-`budget_counted: true`-entries logic and the same out-of-scope framing.

5. **templates/generator/playwright-spec.md** (Recommendation 4 — new advisory file):
   - Authored a new template file covering four Playwright invariants:
     1. WHATWG URL trailing-slash requirement for any base URL with a subpath.
     2. Two-URL design of `@wordpress/e2e-test-utils-playwright` (instance `baseURL` + module-level `WP_BASE_URL`).
     3. Pre-imports `process.env.WP_BASE_URL` assignment pattern and CJS source-order discipline.
     4. Build-types directory as the contract (storageStatePath not storageState for v1.45.0).
   - Plus a Cross-Source Schema Parity section naming the count-checks (setup-free 4×, free.json 1× + 2×).
   - Includes worked examples referencing e2e-2-1's handoffs.

### Diagram and catalogue synchronisation

**composition-diagram.md**: Three updates:
- Added new entry for `generator/playwright-spec.md` (between `react-island-on-php.md` and `refactor.md`).
- Updated existing entries for `evaluator/prompt.md` and `generator/general.md` to document the TR1 reconciliation and TR2 broadening.
- Added a new paragraph after the "audit_summary block" describing the new Step 3a and Step 3b sub-steps in the Documentation Templates section.

## Validation

No mechanical validations were re-run. The review step had already verified all gates green at HEAD per its independent re-run:
- Type-check: PASS (exit 0, clean)
- Lint: PASS (exit 0, clean)
- Tests: PASS (1761/1761 tests pass)
- Build: PASS (exit 0, vite build completed)

No source code was modified during review-fix — only spec, lessons, templates, and composition diagram. The mechanical gates remain green.

## Phase 2 Closeout

Phase 2 is now clean. The auth setup specs, project topology, cross-source-schema parity, and the live browser run all pass. The orchestrator's `[ce]: fix` commit remediated the proximate harm (missing peer dependency). The review-fix step applied all template-evolution recommendations. All code-trail edits were applied. The lesson extension was applied. Phase 2 is complete and Phase 3 (Fixture infrastructure) is unblocked.

## Re-Review Recommendation Status

Per the review-fix handoff, a re-review was recommended to verify the spec.md edit, tasks/index.yaml edit, lesson extension, template edits, new playwright-spec.md advisory, and composition-diagram synchronisation. However, the orchestrator's documented execution plan is to skip the re-review for this phase because the fix scope is small and surgical, the changes are markdown/YAML only, and type-check still passes (no source code was modified). This decision is noted here for transparency. If the orchestrator chooses to run the re-review, the re-review should verify shape consistency and no stale references in the composition diagram.

## Lessons Applied

The review step and review-fix step applied no lessons as influencing inputs — the remediation was direct response to human decisions. However, the following lessons are now **validated** or **further-developed** by this work:

- **test-failures-never-out-of-scope** (weight 5): Newly authored, cited in TR1 reconciliation and generator TR2 preflight.
- **cross-source-schema-parity** (weight 5): Extended with Playwright examples; Phase 2 validated the generalisation from filter names and SectionConfig schemas to Playwright project names and storageState paths.

## Next Action

Phase 3 tasks (`e2e-3-1`, `e2e-3-2`, `e2e-3-3`) are now unblocked. The phase focuses on fixture infrastructure: test-only mu-plugin (env-gated with fixture registration), fixture tree (.wce.yml, starter sections, post types), and globalSetup/globalTeardown lifecycle integration.

The new `templates/generator/playwright-spec.md` advisory is now available for use in future tasks that depend on `@wordpress/e2e-test-utils-playwright` (Phase 6 spot-checks and Phase 7 kitchen-sink scenario).
