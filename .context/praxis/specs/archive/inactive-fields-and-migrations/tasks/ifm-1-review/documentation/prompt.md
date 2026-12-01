# Documentation — ifm-1-review: Phase 1 review documentation

You are the documentation step for ifm-1-review. Follow `.context/praxis/templates/documentation/review.md` (the review-task variant — NOT `standard.md`). This task-specific prompt names parameters and task-specific notes.

## Context the orchestrator hands you

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-1-review`
- `task_title`: "Phase 1 review"
- `task_complexity`: 1hr
- `review_handoff`: `handoffs/review-result-*.md` (latest iteration)
- `human_decision_handoff`: `handoffs/human-decision-result-*.md` (latest iteration)
- `review_fix_handoff`: `handoffs/review-fix-result-*.md` (latest iteration if review-fix ran; may be absent or null for APPROVE path)
- `task_status_intent`: orchestrator-supplied:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: from progress index
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: any lessons the review-fix step applied during remediation

## Task-specific notes

1. **Phase advancement**: When `task_status_intent.status == passed`, this task is the place that advances `current_phase` from `1` to `2` in `tasks/index.yaml` (per `templates/documentation/review.md` Step 4). Phase 2's first task (`ifm-2-1`) becomes `next_task` because its only dependency (`ifm-1-3`) is now passed alongside the rest of Phase 1.

2. **Diagram evaluation (Step 5)**: ifm-1-3 already evaluated `architecture/reconciliation-flow.md` and `architecture/crud-operations.md` during its documentation step. Re-evaluate only if the review-fix step touched architectural code that would shift the diagrams further (e.g., a structural change to how lostValues threads through the provider). For most APPROVE paths, no diagram action is needed; surface "diagrams reviewed, no changes" in the session prose.

3. **Assumption Validation Log audit**: Walk the Assumption Validation Log in `spec.md` per `templates/documentation/review.md` Step 4 (the review documentation does NOT have an explicit Step 3a like `standard.md`; you may run an opt-in assumption-log audit if Phase 1 produced strong evidence). The most likely A-row updates are:
   - **A1** ("Handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` does not break any existing config") — should already have been updated by ifm-1-1's documentation step. Verify the row reflects Phase 1's evidence (Confirmed or Challenged).
   - **A6** ("TS/PHP runner parity reduces to three contracts") — partially relevant; ifm-1-2 ships the path-utility precursor surface but the full parity layer comes in Phase 5. If not already updated by ifm-1-4, note "A6 partially exercised by Phase 1; status remains Pending until Phase 5 parity-cases.json lands".

4. **Lessons applied**: Review-fix may have applied lessons during remediation; record those in the session and in the task entry's `lessons` field per `templates/documentation/review.md` Step 4 (the `lessons` field at the task-entry level reflects what actually influenced the work, not just what was prescribed).

5. **Phase completion signal**: When `task_status_intent.status == passed`, check whether all tasks in Phase 1 (ifm-1-1, ifm-1-2, ifm-1-3, ifm-1-4, ifm-1-review) now have `status: passed` or `status: superseded`. If yes, that's phase completion — surface in the documentation result handoff under a `phase_completion: true` flag (orchestrator picks this up to advance the pipeline).

## Commit message

The review-fix step (if it ran) will have already committed its remediation as one or more wave commits before this step runs. Your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report itself.

### APPROVE path (clean pass, no review-fix)

```
[ifm-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN

Close out ifm-1-review with a clean APPROVE verdict. The Phase 1
foundation (MigrationRule type, handle-pattern constraint, regenerated
schemas, path utility pair, top-level lostValues persistence, PHP
transformer round-trip + conflict validation) is ready for downstream
phases. Advance current_phase to 2 and next_task to ifm-2-1.

Records session-NNN in the spec progress index.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### REQUEST_CHANGES with remediation (review-fix succeeded)

```
[ifm-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out ifm-1-review now that the review-fix waves have landed. Update
the task index to status=passed with the applied lessons, advance
current_phase to 2 and next_task to ifm-2-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope.

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### BLOCK or unresolved REQUEST_CHANGES

```
[ifm-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

with a body explaining the blocking finding and what's needed to unblock.

Use your actual model name in the Co-Authored-By line (NOT the `{orchestrator will substitute}` placeholder — review.md uses your real name).

## Standard procedure

Follow `.context/praxis/templates/documentation/review.md` end-to-end:

- **Step 1**: Read prior handoffs (review, human-decision, optionally review-fix).
- **Step 2**: Write the session file at `progress/session-NNN.md` with review-specific sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks suggested, Lessons applied, Validation).
- **Step 3**: Update `progress/index.yaml` (two-step pattern: write `.md` first, then Edit index).
- **Step 4**: Update task status + index fields (status, failure_count, last_failure_reason, lessons, current_phase, next_task).
- **Step 5**: Evaluate diagrams (most likely no action — see note 2 above).
- **Step 6**: Craft the commit message (see above).
- **Step 7**: Write the process reflection to `handoffs/process-reflection-documentation.md`.

Hard constraint: do NOT run `git commit`, `git add`, or any other state-changing git command — the orchestrator owns the commit step.
