# Documentation — ds-8-review: Phase 8 review

You are the documentation step for the ds-8-review **review task**. Follow the review-pipeline
documentation flow (`.context/praxis/templates/documentation/review.md`) — read it in full at
runtime. This prompt names the task-specific bindings. You are the single writer of the review
task's status and progress session; you do not revisit findings or make remediation decisions.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-8-review`
- `task_title`: "Phase 8 review (Schema Evolution + Reference)"
- `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on APPROVE)
- `task_status_intent` (passed for APPROVE or successful REQUEST_CHANGES remediation; failed for
  BLOCK or unresolved findings)
- `last_session`, `review_type: phase-review`, `phase_number: 8`, `lessons_applied`

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded):
   record the review verdict, the finding counts by severity, the human's Decision 1/2/3 outcomes,
   and what review-fix applied (if it ran) — grouped by area (content pages, spec.md AVL, lessons,
   templates). Note whether the review's Appendix A confirmed the field-types catalogue is complete
   (all `_generated` fragments imported+rendered), each of the ten pages was grounded in its source,
   the schema union was stated as `oneOf`, the premium tier-label discipline held on `mass-migration`
   + `rest-endpoints`, the pages are prose-only, and the A2 disposition (closed on real evidence, or
   left Pending with recorded evidence). Write flowing prose; a findings table is fine.

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit —
   increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean
   APPROVE) or `type: review-fix` (review-fix ran).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-8-review` status per
   `task_status_intent`. Append any lessons review-fix cited to the task's `lessons`.

4. **current_phase / next_task** (top-level): `current_phase` tracks the highest task phase reached,
   so it is already `8` (ds-8-1 set it) — confirm it reads `8` and only raise it if a higher value is
   warranted (it is not here; leaving `8` is the correct outcome, not a no-op to skip verifying).
   Recompute `next_task`. The next eligible pending task by phase order is **ds-9-1** — its
   dependencies `ds-5-1`, `ds-6-1`, `ds-7-1` (all passed) and `ds-8-1` (passed) are satisfied, and
   phase 9 is the next pending phase. Write `next_task: ds-9-1` (or the correct value if the priority
   order — retry candidates first — yields a failed retry-eligible task).

5. **Diagrams**: ds-8-review's `diagrams` array is empty and docs-site is additive documentation —
   skip the diagram step unless review-fix unexpectedly touched architectural code (it should not for
   a content phase; ds-8-1 *describes* the reconciliation-flow diagram but does not modify it).

6. **Commit message**: `[ds-8-review]: chore - Mark Phase 8 review {passed|failed}, record
   session-NNN`. Most review-fix waves (if any) commit their own changes first; your commit covers
   the documentation artefacts (session, indexes, handoffs, and the review report if still
   uncommitted). Use your actual model name in the Co-Authored-By line. First line under 72 chars.

7. **Process reflection**: `handoffs/process-reflection-documentation.md`.

Do not modify source or content, do not run tests, and do not run state-changing git commands.
Return the documentation-result handoff, and recommend a re-review if REQUEST_CHANGES remediation
was non-trivial.
