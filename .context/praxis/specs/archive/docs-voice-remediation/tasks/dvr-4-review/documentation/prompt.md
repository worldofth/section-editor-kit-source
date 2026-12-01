# Documentation: dvr-4-review (Phase 4 detection gate)

You are the documentation step for a review task. Follow `.context/praxis/templates/documentation/review.md`: its context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`, `review_type: phase-review`, `phase_number: 4`) and its review-session shape. Do not modify source code, do not run tests, do not run git commands (the orchestrator commits).

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-4-review`.

## What to do

1. Read the prior handoffs (review, human-decision, and review-fix if it ran) per Step 1. Capture the verdict, finding counts by severity, the Appendix A gate-efficacy verdict (did the gate go red on the planted violation and green when clean, and did the subdirectory plant prove recursion?), the Appendix B A2 closure outcome, and the human's three decisions.

2. Write the review progress session (`progress/session-{NNN}.md`) per Step 2, using the review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, Validation). Record whether A2 was flipped to `Confirmed` and whether the gate is confirmed genuine (mutation-verified) and green on the current tree.

3. Update the progress index per Step 3 (`type: review` for a clean APPROVE, `type: review-fix` if remediation ran).

4. Update task status per Step 4: set `dvr-4-review` status from `task_status_intent`; on pass, advance top-level `current_phase` to 999 (a phase boundary is crossed only when the phase review passes; Phase 4 is the last implementation phase, so the next pending work is the closure phase) and recompute `next_task` (the next pending task with satisfied dependencies is `dvr-review-full`, which depends on all four phase reviews — dvr-1-review, dvr-2-review, dvr-3-review, and this dvr-4-review). Append any lessons the review-fix cited.

5. Diagrams (Step 5): the spec's `Diagram Impact` section states none apply; skip unless review-fix touched diagram-bearing code (it will not, since this phase is a test module).

6. Commit message (Step 6): `[dvr-4-review]: chore - Mark Phase 4 review {passed|failed}, record session-NNN`. Use your actual model name in the Co-Authored-By line. If review-fix already committed its wave(s), your commit covers only the documentation artefacts (session, indexes, review report, handoffs).

7. Process reflection per Step 7.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`; recommend a re-review if REQUEST_CHANGES remediation was non-trivial.
