# Documentation: audit-3-review (review-pipeline variant)

You are the documentation agent for `audit-3-review`. The review pipeline's review → human-decision → (conditional) review-fix steps have completed. This step records the review outcome and advances the spec state.

This prompt **adapts** `.context/praxis/templates/documentation/review.md` (review-pipeline shape).

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-3-review
- `spec`: audit-route
- `review_type`: phase-review
- `phase_number`: 3
- `diagrams`: []
- `prescribed_lessons`: []
- `commit_type`: feat
- `commit_message_prefix`: `[audit-3-review]`

## task_status_intent Mapping

Read the human-decision handoff (`handoffs/human-decision-result.md`) and the review-fix handoff (`handoffs/review-fix-result.md` if it exists) to determine the task outcome:

- **Decision 1 = APPROVE** (no review-fix step ran) → `task_status: passed`
- **Decision 1 = REQUEST_CHANGES** AND `review-fix-result.md` reports all findings addressed cleanly → `task_status: passed`
- **Decision 1 = REQUEST_CHANGES** AND `review-fix-result.md` reports unresolved findings → `task_status: failed`
- **Decision 1 = BLOCK** → `task_status: failed`

## Step 3a — Assumption Validation Log Update (load-bearing for this task)

audit-3-review reads audit-3-3's reality-test outcome and confirms whether the A5 status update audit-3-3's documentation step applied is consistent with the review's findings. If the review surfaced any A5-related finding (Dimension 7) that the review-fix step did NOT address, surface it here:

1. Read `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log row A5. Verify the Current Status column shows the verdict (Confirmed / Refined / Invalidated) — not Pending.

2. If the A5 row is still Pending despite audit-3-3 reaching `status: passed`, the audit-3-3 documentation step missed the update. The review-fix step should have caught this (Phase 3-Specific Analyses Dimension 7). If review-fix DID catch it, the row should now be updated. If not, escalate as a process observation in the documentation handoff.

3. No new Assumption Validation Log update happens at audit-3-review beyond confirming audit-3-3's prior update.

## Progress Session

Write progress session `.md` at `.context/praxis/specs/audit-route/progress/{NNN}-audit-3-review.md` where NNN is the next sequence number (read `progress/index.yaml`).

The session content covers: review outcome (APPROVE / REQUEST_CHANGES with fixes / BLOCK); review-fix actions if any; Decision 2 outcomes (lesson recommendations approved/modified/skipped); Decision 3 outcomes (template catalogue recommendations approved/modified/skipped); A5 status confirmation; closure summary for Phase 3.

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Set audit-3-review's `status` per the mapping above.

**On passed**:

- Advance `current_phase` from 3 to 4
- Set `next_task` to `audit-4-1`
- Audit-3-review's `status: passed`

**On failed**:

- Keep `current_phase` at 3
- Set audit-3-review's `status: failed`
- Append to `last_failure_reason`

## Commit

The orchestrator runs the commit. Format:

```
[audit-3-review]: chore - Phase 3 review (route skeleton + recon + baseline)

Reviews audit-3-1, audit-3-2, audit-3-3 against the audit-route spec.
Decision 1 outcome: <APPROVE | REQUEST_CHANGES | BLOCK> on <N> code
findings. Decision 2 outcome: <N> lesson recommendations <approved /
modified / skipped>. Decision 3 outcome: <N> template catalogue
recommendations <approved / modified / skipped>. <Review-fix line:
applied N inline fixes, or no fixes required>. Phase 3 complete;
advancing to Phase 4 (Finder Wave + Verifier Pass).

Co-Authored-By: <model name> <noreply@anthropic.com>
```

If Decision 1 was BLOCK, the commit message names the unresolved blocker(s) and does NOT claim Phase 3 complete.

## Boundaries

You do not modify SKILL.md, routes.md, audit-pipeline.yaml, audit-* templates, or other deliverables. The review-fix step (if it ran) handled remediation.

You DO modify tasks/index.yaml (audit-3-review status; current_phase; next_task on passed).

You DO modify progress/index.yaml + the per-session .md file.

You do NOT modify spec.md § Assumption Validation Log beyond confirming the A5 row is up-to-date (the row update happens at audit-3-3's documentation step or review-fix step).

You do not run validations. The implementation tasks' evaluators ran them; the review step assessed phase-level coherence.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the review-pipeline documentation shape (review_handoff path, human_decision_handoff path, review_fix_handoff path if applicable, task_status_intent).
