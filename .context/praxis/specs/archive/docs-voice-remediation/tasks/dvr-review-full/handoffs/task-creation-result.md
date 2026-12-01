# Task Creation Result: dvr-review-full

## Task overview

- ID: `dvr-review-full`
- Title: Full-spec review
- Phase: 999 (Closure)
- What it accomplishes: the holistic cross-phase review of the entire `docs-voice-remediation` spec, gating spec closure. Where the four phase reviews certified each phase in isolation, this review verifies the four phases cohere into the closed defense-in-depth loop the spec was written to build (prevention half = Phase 1 rulebook + template wiring; detection half = Phase 2 generator source fix + Phase 4 vitest gate), audits all six spec Acceptance Criteria to closure (headlined by the whole-tree `rg -c '—' docs-site/` = 0 sweep that is broader than any single phase's scope), confirms the assumption log is fully closed, and runs the dual-write retroactive sweep. It is the last human gate before `dvr-final` archives the spec.

## Template catalogue patterns referenced

Adapting the review-pipeline shape (`templates/base/review-pipeline.yaml`) with the four standard steps. The review step adapts `review/full-spec-review.md` (NOT `phase-review.md` — this is the holistic closure review, so the base template's nine cross-phase analysis dimensions and its §5a dual-write retroactive sweep are load-bearing). `human-decision` adapts `review/human-decision.md` (three sequential gates, main-thread); `review-fix` adapts `review/review-fix.md` (optional); `documentation` adapts `documentation/review.md` with `review_type: full-spec-review`. This mirrors the four phase reviews' shape while switching the review base from phase-review to full-spec-review.

The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the pre-spine headers (Executive Summary / Changes Overview / What's Good) are preserved verbatim via the "adapts" pointer. Spec-specific focus areas layer on top, and a single `## Closure-Specific Analyses` appendix (after Section 3, before the Recommendation) carries the compact two-appendix shape — Appendix A Acceptance-Criteria Closure Audit, Appendix B Assumption Validation Log Full Closure Audit — mirroring the phase reviews' appendix pattern (dvr-4-review's `## Phase 4-Specific Analyses`) rather than flattening phase-specific content into the spine.

## Validations rationale

`[]` (empty). Review tasks run no mechanical validation of their own. The review step re-runs `docs-build`/`docs-test`/`docs-check-field-reference` and the tree-wide em-dash sweep as part of its Appendix A acceptance-criteria audit and the base template's Running Validation guidance, but the task's `validations` array stays empty per the review-pipeline convention (validation is the review's content, not a gate on the review task).

## Prompt design choices

The review prompt is optimised for the two things a full-spec closure review must catch that phase reviews structurally cannot: (1) end-to-end coherence of the defense-in-depth loop across all four phases, and (2) whole-spec closure completeness — every acceptance criterion Met, every assumption row Confirmed, every canonical phase-review doc present, every coordination note dispositioned. Appendix A makes the acceptance-criteria audit a concrete per-criterion table and puts the whole-tree `rg -c '—' docs-site/` = 0 sweep first, because that sweep is broader than the Phase 4 gate's two-tree mechanical scope and is where a surviving em dash in a non-gated `docs-site/` surface (`.astro`, styles, config) — the likely dvr-2-review coordination-note carry-forward — surfaces. Appendix B is a confirm-don't-reopen audit of A1–A5 (all closed in earlier phases). The dual-write retroactive sweep and the coordination-note sweep are called out explicitly as hard closure gates because a missing canonical review doc or an open note ships in the archived record. No static context files: the reviewer reads the deliverables, handoffs, spec, plan, progress sessions, phase reviews, and templates live per the base template's Context Loading Procedure.

The prompt is explicit that this review does NOT close the spec — `dvr-final` owns the active.yaml→completed.yaml move — so review-fix and documentation are both instructed not to touch the spec-tracking indexes, and the documentation step leaves `current_phase` at 999 and sets `next_task` to `dvr-final`.

## Concerns and risks

- The tree-wide acceptance sweep is broader than the Phase 4 gate's scope by design; the review must not treat "the gate is green" as satisfying the whole-tree criterion. The prompt makes the tree-wide sweep a first-class Appendix A step and weights a rendering-surface em dash (High) differently from a non-rendering comment-only em dash (Low per R1) so the closure verdict is calibrated, not binary.
- A1–A5 should already be `Confirmed`; the risk is a reviewer re-opening a cleanly-closed row. Appendix B is framed as confirm-with-grounded-evidence, with re-opening explicitly out of scope, and an un-flipped row (clean evidence, cell never updated) as the only Medium finding it should produce.
- Closure ownership is split across two tasks (this review + `dvr-final`); the prompts on the review-fix and documentation steps both state that spec closure is `dvr-final`'s job, to prevent a premature active→completed move here.
- Acceptance Criterion 6 (in-plugin-docs reference resolves) carries a sequencing nuance surfaced by the create-next-tasks phase-999 review (H1): `in-plugin-docs/spec.md` still names the stale working title `docs-voice-rewrite` (six occurrences) and never names `docs-voice-remediation`. That is the expected pre-close state — `dvr-final` performs the rename that discharges the criterion. The review prompt is explicit that the surviving stale name is NOT a defect at review time (flagging it would spuriously block closure); the review confirms the reference exists and is scoped for `dvr-final`, and flags only a reference that is absent entirely. The rename is single-owned by `dvr-final`; review-fix is barred from performing it.
- The dependency chain is correct: `dvr-review-full` depends on all four phase reviews (dvr-1-review … dvr-4-review), all `passed`; `dvr-final` depends on this task. On a clean APPROVE the documentation step routes `next_task` to `dvr-final`.
