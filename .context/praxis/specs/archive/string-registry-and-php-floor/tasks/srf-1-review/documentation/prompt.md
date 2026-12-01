# Documentation: srf-1-review — Phase 1 (Compatibility floor)

You are the documentation step for the review task `srf-1-review`. Follow `.context/praxis/templates/documentation/review.md` in full — it is the review-task variant, whose context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`) matches this pipeline. Do NOT use `standard.md` or `deviation.md`. This prompt notes only the task-specific specifics.

Spec path: `.context/praxis/specs/string-registry-and-php-floor`. You do not modify source, run tests, revisit findings, or run any state-changing git command — the orchestrator commits after you return. `cat`/`sed`/`rg` do not satisfy the Read-before-Edit precondition; Read each file before editing it.

## Step specifics

- **Read prior handoffs**: the review handoff (`handoffs/review-result.md` / `reviews/phase-1-review.md`), the human-decision handoff, and the review-fix handoff if that step ran. Capture the verdict, finding counts by severity, the human's decisions, and any remediation applied — do not lossily paraphrase.
- **Progress session**: write `progress/session-{NNN}.md` (next number = `last_session + 1`), then register it in `progress/index.yaml`. Use `type: review` for a clean APPROVE with no remediation, or `type: review-fix` if review-fix ran. Populate the review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Validation).
- **Task status + index fields**: set `srf-1-review` status from `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings). This is the phase boundary: if the review passes, advance `current_phase` to 1 (if not already) and recompute `next_task` — the next pending task whose dependencies are satisfied is `srf-2-1` (Phase 2's ArrayRegistry trait), so set `next_task: srf-2-1` on a pass. Append any lessons the review-fix step cited to the task's `lessons` array.
- **Diagrams**: the task's `diagrams` array is empty and Phase 1 changed no architectural code — skip Step 5.
- **Commit message**: use the review-task chore form, e.g. `[srf-1-review]: chore - Mark Phase 1 review passed, record session-NNN` (adapt to `passed (clean)` for a no-review-fix APPROVE, or `failed (blocked)` for BLOCK). Keep the first line under 72 characters. Most review-fix waves (if any) will already be committed, so your commit covers the review report, session, and index updates.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md` (session path, final status, index fields updated, commit message, whether a re-review is recommended), and write a process reflection to `handoffs/process-reflection-documentation.md`.
