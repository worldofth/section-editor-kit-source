# Documentation: dvr-3-review (Phase 3 content voice remediation)

You are the documentation step for a review task. Follow `.context/praxis/templates/documentation/review.md`: its context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`, `review_type: phase-review`, `phase_number: 3`) and its review-session shape. Do not modify source code, do not run tests, do not run git commands (the orchestrator commits).

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-review`.

## What to do

1. Read the prior handoffs (review, human-decision, and review-fix if it ran) per Step 1. Capture the verdict, finding counts by severity, the Appendix A completeness verdict, the Appendix B AVL closure outcome, and the human's three decisions.

2. Write the review progress session (`progress/session-{NNN}.md`) per Step 2, using the review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation). Record whether A1/A4/A5 were flipped to `Confirmed` and whether the tree-wide `rg -c '\x{2014}' docs-site/` = 0 acceptance criterion is met after any remediation.

3. Update the progress index per Step 3 (`type: review` for a clean APPROVE, `type: review-fix` if remediation ran).

4. Update task status per Step 4: set `dvr-3-review` status from `task_status_intent`; on pass, advance top-level `current_phase` to 4 (a phase boundary is crossed only when the phase review passes) and recompute `next_task` (the next pending task with satisfied dependencies is `dvr-4-1`). Append any lessons the review-fix cited.

5. Diagrams (Step 5): the spec's `Diagram Impact` section states none apply; skip unless review-fix touched diagram-bearing code (it will not, since this is a prose phase).

6. Commit message (Step 6): `[dvr-3-review]: chore - Mark Phase 3 review {passed|failed}, record session-NNN`. Use your actual model name in the Co-Authored-By line. If review-fix already committed its wave(s), your commit covers only the documentation artefacts (session, indexes, review report, handoffs).

7. Process reflection per Step 7.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`; recommend a re-review if REQUEST_CHANGES remediation was non-trivial.
