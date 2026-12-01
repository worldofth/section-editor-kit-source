# Documentation — ifm-review-full

You are the documentation step for `ifm-review-full`, the full-spec review closure task of `inactive-fields-and-migrations`. Follow the canonical flow at `.context/praxis/templates/documentation/review.md` (the review-pipeline-specific variant). This prompt adds closure-phase-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

## Template Variant

This task uses `documentation/review.md` (review-pipeline variant). The task is a review task; the upstream pipeline steps are `review`, `human-decision`, and (conditionally) `review-fix`. The standard implementation-task variants (`standard.md` / `deviation.md`) do not apply — their context contract (`generator_summary`, `evaluator_results`, etc.) does not match this pipeline's shape.

## Closure-Phase Specifics

### Final Phase-999 Review Session

This is the closure-phase review session for `inactive-fields-and-migrations`. Note explicitly in the session summary that:

- The full-spec review (review subagent) produced verdict {APPROVE | REQUEST_CHANGES | BLOCK} on Decision 1
- The human's three decision verdicts (Decisions 1, 2, 3) were recorded in the human-decision handoff
- IF review-fix ran (Decision 1 was REQUEST_CHANGES): which findings were applied inline, which were captured in `follow-up.md`, which spec.md amendments landed, which lesson + template catalogue updates landed
- IF review-fix did NOT run (Decision 1 was APPROVE or BLOCK): the no-op session captures the verdict + the Assumption Validation Log final-status sweep audit outcome
- The next pipeline step is `ifm-final` (PASS) OR the orchestrator halts pending human direction (BLOCK)

### Status / Index Updates (Critical Step)

After verifying the review and (if applicable) review-fix outcomes, walk these updates per the template's Step 4:

1. **`ifm-review-full` task entry** in `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`:
   - **Pass path** (Decision 1 APPROVE OR Decision 1 REQUEST_CHANGES with successful review-fix remediation): `status: passed`. Leave `failure_count` unchanged. Clear `last_failure_reason`. Append any lessons the review-fix step cited as applied to the task entry's `lessons` array.
   - **Fail path** (Decision 1 BLOCK OR Decision 1 REQUEST_CHANGES with unresolved findings): `status: failed`. Increment `failure_count` by 1. Write `last_failure_reason` (e.g., "Decision 1 BLOCK: C1 — TS callsite hardcodes 'page_tabs' enumeration at src/main.tsx:184" or "REQUEST_CHANGES unresolved: H1 + H2 require successor spec scoping per Recommendation").

