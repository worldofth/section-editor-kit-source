# Task Creation Result: ipd-2-review

## Task overview

`ipd-2-review` is the Phase 2 review task. It reviews both Phase 2 implementation tasks together — `ipd-2-1` (the free help-tab registrar and four admin Help tabs) and `ipd-2-2` (the two inline `Learn more` links) — against the spec's acceptance criteria and the phase's prescribed disciplines, then routes through the human-decision gate and, if changes are requested, the review-fix step, closing with the review-documentation step. It is a review-pipeline task: `review` → `human-decision` → `review-fix` → `documentation`.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline templates. `review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase review, preserving the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the four pre-spine headers verbatim, and layering Phase 2's focus areas into the spine rather than as top-level sections. `review/human-decision.md` adapts `templates/review/human-decision.md` with the three decision gates intact. `review/review-fix.md` uses `templates/review/review-fix.md` near-verbatim (already generic), adding only the note that findings may touch either ipd-2-1 or ipd-2-2 and that edit sites should be re-located by marker. `documentation/prompt.md` uses `templates/documentation/review.md` (the review-task variant), whose context fields match the review pipeline.

The prompt structure mirrors the already-validated `ipd-1-review` adaptation for continuity across the spec, with one deliberate departure introduced at the Phase 2 review gate: the `review-fix` step's `dynamic.handoffs` is set to `all` rather than the template default `from:review`. `review-fix.md` depends on the human-decision handoff for its settled scope, and `all` surfaces both the review and human-decision handoffs declaratively (those are the only steps earlier than review-fix), rather than relying solely on the orchestrator to pass the human-decision handoff at dispatch time. This addresses a Phase 2 prompt-review finding.

## The phase-specific appendix

One appendix, "Appendix A — Phase 2 Content Acceptance Closure", is layered after Section 3 and before the Recommendation under a single `## Phase 2-Specific Analyses` header, following the canonical appendix pattern rather than competing with the spine. It operationalises the spec's content-phase review triggers as an explicit MET/UNMET closure: the slug re-verification of every consumed `DocsLinks` method against the live `astro.config.mjs` (the spec's hard review trigger), the four Help tabs present-on-target/absent-on-non-target, the two inline links resolving, the voice-ban closure over new copy, the correct per-plugin text domain, zero hardcoded docs URLs, and `dist/` unchanged.

## Validations rationale

`validations: []` — review tasks run no mechanical gate of their own; the review agent re-runs the phase's checks (`make test`, the sweeps, the browser confirmation) as evidence-gathering within its analysis, and the review-fix step re-runs `make test` after any remediation. This matches the review-pipeline convention and the sibling `ipd-1-review`.

## Prompt design choices

The review prompt is optimised to catch the phase's load-bearing failure modes: a broken screen-gate hidden by a positive-only test set (it demands paired positive/negative assertions per `negative-enqueue-assertion-discipline`), a Help tab that silently never fires because a title-derived suffix drifted, a hardcoded docs URL bypassing the substrate, an inline anchor broken by whole-markup escaping, and a voice-ban regression in new copy. It directs the reviewer to independently re-grep — the slugs against `astro.config.mjs`, the URL literal against production source (excluding `tests/`), and the new strings for banned words and the em dash (encoded by codepoint) — rather than trusting the generators' claims. It reminds the reviewer to check the A1/A3 Assumption Validation Log rows, the ones this phase produces evidence for.

## Concerns and risks

The review's own risk is the slug re-verification depending on the live `docs-site/astro.config.mjs`, which the docs-voice rewrite may have reshaped; the appendix makes that re-check explicit and greppable so it is not skipped. The human-decision gate is a genuine pause for the operator; the prompt keeps all three gates intact so lesson and template recommendations are not silently dropped. The review-fix step is conditional (skipped on APPROVE) but appears in the pipeline array per the review-pipeline shape.
