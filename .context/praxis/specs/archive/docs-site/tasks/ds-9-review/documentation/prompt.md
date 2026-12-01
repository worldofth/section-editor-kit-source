# Documentation — ds-9-review: Phase 9 review

You are the documentation step for the ds-9-review **review task**. Follow the review-pipeline
documentation flow (`.context/praxis/templates/documentation/review.md`) — read it in full at
runtime. This prompt names the task-specific bindings. You are the single writer of the review task's
status and progress session; you do not revisit findings or make remediation decisions.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-9-review`
- `task_title`: "Phase 9 review (changelog + consistency + deploy)"
- `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent on APPROVE)
- `task_status_intent` (passed for APPROVE or successful REQUEST_CHANGES remediation; failed for BLOCK
  or unresolved findings)
- `last_session`, `review_type: phase-review`, `phase_number: 9`, `lessons_applied`

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded):
   record the review verdict, the finding counts by severity, the human's Decision 1/2/3 outcomes, and
   what review-fix applied (if it ran) — grouped by area (changelog, consistency sweep / tier-label,
   unlinked-page dispositions, deploy/`site`, coordination-note ledger, spec.md AVL, lessons,
   templates). Note whether the review's Appendix A confirmed: the changelog is hand-curated and
   grounded (not generated-from-git); the whole-site tier-label discipline held; BOTH unlinked pages
   reached a terminal disposition; cross-links resolve; the deploy/`site` outcome is one of the two
   acceptable states (set-to-real + `sitemap.xml`, or unset + L3 re-deferred — not a fabricated URL);
   the coordination-note ledger is clean (every open note closed or re-deferred with reason); and the
   A3 disposition (Confirmed on a real live deploy, or left Refined on a dry-run). Write flowing prose;
   a findings table is fine.

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit — increment
   `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or
   `type: review-fix` (review-fix ran).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-9-review` status per `task_status_intent`.
   Append any lessons review-fix cited to the task's `lessons`.

4. **current_phase / next_task** (top-level): `current_phase` tracks the highest task phase reached, so
   it is already `9` (ds-9-1 set it) — confirm it reads `9` and only raise it if a higher value is
   warranted (it is not here — Phase 9 is the last numbered content phase; leaving `9` is the correct
   outcome, not a no-op to skip verifying). Recompute `next_task`. With Phase 9 complete, the next
   eligible pending task is **ds-review-full** (the phase-999 full-spec review) — its dependencies are
   every phase review `ds-1-review … ds-9-review`; once ds-9-review passes, all are satisfied. Write
   `next_task: ds-review-full` (or the correct value if the priority order — retry candidates first —
   yields a failed retry-eligible task).

5. **Diagrams**: ds-9-review's `diagrams` array is empty and docs-site is additive documentation — skip
   the diagram step unless review-fix unexpectedly touched architectural code (it should not for a
   content phase).

6. **Commit message**: `[ds-9-review]: chore - Mark Phase 9 review {passed|failed}, record
   session-NNN`. Most review-fix waves (if any) commit their own changes first; your commit covers the
   documentation artefacts (session, indexes, handoffs, and the review report if still uncommitted).
   Use your actual model name in the Co-Authored-By line. First line under 72 chars.

7. **Process reflection**: `handoffs/process-reflection-documentation.md`.

Do not modify source or content, do not run tests, and do not run state-changing git commands. Return
the documentation-result handoff, and recommend a re-review if REQUEST_CHANGES remediation was
non-trivial.
