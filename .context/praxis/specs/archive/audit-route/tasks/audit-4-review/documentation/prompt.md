# Documentation: audit-4-review (review-pipeline variant)

You are the documentation agent for `audit-4-review`. The review pipeline's review → human-decision → (conditional) review-fix steps have completed. This step records the review outcome and advances the spec state.

This prompt **adapts** `.context/praxis/templates/documentation/review.md` (review-pipeline shape).

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-4-review
- `spec`: audit-route
- `review_type`: phase-review
- `phase_number`: 4
- `diagrams`: []
- `prescribed_lessons`: []
- `commit_type`: chore
- `commit_message_prefix`: `[audit-4-review]`

## task_status_intent Mapping

Read the human-decision handoff (`handoffs/human-decision-result.md`) and the review-fix handoff (`handoffs/review-fix-result.md` if it exists) to determine the task outcome:

- **Decision 1 = APPROVE** (no review-fix step ran) → `task_status: passed`
- **Decision 1 = REQUEST_CHANGES** AND `review-fix-result.md` reports all findings addressed cleanly → `task_status: passed`
- **Decision 1 = REQUEST_CHANGES** AND `review-fix-result.md` reports unresolved findings → `task_status: failed`
- **Decision 1 = BLOCK** → `task_status: failed`

## Step 3a — Assumption Validation Log Confirmation (load-bearing — THREE ROWS)

audit-4-review reads audit-4-2's reality-test outcome and confirms whether the A1/A2/A10 status updates audit-4-2's documentation step applied are consistent with the review's findings. If the review surfaced any A1/A2/A10-related finding (Phase 4-Specific Analyses Dimension 5) that the review-fix step did NOT address, surface it here:

1. Read `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log rows A1, A2, A10. Verify the Current Status column shows a verdict (Confirmed / Refined / Invalidated) for each — not Pending.

2. If any of the A1/A2/A10 rows is still Pending despite audit-4-2 reaching `status: passed`, the audit-4-2 documentation step missed an update. Review-fix should have caught this (Dimension 5d). If review-fix DID catch it, the rows should now be updated. If not, escalate as a process observation in the documentation handoff.

3. No new Assumption Validation Log update happens at audit-4-review beyond confirming audit-4-2's prior updates.

## Progress Session

Write progress session `.md` at `.context/praxis/specs/audit-route/progress/{NNN}-audit-4-review.md` where NNN is the next sequence number (read `progress/index.yaml`).

The session content covers: review outcome (APPROVE / REQUEST_CHANGES with fixes / BLOCK); review-fix actions if any; Decision 2 outcomes (lesson recommendations approved/modified/skipped); Decision 3 outcomes (template catalogue recommendations approved/modified/skipped); A1/A2/A10 status confirmation; closure summary for Phase 4.

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Set audit-4-review's `status` per the mapping above.

**On passed**:

- Advance `current_phase` from 4 to 5
- Set `next_task` to `audit-5-1`
- Audit-4-review's `status: passed`

**On failed**:

- Keep `current_phase` at 4
- Set audit-4-review's `status: failed`
- Append to `last_failure_reason`

## Commit

The orchestrator runs the commit. Format:

```
[audit-4-review]: chore - Phase 4 review (finder wave + verifier pass)

Reviews audit-4-1 and audit-4-2 against the audit-route spec.
Decision 1 outcome: <APPROVE | REQUEST_CHANGES | BLOCK> on <N> code
findings. Decision 2 outcome: <N> lesson recommendations <approved /
modified / skipped>. Decision 3 outcome: <N> template catalogue
recommendations <approved / modified / skipped>. <Review-fix line:
applied N inline fixes, or no fixes required>. A1/A2/A10 status
confirmed at <Confirmed/Refined/Invalidated> per audit-4-2 documentation.
Phase 4 complete; advancing to Phase 5 (Synthesis Layers + Overview).

Co-Authored-By: <model name> <noreply@anthropic.com>
```

## Boundaries

- You do not modify the review report (`reviews/phase-4-review.md`) — read-only.
- You DO modify tasks/index.yaml (status, current_phase, next_task for audit-4-review entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The earlier pipeline steps handled validation.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the review template's section structure.
