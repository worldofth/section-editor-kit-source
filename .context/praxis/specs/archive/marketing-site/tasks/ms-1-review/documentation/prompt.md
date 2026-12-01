# Documentation — ms-1-review (Phase 1: Self-contained skeleton)

You are the documentation step for the Phase 1 review task. Follow `.context/praxis/templates/documentation/review.md` in full: read the prior handoffs (review, human-decision, and review-fix if it ran), write a review-flavoured progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the review task's status and the top-level index fields, evaluate diagrams if review-fix touched code, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-1-review`. **Review type**: `phase-review`. **Phase number**: `1`.
- **`task_status_intent`**: honour what the orchestrator passes — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the phase boundary — advancing `current_phase` to 2 (and `next_task` to the first eligible Phase-2 task, `ms-2-1`) happens here when the review passes. Recompute `next_task` per the priority order in the template.
- **AVL**: if the review or review-fix flipped/added evidence to any Assumption Validation Log row (A2 fonts, A3 banned-gate, A4 token internalization), record it in the session; if a row's evidence landed this phase but still reads `Pending` with empty cells, that should have been a review finding — note its disposition.
- **Coordination notes**: if the review dispositioned any open coordination note, record the closure and confirm the source token was flipped.
- **Diagrams**: none associated with this phase (`diagrams: []`) unless review-fix touched architectural code — skip otherwise.
- **Commit type**: `chore` per the review-doc convention — `[ms-1-review]: chore - Mark Phase 1 review <passed|failed>, record session-NNN`. Use your actual model name in the `Co-Authored-By` line per the review-doc template.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
