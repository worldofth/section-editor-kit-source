# Task Creation Result — rsh-6-review

## Task overview

- **ID**: rsh-6-review
- **Title**: Phase 6 review — full-surface hardening
- **Phase**: 6 (Full-surface hardening review)
- **Type**: review task (review / human-decision / review-fix / documentation)
- **Dependencies**: rsh-6-1

rsh-6-review is the single-phase review that closes Phase 6, the pre-ship verification phase. Its subject is rsh-6-1 — a verification sweep that produces evidence (a pre-ship programmatic-caller grep, a five-part scanner-checklist walk, an agent-browser end-to-end role matrix) rather than a code change. The review therefore certifies evidence quality (inventory-independence, cited artefacts, cell-complete role matrix) and catches the one high-stakes exception: a genuine hardening gap surfaced at the ship gate. Passing this review advances `current_phase` to 6 and unblocks the Phase 999 full-spec review (rsh-review-full).

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review opus → human-decision main-thread → review-fix opus [optional] → documentation haiku).
- **review/prompt.md**: adapts `templates/review/phase-review.md`. Three-section spine preserved verbatim; four pre-spine headers + closing Recommendation retained. Phase 6 focus areas layered on, plus one `## Phase 6-Specific Analyses` appendix (three matrices) after Section 3 — the canonical appendix pattern from the base template's Phase-4 worked example, matching how rsh-1-review … rsh-5-review carried their phase appendices.
- **review/human-decision.md**: adapts `templates/review/human-decision.md`. Three-gate structure intact; the Phase 6-Specific Analyses verdict is surfaced prominently in Decision 1 as the phase's acceptance evidence.
- **review/review-fix.md**: adapts `templates/review/review-fix.md` (minimal — template is generic). Honours the human-decision scope; Phase-6 likely fix shapes enumerated, with the correctness-first escalation rule for genuine hardening gaps.
- **documentation/prompt.md**: adapts `templates/documentation/review.md` (review-task context contract: review_handoff / human_decision_handoff / review_fix_handoff / task_status_intent).

## Validations rationale

`validations: []` — correct for a review task. The review itself runs no mechanical gate (rsh-6-1 already ran `make test` + the role matrix); the review re-verifies rsh-6-1's evidence and re-runs spot-checks as needed. review-fix, if it runs, re-runs `make test` and any affected agent-browser cell. No populated validations array for a review task.

## Prompt design choices

- **rsh-6-1 / rsh-6-review distinction is a first-class focus area.** The prompt repeatedly separates rsh-6-1 (evidence producer) and rsh-6-review (phase review) from rsh-review-full (the Phase 999 full-spec holistic gate), per the plan's Phase 6 gotcha — the phase review certifies rsh-6-1's method and results; it does not re-run the full-spec audit.
- **The three-matrix appendix** makes the phase's acceptance evidence auditable at a glance: Five-Part Scanner Checklist Audit (category / artefact / test / cited? / verdict), Programmatic-Caller Grep Audit (inventory-independent? / seams / total reconciled / zero-caller count), Role-Matrix Regression Audit (role / writes / reads / sanitization / verdict).
- **The hero `<style>` residual** is threaded through review → human-decision → review-fix → documentation as a carried coordination note, so it cannot be silently dropped into closure; the review assesses whether its disposition is ship-defensible.
- **Environment discipline** (sage activation+restore; author-not-editor sanitization) is a named review check because it is the recurring way a role matrix can silently produce invalid evidence.
- **AVL**: Phase 6 is the natural A3 confirmation point (if Phase 5 left it Pending) and an A4 re-confirmation surface (the zero-caller grep); the review confirms rsh-6-1's handling without forcing a manufactured flip.
- **Models** mirror the five prior phase reviews (review=opus, human-decision=main-thread/no-model, review-fix=opus, documentation=haiku), matching `default_model: opus`.

## Concerns and risks

- **The most consequential finding shape — a genuine hardening gap at the ship gate — is not a normal review-fix.** The review-fix prompt explicitly routes such findings to escalation rather than an unreviewed inline security patch. This is the correct conservative posture but depends on the reviewer classifying severity accurately; the human-decision gate is the backstop.
- **Evidence-review can feel like a rubber stamp.** Mitigated by requiring the reviewer to independently re-run the grep enumeration and spot-check at least two checklist citations against live source — the review does real verification, not a transcription check.
- **Phase-review format drift** (a known praxis hazard) — this prompt was written against the base template's Output Format contract and the rsh-5-review precedent, not by pattern-matching a predecessor alone; the three-section spine and the single-appendix pattern are stated explicitly.
