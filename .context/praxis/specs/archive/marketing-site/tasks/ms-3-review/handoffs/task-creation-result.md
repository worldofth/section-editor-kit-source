# Task Creation Result — ms-3-review

## Task overview

- **ID**: ms-3-review
- **Title**: Phase 3 review - page assembly + routing
- **Phase**: 3 (review task; review-pipeline shape)
- **What it accomplishes**: The single-phase code review of Phase 3 — validates that the assembled pages faithfully reproduce their playground designs under `BaseLayout`, that the Phase-2 hardening deliverables (lightbox, mobile nav, server-rendered active-route) work on REAL routes (the spec's designated post-Phase-3 reality-test), that the article-hide mechanism is a genuine single `SHOW_ARTICLES` flag, that every external URL threads through `urls.ts` with zero hardcoded hosts, and that self-containment holds ahead of Phase 8. Reviews ms-3-1..ms-3-3.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix[optional] → documentation).
- **review/prompt.md**: adapts `templates/review/phase-review.md` — preserves the three-section spine verbatim (defers the output-format scaffold to the base template via the "adapts" reference), layers Phase-3 focus areas, and adds two appendices after Section 3 (Assembled-Page Reality-Test & Hardening; Article-Hide & URL-Threading Audit) per the base template's appendix pattern. Mirrors the ms-1-review / ms-2-review structure exactly (spine-preserving overlay + two appendices). Explicitly frames Appendix A as the spec's designated post-Phase-3 reality-test, not a routine phase-boundary check.
- **review/human-decision.md**: adapts `templates/review/human-decision.md` — the three sequential decision gates (code findings + appendix verdicts / lessons / template catalogue), run in the main thread. Seeds likely Decision-2 (`spec-assumption-verification`) and Decision-3 (a page-assembly generator variant) candidates for the orchestrator to surface if the reviewer raised them.
- **review/review-fix.md**: adapts `templates/review/review-fix.md` — honours the human-decision handoff's recorded scope (compensating for the known template/pipeline drift), replaces-not-workarounds, re-runs Appendix A/B on a11y/motion/article-hide/URL-threading fixes, and re-runs browser road-tests against the preview server.
- **documentation/prompt.md**: adapts `templates/documentation/review.md` — the phase-3 boundary; advances `current_phase`→4, `next_task`→`ms-4-1` on pass.

## Validations rationale

`[]` (empty) — review tasks run no mechanical validation gate; the review IS the assessment. Matches ms-1-review / ms-2-review and the review-pipeline convention.

## Prompt design choices

- **Spine integrity**: the review prompt preserves `## Section 1: Code Findings` / `## Section 2: Lesson Recommendations` / `## Section 3: Template Catalogue Recommendations` verbatim and routes all Phase-3-specific analysis into Section-1 subsections or the two post-Section-3 appendices — never a flat numbered list that would erase the spine and starve the human-decision step's Decisions 2/3 (the structural-integrity failure mode the create-next-tasks skill flags).
- **Appendix choice**: two appendices matched to the two acceptance-criteria clusters Phase 3 owns — assembled-page reality-test/hardening and article-hide/URL-threading — so the human-decision step gets clean MET/UNMET verdicts to gate on, parallel to ms-2-review's a11y/hardening + motion/asset appendices.
- **Reality-test framing**: because Phase 3 is a spec-designated review trigger (unlike Phase 2's routine boundary review), Appendix A is explicitly framed as the reality-test the spec calls for, run against assembled pages rather than Phase-2's throwaway probes.
- **Editorial-scope guard**: the prompt tells the reviewer NOT to flag copy for editorial quality (that is Phase 4), only for mechanical-gate integrity and banned-term leaks — preventing premature Phase-4 work bleeding into the Phase-3 review.
- **Models**: review=opus (holistic judgment), human-decision=main thread (no model), review-fix=opus, documentation=haiku — matches ms-1-review / ms-2-review.

## Concerns and risks

- **First real-route hardening verification**: Phase 2's lightbox/mobile-nav/active-route browser evidence came from throwaway probe pages; Appendix A is where it is verified on assembled pages. If the Phase-3 evaluators' browser evidence is thin on any surface, the reviewer runs spot verifications rather than deferring further.
- **Single-flag contract is the load-bearing launch mechanism**: a multi-edit or scattered article-hide would make the later content spec's un-hide a hunt — Appendix B reasons through the code that one flag flip suffices.
- **URL-threading must-be-zero over both trees**: the acceptance bar is zero hardcoded product hosts in `src/` outside `config/` AND confirmation the placeholder hosts in `dist/` trace to `urls.ts` — the reviewer verifies threading is live in the built output, not bypassed.
- **Spec-assumption reconciliation**: the reviewer confirms ms-3-3 reconciled the spec's "how-it-works article links" surface (which the playground source lacks) against reality rather than fabricating a surface — a candidate `spec-assumption-verification` lesson promotion surfaced at Decision 2.