2. **Top-level `current_phase`**: stays at `999` (already there from `ifm-7.5-review`'s documentation step). No change expected unless the previous step left it at a lower value, in which case advance to `999`.

3. **Top-level `next_task`** computation per the priority order:
   - If `ifm-review-full` is passed AND `ifm-final` is pending with dependencies satisfied → `next_task: ifm-final`
   - If `ifm-review-full` is failed AND `failure_count < 3` → `next_task: ifm-review-full` (retry)
   - If `ifm-review-full` is failed AND `failure_count >= 3` → `next_task: null` (blocked; needs human intervention)

   The expected pass-path outcome is `next_task: ifm-final`.

### Step 3a — Assumption Validation Log Audit (LOAD-BEARING at Closure)

The closure phase is the last opportunity to close every assumption row. Walk the Assumption Validation Log table in `spec.md` (around lines 56–66) as an explicit checklist, NOT as a contemplative pass.

For each row A1–A7:

1. Read the row's `Current Status`.
2. Compare against the final state expected at closure:
   - **A1** (Handle pattern) — Confirmed at Phase 1. Expected: Confirmed.
   - **A2** (save_post bypass + revision) — Confirmed at Phase 6. Expected: Confirmed.
   - **A3** (Dropdown picker UX) — Confirmed at Phase 4. Expected: Confirmed.
   - **A4** (Premium reads free directly) — Confirmed at Phase 5. Expected: Confirmed.
   - **A5** (Manually-edit affordance "used in practice") — Refined at Phase 7 (per Phase 7 review correction). Expected: Refined.
   - **A6** (TS/PHP runner parity) — TS side Confirmed at Phase 1+3; PHP side Confirmed at Phase 5. Expected: Confirmed (both sides closed).
   - **A7** (Module-level buffer + post-mount drain under StrictMode) — Confirmed at Phase 3. Expected: Confirmed.

3. If a row is NOT in the expected final state at closure:
   - **Pass path**: this is the audit you must catch. Document the gap in your handoff under a "Closure-time Assumption Validation Log gap" subsection. The audit-trail-immutability rule from `templates/documentation/review.md` says you do NOT edit `spec.md` from the documentation step; instead, surface the gap, and the orchestrator may dispatch a follow-up review-fix or fail the closure task and surface to the human. If the review-fix step closed all rows correctly, this audit finds nothing — that is the expected outcome.
   - **Fail path**: the closure was blocked or unresolved; no Assumption Validation Log writes are expected. Document the state-as-of-failure for the next retry cycle.

4. If review-fix wrote amendments to `spec.md` (closing A5 to Refined; closing A6 PHP side; adding Phase 7.5 to Implementation Phases table), verify the writes landed by reading the file at HEAD. Quote the updated rows verbatim in your handoff.

Document the post-verification A1–A7 final-status state in the documentation handoff as a brief table with one row per assumption.

### Step 3b — Deviation Meta-Counter Update

The `ifm-review-full` task's `deviations:` array is currently `[]`. Review tasks rarely produce budget-counted deviations. If the review-fix handoff reports a deviation:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `ifm-review-full` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

Pre-approved planner divergences (`pre_approved: true` with `budget_counted: false`) do not increment the meta-counter — they are descriptive audit trail.

If no deviations are recorded, skip the update.

### Step 5 — Diagram Evaluation (Conditional)

The `ifm-review-full` task entry's `diagrams:` array is `[]`. However, if review-fix touched architectural code (e.g., a TS or PHP callsite refactor in D3 remediation), the spec's diagrams may need updates. Read the review-fix handoff's file list. For each potentially affected diagram:

- `.context/praxis/diagrams/architecture/reconciliation-flow.md` — affected if review-fix touched `src/main.tsx` or the `migrateAfterReconcile` walker
- `.context/praxis/diagrams/architecture/crud-operations.md` — affected if review-fix touched `HiddenInput.tsx` or the mass-migration write path
- `.context/praxis/diagrams/architecture/overall-architecture.md` — affected if review-fix added or removed React mount points (unlikely at closure)

For each affected diagram:
- **No impact**: no action
- **Minor update needed**: invoke `/mermaid-diagram update {path} "{description}"`
- **Major update needed**: invoke `/mermaid-diagram update-status {path} outdated "Review-fix ifm-review-full: {brief reason}"`
- **Uncertain**: flag as outdated with brief explanation

For closure-phase reviews where review-fix did not touch code, this step is a no-op.

### Step 6 — Commit Message

The review-fix step (if it ran) will have already committed its changes. Your commit covers documentation artefacts: the new session file, the updated `progress/index.yaml`, the updated `tasks/index.yaml`, any handoff artefacts not yet committed, and (if still uncommitted) the review report at `reviews/full-spec-review.md`.

For the pass path (Decision 1 APPROVE or REQUEST_CHANGES with successful remediation):

```
[ifm-review-full]: chore - Mark full-spec review passed, record session-NNN

Close out the ifm-review-full task after the review subagent verdict was {APPROVE|REQUEST_CHANGES}
and {no remediation needed|review-fix landed amendments to spec.md, lessons/index.yaml, and
templates/}. Update the task index to status=passed with the applied lessons, leave
current_phase at 999, advance next_task from ifm-review-full to ifm-final, and register a
session-NNN progress entry covering the verdict, human decisions, remediation scope (if any),
and Assumption Validation Log final-status sweep outcome.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For the fail path (Decision 1 BLOCK or REQUEST_CHANGES unresolved):

```
[ifm-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN

Block closure: {brief blocking reason e.g., "Decision 1 BLOCK on C1 — TS callsite at
src/main.tsx:184 hardcodes 'page_tabs' enumeration, breaking section-callsites-must-mirror-
reconciliations-recursive-descent weight-5 lesson at HEAD"}. Update the task index to
status=failed with failure_count incremented, retain current_phase=999, leave next_task at
ifm-review-full for retry. Register a session-NNN progress entry capturing the blocking
finding's evidence and the closure-time Assumption Validation Log audit state.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For the clean-APPROVE path where no review-fix ran:

```
[ifm-review-full]: chore - Mark full-spec review passed (clean), record session-NNN

Close out the ifm-review-full task after the review subagent verdict was APPROVE with no
findings warranting remediation. Update the task index to status=passed, leave current_phase
at 999, advance next_task from ifm-review-full to ifm-final, and register a session-NNN
progress entry covering the verdict and the Assumption Validation Log final-status sweep
outcome (all seven rows verified in final state).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` per the template's discipline. Keep the first line under 72 characters.

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation-1.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading: review-result + human-decision-result + review-fix-result if present; multi-step index updates: progress/index.yaml + tasks/index.yaml + assumption-log audit; status routing decisions). Do not describe what you documented — that belongs in the result handoff.

## Output

Write the documentation result to `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. The handoff must include:

1. **Session file path** — `progress/session-{NNN}.md`
2. **Final task status** — passed | failed (per the routing above)
3. **Top-level index fields updated** — `current_phase` (likely unchanged at 999); `next_task` (likely advanced to `ifm-final` on pass)
4. **Commit message** — one of the three variants above, with placeholders substituted from review-fix outcome
5. **Assumption Validation Log final-status table** — one row per A1–A7 with the closure state at HEAD
6. **Follow-on tasks carried forward** — typically `ifm-final` only; if `follow-up.md` was authored by review-fix, note its existence (it carries forward to a successor spec, not to a task in this spec)
7. **Re-review recommendation** — usually no (the review-fix step ran or no remediation was needed); flag yes if the closure-time Assumption Validation Log audit caught a row not closed by review-fix, requiring an additional review-fix cycle

## What you do NOT do

- You do NOT modify source code, tests, spec.md, project-plan.md, or any other code/content file. Documentation step is bookkeeping only.
- You do NOT run tests. The review subagent's mechanical verification + the review-fix step's validation already covered this.
- You do NOT commit. The orchestrator commits after you return.
- You do NOT write `completed.yaml` or modify `active.yaml`. Those are `ifm-final`'s scope.
- You do NOT autonomously dispatch `ifm-final`. The orchestrator handles that based on the `next_task` field you write.
