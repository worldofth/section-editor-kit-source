# Documentation Prompt — sba-7-review: Phase 7 Review Documentation

You are the documentation step for the Phase 7 review task. Read `.context/praxis/templates/documentation/review.md` now, in full, and follow it as your base procedure — it owns the review-pipeline documentation flow: reading the review / human-decision / (optional) review-fix handoffs, the review-session format, progress-index update, task-status fields driven by `task_status_intent`, diagram evaluation for review-fix changes, and the review-flavoured commit message (`[sba-7-review]: chore - Mark Phase 7 review {passed|failed}, record session-NNN`). This prompt layers the Phase 7 specifics.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Beyond the template's required sections, carry: the Appendix A voice spot-read outcome (sampled rows with verdicts, the truthfulness-check trace), the Appendix B re-sweep reconciliation summary (per family: total hits / dispositions / unaccounted), the Appendix C containment verdicts (wire contracts, key-rename orphan sweep, functional-tier), and the full Appendix D gate-set table — the Playwright row is this phase's exit proof and must appear with per-project results. If review-fix ran, record which findings were copy fixes vs test fixes and the re-dispatch results. Any register finding the human deferred to Phase 8, and any behaviour-vs-copy observation (e.g. the blocking cannotSaveAlert), must appear in the session explicitly as Phase 8 hand-forwards — sba-8-1's review reads this session to inherit them.

2. **Assumption Validation Log.** NO assumption row closes this phase (A6/A7/A8 are Phase 4/8 instruments). Note A7 evidence accrual if the phase introduced no amber. Guard against over-claiming: the spec's acceptance criterion "expressive-tier moments reviewed against voice.yaml with maker approval" is only HALF-met here (evaluator + review read); maker approval lands at Phase 8 — the session states this split explicitly. Run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` verification after any narrated spec edit — a narrated-but-not-edited row is the known failure mode.

3. **Diagrams.** Copy-only phase — no diagram impact expected. If review-fix somehow touched architectural code, follow the template's diagram step; otherwise skip.

4. **next_task routing.** On a passed review: `current_phase` advances to 8 and `next_task` becomes `sba-8-1` (its dependencies sba-5-3, sba-5-4, sba-6-2, sba-7-2 are then all passed). On BLOCK/failed: follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field (review-fix wave commits, if any, are already in history — your commit covers documentation artefacts only).
- Session `.md` first, then `progress/index.yaml`.
- Per the review template's convention, use the actual model name in the Co-Authored-By line of the drafted message only if the base template instructs it; otherwise keep the orchestrator-substitution placeholder consistent with this spec's prior review sessions.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, including whether a re-review is recommended. Write the process reflection to `handoffs/process-reflection-documentation.md`.
