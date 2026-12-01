# Documentation Prompt — e2e-7.5-6: Re-Run e2e-7-2 Audit

You are the documentation step. The generator has executed the deliberate-regression audit re-run; the evaluator has confirmed the verdict matches reality + the A10 edit is consistent + scope-containment is intact. Your job is to record what happened, update task and progress indexes, evaluate diagram impact, and craft a commit message.

You do not modify source code, run tests, or run git commit/push.

## Context

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-6`
- `task_title`: "Re-run e2e-7-2 audit: re-introduce pa-8.5-2 via surgical Edit fallback, dispatch full kitchen-sink, verify catch within one run on Chain 4.3 or Chain 5; restore byte-identical; update spec.md A10 from Invalidated to Confirmed"
- `task_complexity`: 3hr
- `prescribed_lessons`: `[acceptance-criteria, fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis]`
- `diagrams`: `[]`

## Step 1 — Progress session

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded). Use the standard session template; if generator surfaced a deviation (e.g., the surgical Edit needed adjustment for evolved code shape, or an unexpected MISSED verdict surfaced), use the deviation variant.

The session captures:

- **Phase 7.5 closure narrative**: this is the load-bearing acceptance test for assumption A10. Cumulative Phase 7.5 work (Sage activation, view-finder singleton fix, global.yaml fixture, Chain 4.3 React-mode regression-net, M2 audit) was validated by re-running e2e-7-2's audit against the evolved kitchen-sink. The audit's catch verdict (CAUGHT / PARTIALLY CAUGHT / MISSED) is the empirical confirmation that Phase 7.5's structural-gap closures collectively achieved the spec's central thesis.

- **Catch verdict** (cite from generator handoff):
  - If CAUGHT: name the catch chain (e.g., Chain 4.3.1 on premium), the failing assertion (e.g., `expect(wceData.sections).toHaveLength(1)`), the time-to-catch (wall-clock from dispatch start to first failure).
  - If PARTIALLY CAUGHT: document the asymmetry (which environment caught + which didn't and why).
  - If MISSED: this is unexpected — investigate. Likely cause is the Phase 7.5 chains don't reach the regression's failure path, requiring a Phase 7.6 follow-up. The session should clearly flag this as a structural finding.

- **Comparison to e2e-7-2**: contrast Phase 7's MISSED verdict (chain-coverage gap on Chain 5 + Chain 4.2 Layer 3) with Phase 7.5's verdict (per the audit). The narrative arc: Phase 7 surfaced the gap, Phase 7.5 closed it via four targeted closure tasks, this audit confirms the closure achieved the validation goal.

- **A10 status flip applied**: cite the spec.md edit (Invalidated → Confirmed, or PARTIALLY CONFIRMED, or remains Invalidated with new evidence).

- **Restoration verified clean**: `git diff src/lib/sectionsDataLayer.ts` empty post-restore; `git status` shows only the deliverable + spec.md edit + bookkeeping.

- **Re-run-after-restore both green**: confirm the kitchen-sink runs clean against the restored tree on both environments.

Ground in reality: `git status` and `git diff --stat` should show two source-tree files (deliverable + spec.md) plus task-folder bookkeeping.

## Step 2 — Progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-6
    task_title: "Re-run e2e-7-2 audit: re-introduce pa-8.5-2 via surgical Edit fallback, dispatch full kitchen-sink, verify catch within one run on Chain 4.3 or Chain 5; restore byte-identical; update spec.md A10 from Invalidated to Confirmed"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [acceptance-criteria, fixture-isolation-for-round-trip-tests, browser-crash-fallback-via-analysis]
```

Two-step order: write .md first, then edit index.

## Step 3 — Task index

Update `e2e-7.5-6` entry:

1. **status**: `passed` if catch verdict is CAUGHT or PARTIALLY CAUGHT and re-run-after-restore green; `failed` only if a hard fault prevented completion (rare).
2. **failure_count**: increment if failed, unchanged if passed
3. **last_failure_reason**: brief description if failed, empty if passed
4. **current_phase**: 7.5 (no change)
5. **next_task**: after passing, `e2e-7.5-review` (its dependencies — all of e2e-7.5-1 through e2e-7.5-6 — are now passed)

A MISSED verdict from the audit does NOT mean the TASK failed (the audit was executed correctly; the missed catch is a structural finding in the kitchen-sink, not a failure of this audit). The task status is `passed` if the audit ran successfully and produced a structured verdict — even MISSED is a valid verdict. The follow-up (Phase 7.6 or Phase 8) is what handles a MISSED outcome; this task's job is the audit itself.

## Step 3a — Assumption Validation Log audit

This task IS the A10 validation; the spec.md edit is part of the deliverable. The generator already performed the edit. Your job is to:

- Confirm the spec.md A10 edit landed and is consistent with the audit verdict.
- Note the A10 edit in the audit-notes block of the documentation result handoff.

Other A-rows likely unchanged by this task (A1–A9 were mostly resolved before Phase 7.5; A10 is the focus). Walk the log briefly and confirm no other row needs updating.

## Step 3b — Deviation meta-counter update

If the generator's `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` and append the task id.

The surgical-Edit-fallback revert mechanism was named in the task prompt and runbook as the mandated approach (per e2e-7-2's precedent that standard `git revert` produces conflicts). Using it is therefore a pre-approved planner divergence (`pre_approved: true, budget_counted: false`). Do NOT increment the counter for this.

## Step 4 — Diagrams

`diagrams: []`. Skip.

## Step 5 — Commit message

Format `[task-id]: type - summary`. Use `chore` (the deliverable IS the work product; no behavior change to production code):

```
[e2e-7.5-6]: chore - Re-run pa-8.5-2 audit; A10 confirmed via Chain 4.3

Re-execute e2e-7-2's deliberate-regression sanity test against the
evolved Phase 7.5 kitchen-sink. {Catch verdict outcome — e.g., CAUGHT
on Chain 4.3.1 (premium) at <wall-clock> via expect(wceData.sections)
.toHaveLength(1) failing}. Original Phase 7 verdict was MISSED due to
Chain 5 + Chain 4.2 Layer 3 skips; Phase 7.5's view-finder singleton
fix (e2e-7.5-2) + global.yaml fixture (e2e-7.5-3) + Chain 4.3 author
(e2e-7.5-4) closed the chain-coverage gap. Spec.md A10 flipped from
Invalidated to Confirmed. Restoration verified clean; re-run-after-
restore both green.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adjust the summary per actual catch verdict. For PARTIALLY CAUGHT: "A10 partially confirmed via {chain} on {env}; residual asymmetry routed to Phase 8". For MISSED: "A10 still invalidated; structural finding routes to Phase 7.6 closure."

Use your actual model name. Keep first line under 72 characters.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard template. Focus on tool-call friction during indexing/documenting (audit verdict cross-referencing, spec.md A10 row diff inspection).

## Output

Per `.context/praxis/templates/handoff/documentation-result.md`. Populate the `audit_summary` block (this IS an audit-style task with a catch-verdict deliverable):

- Headline: catch verdict (CAUGHT / PARTIALLY CAUGHT / MISSED) + catch chain + environment.
- Standing findings: typically empty for CAUGHT; populated for PARTIALLY CAUGHT or MISSED.
- Named out-of-scope observations: cite from the deliverable's "Out-of-scope observations" section.
- Routes audited: `kitchen-sink-free` and `kitchen-sink-premium` projects.
