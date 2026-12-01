# Documentation — wpi-1-review: Phase 1 review documentation

You are the documentation step in the wpi-1-review task pipeline. The review step has produced a review report, the human-decision step has recorded the human's decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to write a progress session, update the review task's status, advance the top-level `current_phase` from 1 to 2 on APPROVE, set `next_task` to `wpi-2-1`, and craft a commit message.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run state-changing git commands.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands (`git status`, `git diff`, `git log`, `git show`) ARE allowed.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/wordpress-integrations`
- `task_id`: `wpi-1-review`
- `task_title`: "Phase 1 review — Bedrock plugin install"
- `task_complexity`: `1hr`
- `review_handoff`: Path to the review step's handoff artefact (review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-1-review.md`)
- `human_decision_handoff`: Path to the human-decision step's handoff at `tasks/wpi-1-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: Path to the review-fix step's handoff (if review-fix ran; absent for APPROVE path)
- `task_status_intent`:
  - `passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: `1`
- `lessons_applied`: lessons cited by the review-fix step

## How to Work

### Step 1: Read Prior Handoffs

Read all three handoffs (review, human-decision, and — if present — review-fix). You need the following facts:

- **From the review handoff**: the overall verdict, finding counts by severity, the Appendix A composer install verification outcomes (per-site plugin-list output, CF7 resolved version), the Appendix B documentation verification outcomes (six-point coverage, command-shape accuracy), any lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, which were skipped, the human's verdicts on Decisions 1, 2, and 3.
- **From the review-fix handoff (if present)**: which findings were actually applied, post-fix Appendix A + B re-runs, any follow-on tasks suggested, validation results.

Do not paraphrase these documents into a lossy summary.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md`.

CRITICAL: The file MUST be written to the spec's `progress/` directory.

Use the structural shape from `.context/praxis/templates/session.md`, populated with review-specific content:

- **Summary**: One or two sentences. Include the review verdict, whether Appendix A's per-site plugin-list checks came back clean, whether Appendix B's docs coverage audit passed, whether remediation was applied, whether Phase 1 is now closed.
- **Review findings**: Organize by severity. For each, state whether fixed, deferred, or skipped, and why.
- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Composer install verification**: Record the Appendix A outcomes (composer.json constraint shapes; lockfile resolved versions; per-site plugin-list outputs for both free and premium). The audit IS Phase 1's load-bearing validation surface; the session is the audit trail.
- **Documentation verification**: Record the Appendix B outcomes (new subsection presence, six-point coverage, command-shape accuracy, surrounding-section invariance).
- **Remediation applied** (if review-fix ran): What the review-fix step actually changed, grouped by area.
- **Deferrals**: Any findings deferred to wpi-review-full or beyond.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons cited by the review-fix step.
- **Validation**: For Phase 1 there is no type-check / lint / test / build — Appendix A's composer + plugin-list verifications and Appendix B's docs coverage audit ARE the validation.

Write as flowing prose with complete sentences. The composer + plugin-list outcomes warrant tables given the discrete columns.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: wpi-1-review
    task_title: "Phase 1 review — Bedrock plugin install"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [{lessons cited by review-fix, or empty list}]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order: write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. You own:

**Task-level fields** (find the entry whose `id` is `wpi-1-review`):

1. **status**: Set based on `task_status_intent`:
   - `passed` for APPROVE or successful remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If `failed`, write a brief reason. If `passed`, clear to empty.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. **current_phase**: If `status: passed`, ADVANCE from `1` to `2`. Phase 2 is `SectionRenderService` extraction. If `status: failed`, leave `current_phase` at `1`.

6. **next_task**: Recompute using the priority order:
   - (a) Retry candidates (failed with failure_count < 3), by phase then position.
   - (b) Next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain: `null`.

   For a clean APPROVE outcome, `next_task` should advance to `wpi-2-1` (the first task in Phase 2; depends only on tasks that have already passed since it has no dependencies listed beyond the phase's natural ordering).

### Step 4a: Assumption Validation Log Audit

Read `.context/praxis/specs/wordpress-integrations/spec.md`'s Assumption Validation Log. Phase 1 does not directly bear on any assumption row (A1-A7 are downstream-phase surfaces; A2 was already Invalidated at plan-time). Confirm the log is untouched and leave every row at its current state.

If the review surfaced unexpected evidence (e.g., composer's `allow-plugins` prompt behaviour was an undocumented assumption worth recording), note it in the documentation result handoff's "Assumption Log audit" notes block rather than editing the log here.

### Step 4b: Deviation Meta-Counter Update

Check `tasks/index.yaml` for `meta.deviation_tracking`. If present and this task's `deviations` array has entries with `budget_counted: true`, increment `meta.deviation_tracking.current_count` by that count and append `wpi-1-review` to `tasks_with_deviations` if not already present. For a clean review with no review-fix iteration, no meta-counter change occurs.

### Step 5: Evaluate Diagrams (Conditional)

Skip — `wpi-1-review`'s `diagrams` array is empty.

### Step 6: Craft the Commit Message

In the typical Phase 1 review flow, wpi-1-1 and wpi-1-2's commits already landed. Any review-fix wave also already committed its changes before this documentation step runs. Your commit covers the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and the review report itself (if not already committed by review-fix).

Use the format `[wpi-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`:

```
[wpi-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out the wpi-1-review task now that the Phase 1 review has completed. Update
the task index to status=passed with the applied lessons, advance current_phase
from 1 to 2, set next_task to wpi-2-1, and register a session-NNN progress entry
covering the review verdict, the composer install verification outcomes (Appendix
A: per-site plugin-list active state, CF7 resolved version in 6.1.x range), and
the documentation verification outcomes (Appendix B: six-point coverage audit,
command-shape accuracy, surrounding-section invariance).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For REQUEST_CHANGES with successful review-fix:

```
[wpi-1-review]: chore - Mark Phase 1 review passed (post review-fix), record session-NNN
```

For BLOCK or unresolved REQUEST_CHANGES:

```
[wpi-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

Leave the `Co-Authored-By` line as the literal placeholder.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-review/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction encountered while reading the prior handoffs and updating the indexes.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status.
- Top-level index fields updated (`current_phase` advanced to 2 on APPROVE, `next_task` set to `wpi-2-1`).
- The commit message.
- Spec-level edits applied (none expected for Phase 1; the Assumption Log is untouched).
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation; usually no for APPROVE).
