# Documentation: e2e-7-2 (deliberate-regression sanity test — audit)

This is the documentation step for an audit task. The deliverable is a markdown findings document at `tests/e2e/shared/regression-test-evidence.md`. The deviation template applies because the regression-candidate selection, revert mechanism choice, and multi-environment dispatch decision are runtime-discovered choices that must be recorded.

Use the **deviation** documentation template at `.context/praxis/templates/documentation/deviation.md` as the structural starting point. Adapt as below.

## Per-task identity

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7-2`
- `task_title`: "Deliberate-regression sanity test — introduce known PHP-WP-React-PHP regression on throwaway branch, run kitchen-sink, verify catch within one run, restore"
- `task_complexity`: `4hr`
- `prescribed_lessons`: `[fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis, acceptance-criteria]`
- `diagrams`: `[]`

## Step 1 — Progress Session File

Use the deviation session template variant from `.context/praxis/templates/session.md`.

The session entry MUST include:

- **Summary**: one-or-two-sentence outcome covering: (a) regression candidate chosen + SHA + bug class; (b) catch verdict (caught / missed / partially-caught); (c) catch chain + assertion if caught; (d) restoration verified clean.
- **What was audited**: the audit narrative — Step 1 (candidate selection); Step 2 (revert); Step 3 (kitchen-sink dispatch); Step 4 (restoration). For each step, the outcome and any friction.
- **Audit deliverable**: name the deliverable file (`tests/e2e/shared/regression-test-evidence.md`); summarise its eight sections; cite the catch verdict block's chain × assertion content.
- **Acceptance criterion validation**: assumption A10 ("a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run") status — Confirmed (catch verdict positive), Refined (partially-caught — kitchen-sink catches the regression but with caveats), or Invalidated (missed — kitchen-sink does NOT catch).
- **Lessons applied**: paragraph per prescribed lesson with how it influenced the audit.

### Deviations from Plan section (mandatory)

Three named deviations:

1. **Regression candidate selection**: name the chosen candidate + SHA + bug class. Quote the rationale from the generator-result handoff. Note that pa-9.5-5 was excluded by selection discriminator (PHPUnit-only).
2. **Revert mechanism**: `git apply -R` or `git revert --no-commit`. Quote the rationale.
3. **Multi-environment dispatch decision**: both / free-only / premium-only. Quote the rationale.

Possibly a fourth deviation if the catch verdict was `missed` or `partially-caught`:

4. **Catch verdict miss / partial**: name the chains that should have caught and didn't; quote the Critical finding from the deliverable. This deviation has `budget_counted: true` because a missed regression is a runtime-discovered gap in the kitchen-sink's regression-net (not a planner divergence).

### Disposition Shifts section

- **Reinforced**: e.g., "the multi-layer assertion shape held under regression — Layer 2 / Layer 3 readback caught the bug class that Layer 1 alone would have silently passed."
- **Challenged**: any pattern that had to be adapted, e.g., "the chain-coverage assumption was challenged — Chain 5 (globals) is the canonical site for global-section data-loss regressions, but the audit dispatch revealed Chain 4 (publish + render) catches first because Layer 3 data-dump readback fires before Chain 5 setup."
- **New**: any new pattern emerging, e.g., "audit-via-git-apply-R is a clean reversible way to introduce regressions in test-bed branches — the no-commit-required shape preserves clean-tree-discipline."

## Step 2 — Update the Progress Index

Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7-2
    task_title: "Deliberate-regression sanity test..."
    status: passed | failed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis, acceptance-criteria]
```

## Step 3 — Update Task Status and Index Fields

Update the e2e-7-2 entry in `tasks/index.yaml`:

1. **status**: passed (catch verdict positive OR catch verdict missed-but-recorded-as-Critical-finding) | failed (per task_status_intent — typically only when the audit deliverable itself is incomplete or the restoration was incomplete).
2. **failure_count**: increment if failed.
3. **last_failure_reason**: brief.

Top-level:

4. **current_phase**: leave at 7. Phase 7 not complete until e2e-7-review passes.
5. **next_task**: recompute. If e2e-7-2 passes, e2e-7-review (depends on [e2e-7-1, e2e-7-2]) is unblocked and becomes `next_task`. If e2e-7-2 fails with failure_count < 3, retry candidate. If failed with failure_count >= 3, surface blocked.

## Step 3a — Assumption Validation Log Audit

The spec's Assumption Validation Log row most directly affected by e2e-7-2 is **A10**:

- **A10 (deliberate-regression catch within one run)**: directly exercised by this task.
  - Catch verdict `caught`: move A10 to **Confirmed**. Validated When = `Phase 7 (e2e-7-2)`. Validation Method = "audit dispatched kitchen-sink against `<regression-candidate>` revert; failing chain `<Chain N>` caught the regression at `<spec file:line>` within `<wall-clock>` ms; restoration verified byte-identical." Outcome = "Confirmed: kitchen-sink catches the chosen PHP-WP-React-PHP cycle regression within one run."
  - Catch verdict `partially-caught`: move A10 to **Refined**. Outcome = "Refined: kitchen-sink catches `<chains caught>`; `<chains missed>` did not catch due to `<reason>`. The regression-net is partial; chain-coverage gaps surfaced as Critical findings in the audit deliverable."
  - Catch verdict `missed`: move A10 to **Invalidated**. Outcome = "Invalidated: kitchen-sink did NOT catch the chosen regression. Critical finding in audit deliverable scopes the chain-coverage gap. Phase 7-review must address before Phase 7 closure."

