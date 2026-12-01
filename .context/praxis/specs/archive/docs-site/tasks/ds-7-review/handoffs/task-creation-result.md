# Task Creation Result — ds-7-review

## Task Overview

ds-7-review is the single-phase review of Phase 7 (Editing, content-editor track). It reviews
ds-7-1's five MDX pages (`editing/{composing-pages, editing-values, history-and-clipboard,
lost-values, live-preview}.mdx`) for content accuracy against the live React-app `src/` source,
the live-preview-is-free fact, the prose-only convention (no embedded screenshots; no reference to
the deferred `editor-inactive-fields-panel.png`), cross-link integrity to `core-concepts/`, and
author-in-place scope containment. It is a review task, so it uses the review-pipeline shape
(review → human-decision → review-fix → documentation), not the standard generator/evaluator loop.

## Template Catalogue Patterns Referenced

- **review/prompt.md adapts `templates/review/phase-review.md`** — the single-phase review
  template, matching all six prior docs-site reviews (ds-1..ds-6). `content-phase-review.md` was
  deliberately not used: it targets the marketing/brand co-authoring pipeline, which docs-site's
  standard content pipeline does not produce. The three-section spine is preserved verbatim;
  Phase-7-specific focus areas are layered as Section 1 subsections, and one phase-specific
  appendix sits after Section 3.
- **review/human-decision.md adapts `templates/review/human-decision.md`** — the canonical
  three-gate structure intact, with the Phase-7 high-stakes findings surfaced (deferred-PNG
  reference, red docs-build, `src/` or scope-breaking edits, tier-label leak, content inaccuracy,
  live-preview mis-tiering, stray screenshot, missing carry-forward note, stale count).
- **review/review-fix.md adapts `templates/review/review-fix.md`** — minimal change plus
  phase-specific guards (prose/MDX edits grounded in source; keep the track prose-only while the
  ds-9-1 top-up is pending; live preview stays FREE; author-in-place; never edit `src/`).
- **documentation/prompt.md adapts `templates/documentation/review.md`** — the review-pipeline
  documentation variant, the single status writer that confirms `current_phase` at 7 and sets
  `next_task` to ds-8-1.

Template approach: **adapting** across all four prompts.

## Validations Rationale

`validations: []` (already set in the tasks index; correct for a review task — a review produces a
report and remediation, not a testable code deliverable). The review prompt itself RE-RUNS
`docs-build` and the prose-only / no-deferred-PNG grep as evidence for its Validation Results
table, but those are review-time verifications, not task validations.

## Prompt Design Choices

- **Appendix A targets editor-track accuracy + screenshot-deferral**, distinct from ds-6-review's
  Appendix A (fragment-integrity + include-mechanism, which do not exist in the editor track) and
  ds-5-review's Appendix A (live agent-browser walkthrough + fixture isolation, which Phase 7 has
  no gate for). It verifies each of the five pages against its named `src/` source, the
  live-preview-is-free fact, the prose-only convention, and the disposition of the editor-track
  screenshot carry-forward to ds-9-1.
- **Validation Results reshaped to Phase 7's gates**: a docs-build PASS/FAIL row + a prose-only /
  no-deferred-PNG-reference row. There is deliberately NO generated-fragment-integrity row (unlike
  ds-6-review) — the editor track consumes no `_generated` fragments. Root suites + docs-test are
  N/A (no source or generator-unit surface touched).
- **Prose-only emphasis**: the review prompt states the human-confirmed prose-only decision
  explicitly and instructs the reviewer to treat an embedded screenshot as Medium and a reference
  to the deferred `editor-inactive-fields-panel.png` as High, so the convention and the build-safety
  guard are enforced at review time.
- **AVL handling**: ds-7-1 closes no AVL row; the appendix instructs the reviewer to accept a
  supporting-evidence *note* but flag any AVL row *force-closed* by ds-7-1 as a Medium finding.
- **Lesson alignment scoped to Phase 7**: the review verifies ds-7-1's two prescribed lessons
  (`spec-assumption-verification`, `test-failures-never-out-of-scope`) and is told explicitly NOT
  to expect `schema-generation-invariant` (no `_generated` fragments this phase) so its absence is
  not mis-flagged.

## Predecessor Alignment

ds-7-review depends only on ds-7-1, which this same authoring pass created. The review prompt's
focus areas mirror ds-7-1's generator/evaluator disciplines (accuracy vs source, live-preview
tiering, prose-only, cross-link integrity, author-in-place, field-type count) so the review
independently re-verifies exactly what the evaluator gated, plus the phase-level concerns
(screenshot carry-forward to ds-9-1, coordination-note sweep, AVL).

## Concerns and Risks

- **Content accuracy across a broad source surface** is the primary risk the review guards: five
  editor subjects span history, drag-and-drop, clipboard, reconciliation/lost-values, and live
  preview. The review rests on the docs-build gate plus the reviewer's qualitative spot-check of
  each page against the live `src/` file named for it.
- **Live-preview tiering**: the free/opt-in fact is the most likely accuracy error; the review and
  Appendix A both check it.
- **Screenshot carry-forward**: the ds-7-1 documentation step's unconditional coordination note
  routing editor-track screenshot wiring + the deferred `editor-inactive-fields-panel` shot to
  ds-9-1 must be present; its absence is a Medium finding. The pre-existing open ds-4-2 notes are a
  re-carry to ds-9-1, not a Phase-7 gap.
- **Thin automated coverage** is inherent to a content-phase review; there is no
  generated-fragment or live-walkthrough gate this phase, so the review leans on docs-build + the
  prose-only grep + source spot-checks.
