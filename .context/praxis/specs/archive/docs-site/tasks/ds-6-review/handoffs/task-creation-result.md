# Task Creation Result — ds-6-review

## Task Overview

ds-6-review is the single-phase review of Phase 6 (Defining Sections, developer track). It
reviews ds-6-1's seven MDX pages (`defining-sections/{config-and-yaml, field-types,
render-pipeline, sek-yml, global-sections-authoring, cli, config-editor}.mdx`) for content
accuracy against live plugin/CLI/theme source, generated-fragment integrity, include-mechanism
correctness, the field-types page's guide-vs-catalogue scope boundary, and premium tier-label
discipline. It is a review task, so it uses the review-pipeline shape (review → human-decision
→ review-fix → documentation), not the standard generator/evaluator loop.

## Template Catalogue Patterns Referenced

- **review/prompt.md adapts `templates/review/phase-review.md`** — the single-phase review
  template, matching all five prior docs-site reviews (ds-1..ds-5). `content-phase-review.md`
  was deliberately not used: it targets the marketing/brand co-authoring pipeline, which
  docs-site's standard content pipeline does not produce. The three-section spine is preserved
  verbatim; Phase-6-specific focus areas are layered as Section 1 subsections, and one
  phase-specific appendix sits after Section 3.
- **review/human-decision.md adapts `templates/review/human-decision.md`** — the canonical
  three-gate structure intact, with the Phase-6 high-stakes findings surfaced (tier-label leak,
  red docs-build, hand-edited fragment / copied-inline table, scope-breaking edits, field-types
  scope, stale count).
- **review/review-fix.md adapts `templates/review/review-fix.md`** — minimal change plus
  phase-specific guards (prose/MDX edits; never hand-edit a `_generated` fragment; keep the
  field-types page a guide; tier-label discipline; author-in-place).
- **documentation/prompt.md adapts `templates/documentation/review.md`** — the review-pipeline
  documentation variant, the single status writer that advances `current_phase` and sets
  `next_task`.

Template approach: **adapting** across all four prompts.

## Validations Rationale

`validations: []` (already set in the tasks index; correct for a review task — a review
produces a report and remediation, not a testable code deliverable). The review prompt itself
RE-RUNS `docs-build` and the `check:field-reference` freshness gate as evidence for its
Validation Results table, but those are review-time verifications, not task validations.

## Prompt Design Choices

- **Appendix A targets fragment integrity + include correctness + tier discipline**, distinct
  from ds-5-review's Appendix A (which verified a live agent-browser walkthrough + fixture
  isolation). Phase 6 has no live-walkthrough gate, so the phase-specific appendix instead
  verifies the field-types guide scope, the `_generated` fragment integrity (git-clean +
  `check:field-reference`), the include-mechanism depth, and the premium tier-label discipline.
- **Scope-boundary emphasis**: the review prompt states the human-confirmed interpretation-B
  boundary explicitly (`field-types.mdx` is the guide, the 43-page catalogue is ds-8-1's) and
  instructs the reviewer to flag both under-delivery and over-reach, so the divide between
  Phase 6 and Phase 8 is enforced at review time.
- **AVL handling**: ds-6-1 closes no AVL row; the appendix instructs the reviewer to accept an
  A2 *note* but flag an A2 *force-close* as a Medium finding, keeping A2's real close for a
  later phase that exercises the build/freshness mechanism directly.
- **Generated-fragment integrity as a first-class gate**: both the Validation Results table and
  Appendix A check that the `_generated` dir is git-clean and `check:field-reference` passes —
  the load-bearing expression of `schema-generation-invariant` for a content phase that
  consumes script-emitted artefacts.

## Predecessor Alignment

ds-6-review depends only on ds-6-1, which this same authoring pass created. The review prompt's
focus areas mirror ds-6-1's generator/evaluator disciplines (accuracy vs source, fragment
integrity, include correctness, tier-label, field-type count, author-in-place) so the review
independently re-verifies exactly what the evaluator gated, plus the phase-level concerns
(scope boundary with ds-8-1, coordination-note carry-forward, AVL).

## Concerns and Risks

- **Scope-boundary drift** between Phase 6 and Phase 8 is the primary risk the review guards:
  if `field-types.mdx` over-reached into the catalogue, the review flags it and review-fix
  trims it back, routing the catalogue to ds-8-1.
- **Generated-fragment tampering**: a hand-edited fragment would be caught by the git-clean +
  `check:field-reference` gate; the review-fix guard mandates revert-and-regenerate, never
  patching the artefact.
- **Coordination-note carry-forward**: the ds-6-1 note routing the exhaustive field-type
  reference + the ds-3-2 `select.mdx` disposition to ds-8-1 / the ds-9-1 sweep must be
  re-carried explicitly, not treated as a Phase-6 gap. Per phase-review fixes #1/#2 the review
  prompt's open-note sweep now expects an **unconditional** ds-6-1 note that asserts ds-8-1
  must deliver a **per-type reference page for every field type** (not a consolidated
  "catalogue" page); its absence is a Medium finding, closing the loop the earlier conditional
  wording left open.
- **Thin automated coverage** is inherent to a content-phase review; the review rests on the
  docs-build + fragment-integrity gates plus the reviewer's qualitative spot-check against live
  source.
