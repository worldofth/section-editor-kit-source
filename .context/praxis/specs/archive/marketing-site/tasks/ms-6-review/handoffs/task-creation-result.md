# Task Creation Result — ms-6-review

## Task overview

- **ID / title**: ms-6-review — Phase 6 review (starter-kit ZIP subsystem)
- **Phase**: 6 (Starter-kit ZIP subsystem)
- **What it accomplishes**: The single-phase review gate for Phase 6. Reviews the packaging script (ms-6-1) and the kit README + Download CTA wiring (ms-6-2) against research §5, the four prescribed build-tooling disciplines, brand-voice conformance on the non-gated README, and the end-to-end download path; routes maker-visible decisions and the A1 activation outcome to the human-decision gate; and, on pass, advances the spec to Phase 7.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix → documentation).
- **review**: `templates/review/phase-review.md` as a spine-preserving overlay + one Phase-6 appendix (Kit-Packaging & Activation Audit). Mirrors the ms-1..5-review structure established in this spec.
- **human-decision**: `templates/review/human-decision.md`, three-gate structure intact, with ms-6-1's `requires_human_review` decision points folded into Decision 1.
- **review-fix**: `templates/review/review-fix.md`, honouring the human-decision scope (compensating for the known template/pipeline drift).
- **documentation**: `templates/documentation/review.md` (review context fields: review / human-decision / review-fix handoffs + `task_status_intent`).

## Validations rationale

`[]` — review convention. The review task runs no build/test gates itself; it re-verifies the phase's gates (`marketing-build`, `marketing-test`, `build:kit`) and the two-theme activation inside the review methodology (Appendix A), independently of the generators' claims.

## Prompt design choices

- The review prompt re-verifies rather than trusts: an independent subprocess `rg -F` sweep, a fixture-isolation clean-tree assertion, an unzip-and-assert of the exclude/include-set, and — critically — its OWN enumerate-then-reconcile sweep over `kit/README.md`, since the voice gate does not reach `kit/` and `marketing-test` therefore does not certify the README.
- A1 honesty is a first-class review check (Confirmed only with render evidence; otherwise Pending with a grounded fallback), because Phase 6 is A1's validation point and the exclude-set assertion alone is not render evidence.
- ms-6-1's `requires_human_review: true` decision points (plugin-distribution gap, pre-built-Sage, build-vs-extraction guard) are routed to the human-decision gate as sign-off items, not code findings.
- Open coordination notes are tracked to explicit dispositions, including two that must stay OPEN (the ZIP-commit-at-extraction note owned by Phase 8; the README wp.org-URL manual-swap note owned by the wp.org-publication spec).

## Context files

Empty `context[]` by design. The reviewer loads the two tasks' handoffs/manifests/progress per the base template's Context Loading Procedure, and reads the live authored surface, research §5, the brand voice system, the theme trees, and `DemoImporter.php` at review time.

## Predecessor deviations

Both reviewed tasks use the `deviation` documentation variant, so deviation records are expected. ms-6-1's likely deviations: the Sage pre-build mechanism, the astro build-hook + standalone-extraction guard shape, the zip mechanism. ms-6-2's likely deviations: a `Button` `download`-attribute, a config export for the ZIP path, proper-noun handling. The review prompt directs the reviewer to check each task's deviation records specifically.

## Concerns and risks

- **README is the thinnest automated coverage.** The one structural risk in Phase 6 is a banned term or a missing §5 item slipping through because the voice gate does not scan `kit/`. The review's independent README sweep is the last gate; the appendix makes it a MET/UNMET bar, not a deferrable Low.
- **Docker availability for A1.** If docker was unavailable during ms-6-1, the two-theme activation could not run and A1 stays Pending. The review must distinguish a grounded fallback (exclude/include-set asserted + render-path analysis) from a bare assumption, and must not let A1 be flipped to Confirmed without render evidence.
- **Build-vs-extraction guard.** The graceful-skip guard is load-bearing for Phase 8; the review confirms it exists and is correct, and surfaces the design to the human since it shapes the extraction phase.

- **Hook ordering → `dist/downloads/` (Phase-6-review M1 fix).** Appendix A now has the reviewer confirm the ZIP is present in BOTH `public/downloads/` and `dist/downloads/` after `marketing-build` — the `dist/` copy proves the build hook ran before Astro's static copy. A `public/`-only ZIP is a High finding (the deployed download and the ms-6-2 CTA resolve to `dist/downloads/`).

- **Sage-build isolation + freshness-skip watch (Phase-6-review L1/L2 fix).** The human-decision Decision 1 now explicitly calls out the Sage pre-build isolation (throwaway copy; committed tree byte-clean) and any freshness-skip (must still leave a valid ZIP in both download locations) as a maker-visible sign-off point — the latitude most likely to be corner-cut.
