# Documentation: dvr-review-full (full-spec closure review)

You are the documentation step for a review task. Follow `.context/praxis/templates/documentation/review.md`: its context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`, `review_type: full-spec-review`, `phase_number` absent) and its review-session shape. Do not modify source code, do not run tests, do not run git commands (the orchestrator commits).

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-review-full`.

## What to do

1. Read the prior handoffs (review, human-decision, and review-fix if it ran) per Step 1. Capture the verdict, finding counts by severity, the Appendix A acceptance-criteria closure verdict (all six criteria PASS? — record the headline tree-wide `rg -c '—' docs-site/` = 0 result explicitly), the Appendix B AVL full-closure verdict (are A1–A5 all `Confirmed`?), the Dual-Write Retroactive Sweep result (do canonical `reviews/phase-{1..4}-review.md` all exist?), and the human's three decisions.

2. Write the review progress session (`progress/session-{NNN}.md`) per Step 2, using the review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation). Record whether the spec's six acceptance criteria are all Met at closure and whether any coordination note was dispositioned to closure (flip its token in the session prose if review-fix flipped it).

3. Update the progress index per Step 3 (`type: review` for a clean APPROVE, `type: review-fix` if remediation ran).

4. Update task status per Step 4: set `dvr-review-full` status from `task_status_intent`. This is a Phase 999 (Closure) task, so `current_phase` is already 999 — leave it unchanged (do not advance). On pass, recompute `next_task`: the next pending task with satisfied dependencies is `dvr-final` (it depends only on `dvr-review-full`, which this step is closing). On a BLOCK/failed outcome, `next_task` stays `dvr-review-full` (retry-eligible while `failure_count < 3`). Append any lessons the review-fix cited.

5. Diagrams (Step 5): the spec's `Diagram Impact` section states none apply; skip unless review-fix touched diagram-bearing code (it will not — this spec is textual + praxis-template work).

6. Assumption Validation Log: do NOT perform an independent AVL flip here unless the review's Appendix B recommended one AND the review-fix step did not already apply it. On a clean APPROVE where Appendix B confirms A1–A5 are already `Confirmed`, there is nothing to flip — record "AVL already fully closed; no edit" in the session. If Appendix B flagged an un-flipped row and no review-fix ran, apply that single `spec.md` AVL edit here per the base template's Step 3a discipline (and run the mandatory `git diff -- spec.md` verification).

7. Commit message (Step 6): `[dvr-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN`. Use your actual model name in the Co-Authored-By line. If review-fix already committed its wave(s), your commit covers only the documentation artefacts (session, indexes, the `reviews/full-spec-review.md` report if still uncommitted, handoffs). Do NOT close the spec — the active.yaml→completed.yaml move belongs to `dvr-final`.

8. Process reflection per Step 7.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`; recommend a re-review if REQUEST_CHANGES remediation was non-trivial. Note in the handoff that on a clean APPROVE the spec is ready for `dvr-final` to close.
