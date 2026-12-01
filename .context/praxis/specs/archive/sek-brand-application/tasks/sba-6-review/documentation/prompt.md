# Documentation Prompt — sba-6-review: Phase 6 Review Documentation

You are the documentation step for the Phase 6 review task. Read `.context/praxis/templates/documentation/review.md` now, in full, and follow it as your base procedure — it owns the review-pipeline documentation flow: reading the review / human-decision / (optional) review-fix handoffs, the review-session format, progress-index update, task-status fields driven by `task_status_intent`, diagram evaluation for review-fix changes, and the review-flavoured commit message (`[sba-6-review]: chore - Mark Phase 6 review {passed|failed}, record session-NNN`). This prompt layers the Phase 6 specifics.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Beyond the template's required sections, carry: the Appendix A visual spot-pass outcome (checkpoint table summary, naming the negative-check and stray-box verdicts explicitly), the Appendix D gate-set table (all gates with results — this is the phase-exit record), and the reconciled state of the phase's two contracts (scope-mechanism record and screen-ID inventory, from Appendix C). If review-fix ran, record which findings changed either contract and the post-fix sweep results.

2. **Assumption Validation Log.** This review is the closure instrument for **A4** ("Admin islands tokenisable via scope wrapper, legible against wp-admin"): if the review's boundary verdicts and the human's Decision 1 support it, perform the spec.md edit (Current Status → Confirmed, Validated When → Phase 6 (sba-6-review), Validation Method citing the two-task browser evidence + Appendix A reproduction, Outcome with the concrete facts) — or verify sba-6-1's documentation step already performed it correctly and leave it. Same verify-or-perform for **A3** ("Google Fonts acceptable, SEK screens only" — the negative check closed at sba-6-2). Note **A7** evidence accrual (no amber introduced in Phase 6). Run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` verification after any narrated row update — a narrated-but-not-edited row is the known failure mode.

3. **Diagrams.** If review-fix touched architectural code, follow the template's diagram step against the spec's diagram set; otherwise skip.

4. **next_task routing.** On a passed review: `current_phase` advances to 7 and `next_task` becomes `sba-7-1` (its dependencies sba-3-2 and sba-3-3 have passed). On BLOCK/failed: follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field (review-fix wave commits, if any, are already in history — your commit covers documentation artefacts only).
- Session `.md` first, then `progress/index.yaml`.
- Per the review template's convention, use the actual model name in the Co-Authored-By line of the drafted message only if the base template instructs it; otherwise keep the orchestrator-substitution placeholder consistent with this spec's prior review sessions.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, including whether a re-review is recommended. Write the process reflection to `handoffs/process-reflection-documentation.md`.
