# Task Creation Result: dvr-4-review

## Task overview

- ID: `dvr-4-review`
- Title: Phase 4 review
- Phase: 4 (Detection gate)
- What it accomplishes: the single-phase review of Phase 4 (dvr-4-1's detection gate). It is the last phase review before the closure phase's full-spec review, so it is the review that certifies the durable guarantee the whole spec rests on: that the em-dash rule cannot silently regress. Its headline job is to prove the gate is genuine (has teeth) rather than a vacuous pass, and to close spec assumption A2.

## Template catalogue patterns referenced

Adapting the review-pipeline shape (`templates/base/review-pipeline.yaml`) with the four standard steps: `review` (adapts `review/phase-review.md`, single-phase), `human-decision` (adapts `review/human-decision.md`, three sequential gates, main-thread), `review-fix` (adapts `review/review-fix.md`, optional), `documentation` (adapts `documentation/review.md`). This mirrors the phase-review shape already used by dvr-1-review, dvr-2-review, and dvr-3-review in this spec. The three-section spine and four pre-spine headers are preserved verbatim via the "adapts" pointer, with Phase-4 focus areas layered on top and a single `## Phase 4-Specific Analyses` appendix carrying the compact two-appendix shape (Appendix A gate efficacy, Appendix B A2 closure) — the same compact-appendix pattern dvr-3-review used, appropriate because this phase's only phase-specific concerns are gate efficacy and one assumption closure.

## Validations rationale

`[]` (empty). Review tasks run no mechanical validation of their own; the review step re-runs docs-test/docs-build and the mutation self-test as part of its Appendix A methodology, but the task's `validations` array stays empty per the review-pipeline convention (validation is the review's content, not a gate on the review task).

## Prompt design choices

The review prompt is optimised against the one way a detection gate fails silently: passing vacuously. Appendix A therefore mandates that the reviewer mutation-test the gate independently (plant a U+2014 into a throwaway `src/content` SUBDIRECTORY file — the subdirectory placement simultaneously proves the walk recurses — confirm red, remove, confirm green) rather than trusting dvr-4-1's recorded pass. This is deliberately redundant with the generator's and evaluator's own mutation tests: three independent verifications of gate teeth, because a false guarantee here defeats the spec's entire detection arm. The phase-specific focus areas name the concrete failure modes (scope trap, U+2014 over-matching, the `—`-glyph self-trip, allowlist over/under-suppression, scope creep via a new token) so findings route to Section 1 at calibrated severity. Appendix B closes A2, the assumption Phase 4 was scoped to reality-test. The coordination-note sweep is pointed at the likely dvr-2-review carry-forward (docs-site em dashes outside the two gated trees) and notes that the spec's acceptance criterion (`rg -c '—' docs-site/` = 0) is broader than the gate's scope, so a surviving em dash in a non-gated docs-site file is worth surfacing even though the gate does not cover it. No static context files: the reviewer reads the deliverable, handoffs, spec, and templates live.

## Concerns and risks

- The gate's scope (`src/content` + `_generated`) is narrower than the spec's headline acceptance criterion (all of `docs-site/` excluding node_modules). This is by design (the two rendered trees are what R8 mandates), but the review is instructed to surface any surviving em dash in a non-gated docs-site file as a coordination-note disposition rather than let the narrower gate scope mask it.
- Gate genuineness is verifiable but only if the reviewer actually runs the mutation test; the prompt makes Appendix A a hard, step-by-step procedure with a verdict table rather than a soft "confirm the gate works", to prevent a paper verification.
- On a clean APPROVE the documentation step, not review-fix, applies the A2 AVL flip; the prompts on both paths name the exact cell values so the closure lands regardless of which path runs.
- This is the phase boundary into the closure phase (999): the documentation step advances `current_phase` to 999 and sets `next_task` to `dvr-review-full`. The dependency chain is correct — `dvr-review-full` depends on all four phase reviews, and this is the last of them.
