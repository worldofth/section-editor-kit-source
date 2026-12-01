# Task Creation Result — ms-4-review

## Task overview

- **ID**: ms-4-review
- **Title**: Phase 4 review - copy conformance + editorial
- **Phase**: 4 (review task; review-pipeline shape)
- **What it accomplishes**: The single-phase code review of Phase 4 — validates that the brand-conformance gate is green and honestly green (em-dash gate intact, 19-term list unchanged, allowlist additions are genuine Tailwind-utility collisions not banned-prose excuses), that the editorial pass meets the brand system (concern-unification lead not data-loss, parallel-doors CTAs, sentence-case, italics→weight, exact proper-noun casing, category noun "section editor for WordPress", zero manufactured social proof), that the banned-term completeness contract holds under an independent re-enumeration, that the phase stayed copy-only, and that assumption A3's provenance did not regress (A3 is already Confirmed at Phase 3 (ms-3-2); Phase 4 only corroborates). Reviews ms-4-1.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix[optional] → documentation).
- **review/prompt.md**: adapts `templates/review/phase-review.md` — preserves the three-section spine verbatim (defers the output-format scaffold to the base template via the "adapts" reference), layers Phase-4 focus areas, and adds a single appendix after Section 3 (Copy-Conformance & Editorial Audit) per the base template's appendix pattern. Mirrors the ms-1/2/3-review structure (spine-preserving overlay + appendix). One appendix rather than two, because Phase 4's acceptance surface is a single cluster (copy conformance + editorial), unlike Phase 3's two.
- **review/human-decision.md**: adapts `templates/review/human-decision.md` — the three sequential decision gates (code findings + appendix verdict / lessons / template catalogue) run in the main thread. Seeds a likely Decision-2 (`enumerate-then-reconcile` weight/sharpening) and Decision-3 (content-authoring editorial-pass variant promotion) candidate. Explicitly frames Decision 1 as the meaningful brand-voice gate (not a rubber stamp) given ms-4-1's `requires_human_review: true`.
- **review/review-fix.md**: adapts `templates/review/review-fix.md` — honours the human-decision handoff's recorded scope, replaces-not-workarounds (reword banned prose rather than over-allowlist; reshape a data-loss-led hero rather than word-swap; revert any silent out-of-scope edit), re-runs the gate + Appendix audit on any copy fix, and does NOT stand up a browser (copy fixes have no interaction surface).
- **documentation/prompt.md**: adapts `templates/documentation/review.md` — the phase-4 boundary; advances `current_phase`→5, `next_task`→`ms-5-1` on pass.

## Validations rationale

`[]` (empty) — review tasks run no mechanical validation gate; the review IS the assessment. Matches ms-1/2/3-review and the review-pipeline convention.

## Prompt design choices

- **Spine integrity**: the review prompt preserves `## Section 1: Code Findings` / `## Section 2: Lesson Recommendations` / `## Section 3: Template Catalogue Recommendations` verbatim and routes all Phase-4-specific analysis into Section-1 subsections or the single post-Section-3 appendix — never a flat numbered list that would erase the spine and starve the human-decision step's Decisions 2/3.
- **Independent re-enumeration, not table-trust**: the review prompt directs the reviewer to run its own inventory-independent per-stem distinct-token sweep and reconcile against the live tree, per the review-as-last-gate clause of `enumerate-then-reconcile-for-completeness-contracts` — the deliverable's completeness claim is not self-certifying.
- **Honest-green gate check**: the appendix verifies not just that `marketing-test` passes but that it passes honestly — the gate structure is unmodified except for sanctioned content-anchor allowlist additions, each anchor still a substring of its line and each reason naming a real CSS/utility collision.
- **Editorial scrutiny on the flagged risk**: the lead-message (concern-unification vs data-loss) is the spec's flagged structural risk; the appendix reads each page's hero/top framing against `messaging-hierarchy-v1.md` rather than accepting the handoff's claim.
- **A3 non-regression checkpoint**: A3 is already `Confirmed` at Phase 3 (ms-3-2); the reviewer confirms ms-4-1's documentation treated the Phase-4 full-site sweep as corroboration and did NOT overwrite A3's `Validated When` provenance to Phase 4 (authoring-review finding A-1).
- **Models**: review=opus (holistic judgment), human-decision=main thread (no model), review-fix=opus, documentation=haiku — matches ms-1/2/3-review.

## Concerns and risks

- **Brand-voice judgment is subjective at the margin**: the review must distinguish a genuine brand-system violation (data-loss lead, manufactured social proof, single-funnel CTA, banned term in prose) from reviewer copy preference. The prompt tells the reviewer to gate on brand-system conformance, not personal taste, and routes contestable editorial calls to the human-decision gate.
- **Allowlist abuse is the subtle failure**: a banned term excused via an allowlist entry (rather than reworded) would pass the mechanical gate while violating the brand. The appendix's per-entry anchor + reason check is the guard.
- **Copy-only boundary**: a silent out-of-scope edit (href, component API, `SHOW_ARTICLES`, `src/config/*.ts`) would be a scope breach masked as a copy pass; the appendix confirms the diff is copy-only via `git diff --stat` + a hunk read, allowing only a recorded lead-message reshaping.
