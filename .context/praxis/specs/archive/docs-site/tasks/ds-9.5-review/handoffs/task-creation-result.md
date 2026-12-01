# Task Creation Result — ds-9.5-review

## Task overview

ds-9.5-review is the Phase-9.5 review task. It reviews the eight post-review content-
completion tasks (ds-9.5-1…8) holistically, produces a three-section review report,
gates on a human decision across code findings / lessons / template catalogue, applies
approved remediation via review-fix, and closes the phase via the documentation step. It
is the quality gate before the full-spec review (`ds-review-full`).

## Template catalogue patterns referenced

Review-pipeline shape (`templates/base/review-pipeline.yaml`): four steps — review
(opus), human-decision (main-thread, no model), review-fix (opus, conditional),
documentation (haiku). The review step adapts `review/phase-review.md` — chosen over
`content-phase-review.md` because that sibling is built for a draft-de-AI co-authoring
content pipeline (prose settled by the human in-loop, reviewer forbidden from touching
prose), which does not describe docs-site: docs-site phases run the standard
generator/evaluator pipeline, and the evaluator's qualitative pass is the content gate,
so `phase-review.md` (used by ds-1-review…ds-9-review) is both correct and consistent.
human-decision and review-fix adapt their generic templates; documentation adapts
`documentation/review.md`.

## Validations rationale

`validations: []` — review tasks carry no mechanical gate of their own (the phase's tasks
already ran docs-build). The review's job is analysis + human-gated remediation; any
review-fix edit re-runs docs-build as part of that step, not as a task-level validation.

## Prompt design choices

The review prompt is deliberately thin over `phase-review.md`: it defers the entire report
shape (three-section spine, pre-spine headers, severity numbering, sub-headers) to the
base template loaded via the "adapts phase-review.md" reference, and adds only the
phase-9.5 focus as a `## Phase 9.5-Specific Analyses` appendix after Section 3 (the
Phase-4 appendix pattern) so the spine is never subordinated. The appendix targets the
phase's real risk surfaces: truthfulness against shipped code (CLI + scrub), the residue/
completeness anti-greps, the screenshot-manifest two-way `consumedBy` index, synced-tabs
localStorage behaviour, capture evidence + fixture isolation, cross-cutting product-tier
discipline (ds-4-2's flagged leak), landing-page link resolution, and coordination-note
closure. The human-decision prompt keeps the three-gate structure; the review-fix prompt
compensates for the known scoping-drift (honour the human-decision handoff, do not
re-ask) and pins the docs-build gate + docs-site surfaces; the documentation prompt uses
the review context contract and maps the four task_status_intent outcomes.

## Concerns and risks

- The phase spans many small tasks with cross-cutting contracts (the manifest two-way
  index, tier discipline, coordination-note closure) that are easy to review shallowly;
  the appendix enumerates them explicitly so the reviewer runs each as a concrete check
  rather than a vibe pass.
- The review depends on all eight ds-9.5 tasks having passed and on ds-9.5-4's captures +
  ds-9.5-5/6's wiring being present; if any is incomplete the review will surface it as a
  finding rather than silently pass.
- review-fix for a docs phase should never touch application code; the prompt fences the
  surfaces to docs-site / manifest / package.json script / PNGs and keeps the
  `_generated` imports + public-API mentions protected.
