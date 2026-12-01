# Documentation Prompt — ftc-10-review

You are the documentation step for ftc-10-review. The review step produced a Phase 10 review report; the human-decision step recorded the human's decisions; the review-fix step (if it ran) applied remediation. Your job is to write the session, update indexes, evaluate diagrams, craft a commit message, and write a process reflection.

This task is a review-documentation task. Follow `.context/praxis/templates/documentation/review.md` as your structural reference; this prompt names the Phase 10-specific overrides.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run state-changing git commands. The orchestrator handles the commit step after you return your handoff. Read-only git commands (`git status`, `git diff`, `git log`, `git show`) are allowed.

## Context

The orchestrator passes:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-10-review`
- `task_title`: "Phase 10 review"
- `review_handoff`: path to `handoffs/review-result.md` (the review report)
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` (present if review-fix ran)
- `task_status_intent`: `passed` for APPROVE / successful REQUEST_CHANGES remediation; `failed` for BLOCK / unresolved
- `last_session`: current last session number
- `review_type`: `phase-review`
- `phase_number`: 10

## Step 1 — Read Prior Handoffs

Read the review handoff (the report), the human-decision handoff, and (if present) the review-fix handoff. Extract:

- Review verdict (APPROVE / REQUEST_CHANGES / BLOCK)
- Finding counts by severity (Critical / High / Medium / Low)
- Lesson recommendations (Section 2 outcomes)
- Template catalogue recommendations (Section 3 outcomes)
- Appendix A spot-check tabulation (agree / disagree per row)
- Human's three decisions
- Review-fix scope (which findings actually fixed, which deferred, follow-on tasks created)

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write `progress/session-{NNN}.md` (zero-padded to 3 digits) using `.context/praxis/templates/session.md` as the structural template.

Required sections for this review session:

- **Summary**: One or two sentences. Include: the review verdict, the human's Decision 1 outcome, whether review-fix ran, whether Phase 10 is now closed (typically yes — Phase 10 closes the audit and the next task is ftc-review-full).
- **Review findings**: Organise by severity. State for each whether it was fixed, deferred, or skipped. Cite the human-decision rationale for any deferrals.
- **Human decisions**: List Decision 1, Decision 2, Decision 3 outcomes verbatim from the human-decision handoff.
- **Remediation applied**: What review-fix actually changed (coverage table edits, lesson index edits, template catalogue edits, follow-on tasks). Cite file paths.
- **Appendix A outcome**: Summary of the spot-check tabulation — how many cells agreed, how many disagreed (if any). This is the load-bearing closure check.
- **Deferrals and follow-on tasks**: Any findings deferred to follow-on tasks; the task IDs of any retry tasks created.
- **Lessons applied**: Lessons cited by review-fix as influencing its approach.
- **Validation**: For Phase 10, this is "N/A — markdown-only deliverable; validations array is empty" unless review-fix triggered a follow-on task whose validations did run.

Write as flowing prose with complete sentences. Use markdown for inline code and simple headings; tables are acceptable where genuinely clearer (the Appendix A spot-check table is a natural list).

## Step 3 — Update the Progress Index

Read `progress/index.yaml`, Edit per `documentation/review.md` Step 3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-10-review
    task_title: "Phase 10 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [<lesson-ids review-fix cited>]
```

Choose `type`:
- `review` for clean APPROVE (no review-fix wave)
- `review-fix` when review-fix ran (most common for REQUEST_CHANGES)

Write the `.md` file before editing the index.

## Step 4 — Update Task Status and Top-Level Index Fields

Read `tasks/index.yaml`. Update:

- **`ftc-10-review.status`**: per `task_status_intent`
- **`ftc-10-review.failure_count`**: increment if failed; unchanged if passed
- **`ftc-10-review.last_failure_reason`**: brief reason if failed; clear if passed
- **`ftc-10-review.lessons`**: append any lesson IDs that review-fix cited as applied

Top-level:

- **`current_phase`**: Phase 10 is the last numbered phase. If the review passed, `current_phase` advances to `999` (the spec-closure phase). If the review failed, stay at `10`.
- **`next_task`**: compute per the priority order. If Phase 10 passed: `ftc-review-full` (the full-spec review, dependent on all phase reviews). If a Pass-2 disagreement created a follow-on task (e.g., `ftc-5.5-1`): that retry task is the next_task.

## Step 5 — Evaluate Diagrams

The Phase 10 review-fix may have touched the coverage diagram or the addition-surface diagram. Inspect the review-fix handoff's file list:

- If `field-type-coverage.md` was touched by review-fix (e.g., a wrong cell value was corrected), confirm the touch is consistent with the rest of the audit. Most patches are small (one cell, one annotation, one prose line). No `/mermaid-diagram` flag needed — the diagram IS the deliverable.
- If `field-type-addition-surface.md` was touched, confirm the touch is bounded (a targeted touchpoint addition, not a rewrite). Again no flag needed if the touch is reasonable.

If neither diagram was touched, record "no diagrams affected" in the documentation handoff.

## Step 6 — Craft the Commit Message

Phase 10 review's commit format depends on outcome:

**APPROVE without review-fix** (the review report is the only deliverable):

```
[ftc-10-review]: chore - Mark Phase 10 review passed (clean), record session-NNN

Close out ftc-10-review after the Phase 10 review report landed cleanly with
no findings requiring remediation. Update the task index to status=passed,
advance current_phase to 999 and next_task to ftc-review-full, and register
a session-NNN progress entry covering the review verdict and Appendix A
spot-check outcome.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**REQUEST_CHANGES with review-fix wave** (review-fix already committed its changes):

```
[ftc-10-review]: chore - Mark Phase 10 review passed, record session-NNN

Close out ftc-10-review after the review-fix wave addressed the approved
findings. Update the task index to status=passed with the applied lessons,
advance current_phase to 999 and next_task to ftc-review-full, and register
a session-NNN progress entry covering the review verdict, human decisions,
and remediation scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**BLOCK** (audit cannot close; predecessor needs retry):

```
[ftc-10-review]: chore - Mark Phase 10 review failed (blocked), record session-NNN

ftc-10-review surfaced a Pass-2 disagreement requiring back-to-Phase-N retry.
The relevant predecessor (ftc-N-M) has been marked failed; current_phase
remains 10 pending the retry. Register a session-NNN progress entry covering
the verdict and the retry scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder. Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per the standard process-reflection format. Focus on friction patterns: handoff parsing, index editing, Appendix A interpretation. Do not describe what you documented.

## Output Format

Return your results using the documentation-result handoff format defined in `templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index updates (current_phase, next_task)
- Commit message
- Follow-on tasks (if any, with task IDs)
- Re-review recommendation (typically NO for Phase 10 — the full-spec review is the next gate, not a re-review of Phase 10 itself)
- `audit_summary: null` (this is a review task; the audit-summary block is for round-trip audit tasks)
