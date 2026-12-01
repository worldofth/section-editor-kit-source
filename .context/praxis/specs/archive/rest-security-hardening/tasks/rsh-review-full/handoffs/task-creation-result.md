# Task Creation Result — rsh-review-full

## Task overview

- **ID**: rsh-review-full
- **Title**: Full-spec review
- **Phase**: 999 (Spec closure)
- **Type**: review task (review / human-decision / review-fix / documentation)
- **Dependencies**: rsh-1-review, rsh-2-review, rsh-3-review, rsh-4-review, rsh-5-review, rsh-6-review

rsh-review-full is the holistic closure gate for the `rest-security-hardening` spec — the last security review before the `sek/v1` surface ships to a WordPress plugin marketplace. All six implementation phases are complete and individually reviewed; this task certifies the spec as a coherent whole across phases (end-to-end CVE-category data flow, cross-phase consistency, completeness, AVL terminal state, coordination-note closure) rather than re-running any single phase review. Passing it advances `current_phase` to 999 and unblocks `rsh-final` (the spec-completion task that removes the spec from `active.yaml` and records it as completed in `completed.yaml`, in place — the folder stays under `.context/praxis/specs/` per the current convention). It is distinct from rsh-6-1, which PRODUCED the pre-ship evidence this review consumes.

## Template catalogue patterns referenced

- **Base**: `templates/base/review-pipeline.yaml` (review opus → human-decision main-thread → review-fix opus [optional] → documentation haiku).
- **review/prompt.md**: adapts `templates/review/full-spec-review.md` (the holistic variant — NOT phase-review.md, which the six phase reviews used). The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the template's holistic sub-analyses are preserved verbatim; the base template owns the report shape via the "adapts" reference. Layered on: the spec's five-CVE-category end-to-end trace, the rsh-6-1/rsh-review-full distinction, the whole-spec A5 (zero React/TS diff) check, and one `## Phase 999-Specific Analyses` appendix after Section 3 carrying the Dual-Write Retroactive Sweep, the Five-Part Scanner Checklist closure re-walk, the AVL terminal-state audit, and the coordination-note closure sweep.
- **review/human-decision.md**: adapts `templates/review/human-decision.md`. Three-gate structure intact, PLUS the template's Closure-Phase Live-Regression Verification sidebar surfaced as a first-class pre-verdict gate — this spec's browser gate was agent-browser and the sanitizer's live neutralize/preserve behaviour is the load-bearing closure evidence.
- **review/review-fix.md**: adapts `templates/review/review-fix.md` (minimal — template is generic). Honours the human-decision scope; foregrounds the "Post-closure-audit source changes" discipline (re-run BOTH PHP suites + affected agent-browser cells, or hand off a named residual gate list, if review-fix touches runtime source).
- **documentation/prompt.md**: adapts `templates/documentation/review.md` (review-task context contract: review_handoff / human_decision_handoff / review_fix_handoff / task_status_intent; `review_type = full-spec-review`, no `phase_number`).

## Validations rationale

`validations: []` — correct for a review task. The review itself runs no mechanical gate as its deliverable; it re-runs `make test` (both suites) at HEAD and spot-checks the five-part checklist against live source as verification evidence, and — if review-fix touches runtime source — re-runs the full closure gate set. There is no source deliverable to type-check/lint/build, so no populated validations array.

## Prompt design choices

- **rsh-6-1 / rsh-review-full distinction is a first-class focus area.** The prompt repeatedly separates rsh-6-1 (evidence producer, Phase 6) from rsh-review-full (holistic closure gate, Phase 999): consume rsh-6-1's grep/checklist/role-matrix evidence and verify its load-bearing claims against live source, rather than re-auditing every route from scratch.
- **Five-CVE-category end-to-end trace** is the spine of the security focus: authorization (the `manageOptionsPermission()` seam), input sanitization (`SectionDataSanitizer` at all four write callsites), output escaping (Phase 5 sweep + the hero `<style>` residual), SQL preparation (no-regression on Phase 3 queries), resource limits (bounds + inert-when-absent pagination). Out-of-scope SQL-injection hardening and rate-limiting are named explicitly so the reviewer does not flag them as completeness gaps.
- **A5 across the whole spec** (zero `.ts`/`.tsx` in the spec diff) is a named Critical-if-violated check — the spec's load-bearing constraint was no React regression achieved entirely server-side.
- **The AVL terminal-state audit** foregrounds A3 (save-time-only sanitization acceptable for v1) as the row most likely still `Pending`, with the ar-review-full precedent (a `Pending` A-row blocked APPROVE until remediated in active) so the reviewer treats a non-terminal row as a real finding.
- **The coordination-note closure sweep** threads the open hero `<style>` block-padding residual through review → human-decision → review-fix → documentation so it cannot be silently shipped open; the review assesses whether its disposition is ship-defensible.
- **The closure-phase live-verification gate** is surfaced in human-decision as a pre-verdict resolution (run-now / waive / block), per the human-decision template's Closure-Phase sidebar and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), so a deferred live check cannot propagate unresolved into closure (the ifm-review-full L1 failure mode).
- **Dual-Write Retroactive Sweep**: verified at authoring time that all six `reviews/phase-{1..6}-review.md` canonical files exist, so this dimension should return clean; the prompt still has the reviewer run the mechanical sweep as the backstop.
- **Models** mirror the six phase reviews (review=opus, human-decision=main-thread/no-model, review-fix=opus, documentation=haiku), matching `default_model: opus`.

## Concerns and risks

- **The most consequential finding shape — a genuine hardening gap surfaced at the closure gate — is not a normal review-fix.** The review-fix prompt routes such findings to escalation (a human decision / dedicated remediation sub-phase) rather than an unreviewed inline security patch. This is the correct conservative posture but depends on the reviewer classifying severity accurately; the human-decision gate is the backstop.
- **Closure reviews can feel like a rubber stamp.** Mitigated by requiring the reviewer to spot-check at least two checklist citations against live source, re-run the Dual-Write sweep, and grep for open coordination notes — the review does real verification, not a transcription check.
- **Full-spec-review format drift** (a known praxis hazard) — this prompt was written against the base `full-spec-review.md` Output Format contract (three-section spine + appendix-after-Section-3 pattern) and the rsh phase-review house style, not by pattern-matching a single predecessor. The three-section spine and the single-appendix pattern are stated explicitly.
- **A3 resolution ambiguity**: A3 may be legitimately deferrable rather than flippable at closure (save-time-only sanitization is a v1 posture, not an empirical claim the role matrix fully settles). The prompt allows either a flip-with-evidence or a recorded deferral rationale, so the reviewer is not forced into a manufactured Confirmed.