Other rows possibly affected:

- **A2 (pwtrace sufficiency)**: if the audit invoked the run-e2e route on a failing trace, A2 may move from Pending to Confirmed (the seven-section report was sufficient for the audit to identify the catch chain + assertion).
- **A8 (scope-change-vs-regression heuristic)**: only directly exercised if the heuristic was applied during dispatch (not common for a deliberate-regression audit, since the regression IS the failure cause and there is no spec/task scope to compare against). Most likely Pending.

For each row updated, perform the Edit on `spec.md`. For rows NOT updated, note in the documentation result handoff under "Assumption Log audit".

## Step 4 — Record the Deviation

Append to the e2e-7-2 task's `deviations` array in `tasks/index.yaml`:

```yaml
      - description: "Regression candidate selection: <pa-X-Y or cef-X-Z> (SHA <hash>) — <bug class>. Selected <rationale>; excluded pa-9.5-5 because PHPUnit-only and not detectable by kitchen-sink design."
        pre_approved: false
        budget_counted: false
        notes: "Generator latitude per task plan; spec.md Phase 7 names the candidate list explicitly."
      - description: "Revert mechanism: <git-apply-R | git-revert-no-commit> — <rationale>"
        pre_approved: false
        budget_counted: false
        notes: "Mechanical choice; both shapes are documented in audit-procedure.md."
      - description: "Multi-environment dispatch: <both | free-only | premium-only> — <rationale>"
        pre_approved: false
        budget_counted: false
        notes: "Default per audit-procedure is both; narrowing requires evidence the regression affects only one environment."
      # If catch verdict was missed or partial:
      - description: "Catch verdict: <missed | partially-caught> — kitchen-sink failed to catch <bug class> on chain(s) <Chain N>. Critical finding scopes the chain-coverage gap for Phase 7-review."
        pre_approved: false
        budget_counted: true
        notes: "Runtime-discovered regression-net gap; not a planner divergence. The audit's value is surfacing this; the fix is downstream."
```

**Meta-level**: edit `meta.deviation_tracking`:
- Count `budget_counted: true` entries; increment `current_count`.
- Append `e2e-7-2` to `tasks_with_deviations` if any entry exists.

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

## Step 6 — Craft the Commit Message

Catch verdict positive:

```
[e2e-7-2]: chore - Validate kitchen-sink catches deliberate regression

Audit deliberately introduced <regression-candidate> on a throwaway revert,
dispatched kitchen-sink against both environments, and verified the suite
caught the regression on <Chain N>'s Layer <2/3> assertion at
<spec file:line> within <wall-clock> ms. Restoration verified byte-identical
to HEAD; re-run-after-restore both green. Deliverable:
tests/e2e/shared/regression-test-evidence.md. Assumption A10 confirmed.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

Catch verdict missed (Critical finding):

```
[e2e-7-2]: chore - Audit surfaces kitchen-sink regression-net gap

Audit deliberately introduced <regression-candidate>; kitchen-sink did NOT
catch on <chain expected to catch>. Critical finding in
tests/e2e/shared/regression-test-evidence.md scopes the chain-coverage gap
for Phase 7-review. Restoration verified byte-identical. Assumption A10
invalidated; downstream phases must address before closure.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

## Step 7 — Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` per the template format. Focus on tool-call friction patterns; do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

**Populate the `audit_summary` block**: this is an audit-style task. Read the audit deliverable, extract:

- Headline counts: catch verdict (caught / missed / partially-caught); chains-caught / chains-missed if applicable; per-environment wall-clock; restoration verified.
- Standing high/medium findings from the deliverable's Findings section.
- Named out-of-scope observations from the deliverable's Out-of-scope observations section.
- The audit's chosen regression candidate + SHA.

The block format is:

```yaml
audit_summary:
  audit_type: deliberate-regression-sanity-test
  candidate: <pa-X-Y | cef-X-Z>
  candidate_sha: <hash>
  bug_class: <one-liner>
  catch_verdict: caught | missed | partially-caught
  catch_chain: <Chain N>           # null if missed
  catch_assertion: <file:line>     # null if missed
  catch_wall_clock_ms: <number>    # null if missed
  restoration_verified: true | false
  re_run_after_restore_passed: true | false
  high_findings_count: <n>
  medium_findings_count: <n>
  low_findings_count: <n>
  out_of_scope_observations: [<list of observation titles>]
  recommended_for_phase_8:
    new_lessons: [<list>]
    template_updates: [<list>]
    reference_doc_additions: [<list>]
```
