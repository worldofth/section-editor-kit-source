# Documentation — ds-6-review: Phase 6 review

You are the documentation step for the ds-6-review **review task**. Follow the review-pipeline
documentation flow (`.context/praxis/templates/documentation/review.md`) — read it in full at
runtime. This prompt names the task-specific bindings. You are the single writer of the review
task's status and progress session; you do not revisit findings or make remediation decisions.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-6-review`
- `task_title`: "Phase 6 review (Defining Sections dev track)"
- `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on APPROVE)
- `task_status_intent` (passed for APPROVE or successful REQUEST_CHANGES remediation; failed
  for BLOCK or unresolved findings)
- `last_session`, `review_type: phase-review`, `phase_number: 6`, `lessons_applied`

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`,
   zero-padded): record the review verdict, the finding counts by severity, the human's
   Decision 1/2/3 outcomes, and what review-fix applied (if it ran) — grouped by area (content
   pages, spec.md AVL, lessons, templates). Note whether the review's Appendix A confirmed the
   field-types page was scoped as the guide, the `_generated` fragments were integrity-clean
   (git-clean + `check:field-reference` pass), the include mechanism was correct, and the
   Premium tier-label discipline held. Write flowing prose; a findings table is fine.

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit —
   increment `total_sessions`, update `last_session`, append the entry with `type: review`
   (clean APPROVE) or `type: review-fix` (review-fix ran).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-6-review` status per
   `task_status_intent`. Append any lessons review-fix cited to the task's `lessons`.

4. **current_phase / next_task** (top-level): `current_phase` tracks the highest task phase
   reached, so it is already `6` (ds-6-1 set it) — confirm it reads `6` and only raise it if a
   higher value is warranted (it is not here; leaving `6` is the correct outcome, not a no-op
   to skip verifying). Recompute `next_task`. The next eligible pending task by phase order is
   **ds-7-1** — its dependencies `ds-2-1` (passed) and `ds-4-2` (passed) are both satisfied,
   and phase 7 precedes phase 8 (ds-8-1, also eligible). Write `next_task: ds-7-1` (or the
   correct value if the priority order — retry candidates first — yields a failed retry-eligible
   task).

5. **Diagrams**: ds-6-review's `diagrams` array is empty and docs-site is additive
   documentation — skip the diagram step unless review-fix unexpectedly touched architectural
   code (it should not for a content phase).

6. **Commit message**: `[ds-6-review]: chore - Mark Phase 6 review {passed|failed}, record
   session-NNN`. Most review-fix waves (if any) commit their own changes first; your commit
   covers the documentation artefacts (session, indexes, handoffs, and the review report if
   still uncommitted). Use your actual model name in the Co-Authored-By line. First line under
   72 chars.

7. **Process reflection**: `handoffs/process-reflection-documentation.md`.

Do not modify source or content, do not run tests, and do not run state-changing git commands.
Return the documentation-result handoff, and recommend a re-review if REQUEST_CHANGES
remediation was non-trivial.
