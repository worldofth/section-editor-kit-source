# Documentation Prompt — sba-8-review: Phase 8 Review Documentation

You are the documentation step for the Phase 8 review task. Read `.context/praxis/templates/documentation/review.md` now, in full, and follow it as your base procedure — it owns the review-pipeline documentation flow: reading the review / human-decision / (optional) review-fix handoffs, the review-session format, progress-index update, task-status fields driven by `task_status_intent`, diagram evaluation for review-fix changes, and the review-flavoured commit message (`[sba-8-review]: chore - Mark Phase 8 review {passed|failed}, record session-NNN`). This prompt layers the Phase 8 specifics.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Beyond the template's required sections, carry: the Appendix A brand-write-back reconciliation + verdict re-judgement outcome, the Appendix B maker-gate audit-trail verdict, the Appendix C closure-completeness verdict (zero-grep dry + reconciled, A1–A8 terminal in spec.md, phases-table flipped, acceptance criteria met), and the Appendix D gate-set table. If review-fix ran, record which findings were brand-write-back corrections vs closure-record corrections and their re-verification results.

2. **Assumption Validation Log.** A6/A7 were closed by sba-8-1 and A1–A8 reached terminal state via sba-8-2 — this review VERIFIES those closures rather than performing them. Confirm the AVL section's presence by reading `spec.md` first; do not re-write A-rows here unless a review-fix correction changed one, and if it did, run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` after the edit. Guard against over-claiming: the acceptance criterion "brand write-backs applied with maker sign-off" is met only if sba-8-1's maker gate actually signed off (approved edits or explicitly confirmed no-change) — the session states this plainly.

3. **Diagrams.** No diagram impact expected (brand-file + spec.md + verification only). If review-fix somehow touched architectural code, follow the template's diagram step; otherwise skip.

4. **next_task routing.** On a passed review: with Phase 8 (including this review) all passed, `next_task` becomes `sba-review-full` (its dependencies are all the phase reviews, now complete). `current_phase` is already 8 (sba-review-full is phase 999). Note in the session that the spec is closure-ready and that live agent-browser verification was completed in sba-8-1, so the full-spec review inherits it. On BLOCK/failed: follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field (review-fix wave commits, if any, are already in history — your commit covers documentation artefacts only).
- Session `.md` first, then `progress/index.yaml`.
- Per the review template's convention, keep the Co-Authored-By line consistent with this spec's prior review sessions (the orchestrator-substitution placeholder unless the base template instructs otherwise).

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, including whether a re-review is recommended. Write the process reflection to `handoffs/process-reflection-documentation.md`.
