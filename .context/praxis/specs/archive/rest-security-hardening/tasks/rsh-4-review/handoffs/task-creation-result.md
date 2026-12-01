# Task Creation Result — rsh-4-review

## Task overview

- **ID**: rsh-4-review
- **Title**: Phase 4 review — file-path hardening
- **Phase**: 4 (File-path hardening)
- **What it accomplishes**: The Phase 4 review gate. It audits the single implementation task (rsh-4-1) against the spec's acceptance criteria for uniform file-path confinement, drives the three-gate human decision, optionally remediates via review-fix, and — on APPROVE — advances the spec to Phase 5. This review passing is the Phase 4 boundary.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review → human-decision → review-fix → documentation).
- **review/prompt.md**: adapts `templates/review/phase-review.md`. The three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim with the four pre-spine headers and the closing Recommendation. Phase-4 focus areas are layered onto the standard dimensions; one phase-specific appendix (File-Path Hardening Coverage Matrix) is placed after Section 3, matching the canonical appendix pattern.
- **review/human-decision.md**: adapts `templates/review/human-decision.md`. Three sequential decision gates intact; the coverage-matrix and A6 verdicts are surfaced prominently under Decision 1 as the phase's acceptance evidence.
- **review/review-fix.md**: adapts `templates/review/review-fix.md`. Scope is honoured from the human-decision handoff (compensating for the known template/pipeline drift). Phase-4 likely fix shapes are enumerated.
- **documentation/prompt.md**: adapts `templates/documentation/review.md` (review-task context contract: `review_handoff` / `human_decision_handoff` / `review_fix_handoff` / `task_status_intent`).

## Validations rationale

- **`[]`** — a review task produces a report + index/status bookkeeping, not code; the underlying `make test` gate is exercised by rsh-4-1's evaluator and re-run by review-fix if remediation occurs. Empty validations array is correct for a review task (matches rsh-1-review / rsh-2-review / rsh-3-review).

## Prompt design choices

- **Structural spine preserved verbatim.** The base template's three-section spine is the structural contract the human-decision step depends on (three gates); the prompt explicitly forbids flattening it into a numbered list and layers Phase-4 content as focus areas + one appendix.
- **Phase-4 acceptance evidence centred on uniform confinement.** The review's load-bearing check is that the render fix landed on the SHARED `isAllowedPath` gate covering BOTH Sage callers (`renderSectionInstance` walker + `PreviewController::renderFragments`) — a single-caller fix is flagged High. Second load-bearing check: the already-hardened classic branch is not regressed.
- **Reuse-not-rebuild encoded.** The prompt directs the reviewer to confirm the `callView` seam was reused (or unneeded, since `isAllowedPath` is a pure static predicate) and no redundant second seam was authored — lesson `protected-seam-for-untestable-global-helper` counter-clause.
- **A6 ownership.** Phase 4 owns A6 (Blade `view()` traversal exposure real vs defense-in-depth). Both the review prompt and the documentation prompt drive the A6 row to `Confirmed`/`Refined` (or a recorded Pending rationale), with the mandatory `git diff -- spec.md` verification after any narrated update.
- **Phase-boundary bookkeeping.** The documentation prompt names the concrete post-Phase-4 `next_task` as `rsh-5-1` (deps `rsh-2-2` passed) so the recompute is unambiguous.

## Concerns and risks

- **Single-implementation-task phase.** Phase 4 has only rsh-4-1, so the review is narrow; the risk is over-thin scrutiny. Mitigated by the coverage matrix forcing a per-surface verdict (five rows) and the explicit both-callers / classic-non-regression / reuse-not-rebuild checks.
- **A6 is low-confidence and may resolve either way.** The prompt accepts both `Confirmed` (traversal reachable) and `Refined` (defense-in-depth only) as valid resolutions; the only finding is an unaddressed stale row where evidence bears on it.
- **Template-vs-pipeline drift on review-fix scoping** is compensated (human-decision handoff carries scope), consistent with the rest of this spec's review tasks.
