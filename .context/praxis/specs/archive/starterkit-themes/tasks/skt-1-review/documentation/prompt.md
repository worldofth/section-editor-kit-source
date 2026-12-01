# Documentation — skt-1-review: Phase 1 review

You are the documentation step of a review task. Follow `.context/praxis/templates/documentation/review.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-1-review`. Task title: "Phase 1 review — field re-tiering". `review_type`: `phase-review`. `phase_number`: `1`.

You read the prior step handoffs (review, human-decision, and review-fix if it ran) and record the outcome. You do NOT modify source, re-run tests, revisit findings, or run any state-changing git command — the orchestrator commits.

Follow the review template's Steps 1–7: read the prior handoffs; write the progress session (`type: review` for a clean APPROVE, `type: review-fix` when review-fix ran) capturing the verdict, findings by severity with fixed/deferred/skipped disposition, the human's three-gate decisions, remediation applied, and validation results; update the progress index; update this task's status per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`); advance the top-level `current_phase` to 1 and set `next_task` (the next pending task with satisfied dependencies — after a clean Phase 1 review that is `skt-2-1`); evaluate diagrams if review-fix touched architectural code; craft the commit message; write the process reflection.

Task-specific handling:

1. **Open coordination notes.** The Phase 1 review sweeps for `COORDINATION-NOTE (open)` markers. If the review dispositioned any (e.g., a cross-task shortcode picker↔route coordination note carried by skt-1-2/skt-1-3), reflect the closure/re-carry in the session per the review handoff — do not invent closures.

2. **Assumption Validation Log.** `spec.md` has an Assumption Validation Log. If the review's evidence closes A9 (the "eight clean flips + one shortcode REST-route port" assumption, already `Confirmed`) or advances any other row (e.g., A9 remains `Confirmed`; nothing new closes unless the review found live evidence), record the disposition; otherwise state that no row's status changes at this review. Do not overclaim.

3. **`current_phase` advance.** Phase boundaries are crossed when the phase review passes — this is the step that advances `current_phase` to 1 for the completed phase. Recompute `next_task` per the priority order.

Commit type: `chore` per the review documentation template (`[skt-1-review]: chore - Mark Phase 1 review {passed|failed}, record session-NNN`). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usual for non-trivial REQUEST_CHANGES remediation).
