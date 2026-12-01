# Documentation Prompt — sba-5-review: Phase 5 Review Documentation

You are the documentation step for the Phase 5 review task. Read `.context/praxis/templates/documentation/review.md` now, in full, and follow it as your base procedure — it owns the review-pipeline documentation flow: reading the review / human-decision / (optional) review-fix handoffs, the review-session format, progress-index update, task-status fields driven by `task_status_intent`, diagram evaluation for review-fix changes, and the review-flavoured commit message (`[sba-5-review]: chore - Mark Phase 5 review {passed|failed}, record session-NNN`). This prompt layers the Phase 5 specifics.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Beyond the template's required sections, carry: the Appendix A visual spot-pass outcome (checkpoint table summary), the Appendix D gate-set table (all gates with results — this is the phase-exit record), and the final theme-contract state (the reconciled slot table verdict from Appendix C). If review-fix ran, record which findings changed the theme contract and the post-fix sweep results.

2. **Assumption Validation Log.** The review is the closure instrument for **A2** ("Slot remap + field edge suffices; no structural redesign needed"): if the review's visual verdicts and the human's Decision 1 support it, perform the spec.md edit (Current Status → Confirmed, Validated When → Phase 5 (sba-5-review), Validation Method citing the four-task browser evidence + Appendix A reproduction, Outcome with the concrete facts). Check **A3**'s row reflects the positive-check-only state (negative check pending sba-6-2) and note **A7** evidence accrual (no amber introduced in Phase 5). Run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` verification after any narrated row update.

3. **Diagrams.** If review-fix touched architectural code, follow the template's diagram step against the spec's diagram set; otherwise skip.

4. **next_task routing.** On a passed review: `current_phase` advances to 6 and `next_task` becomes `sba-6-1` (its dependency sba-5-2 has passed). On BLOCK/failed: follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field (review-fix wave commits, if any, are already in history — your commit covers documentation artefacts only).
- Session `.md` first, then `progress/index.yaml`.
- Per the review template's convention, use the actual model name in the Co-Authored-By line of the drafted message only if the base template instructs it; otherwise keep the orchestrator-substitution placeholder consistent with this spec's prior review sessions.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, including whether a re-review is recommended. Write the process reflection to `handoffs/process-reflection-documentation.md`.
