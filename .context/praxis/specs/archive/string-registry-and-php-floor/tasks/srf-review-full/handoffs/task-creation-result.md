# Task Creation Result — srf-review-full

## Task overview

- **ID:** srf-review-full
- **Title:** Full-spec review
- **Phase:** 999 (spec closure)
- **Type:** review task (review-pipeline shape)
- **Dependencies:** srf-1-review, srf-2-review, srf-3-review, srf-4-review, srf-5-review, srf-6-review (all six phase reviews)

This is the holistic full-spec review that runs before closure of the `string-registry-and-php-floor` spec — the reshape of the `Strings` (108 free + 28 pro) and `DocsLinks` (15) registries from method-per-value into keyed arrays behind a single variadic strict getter, plus the PHP 8.2 / WP 6.7 compatibility floor. It certifies the six implemented phases cohere as a whole: the getter contract is consistent end-to-end, the reshape pattern DocsLinks set was mirrored faithfully through the free and pro `Strings` reshapes, the `.pot` extraction integrity survived the whole reshape, the aggregate-zero "no static-method-per-string remains" contract holds, and the compatibility floor is intact. On pass it hands off to `srf-final` (the entry-migration closure task); it does not itself close the spec.

## Template catalogue patterns referenced

- **Base pipeline:** `templates/base/review-pipeline.yaml` (review → human-decision → review-fix[optional] → documentation).
- **review/prompt.md:** adapts `templates/review/full-spec-review.md`. Approach = **adapting**: the base template's three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and full-spec pre-spine headers (Executive Summary / Changes Overview / What's Good) are preserved verbatim; the spec-specific focus is injected as four replayable appendices under a single `## Spec-Specific Analyses` heading placed AFTER Section 3 and BEFORE the Recommendation — never as top-level peers of the spine. This mirrors the canonical `ffr-review-full` appendix-after-Section-3 pattern.
- **review/human-decision.md:** adapts `templates/review/human-decision.md`, three-gate structure intact, with the Live-Regression Closure Verification sidebar explicitly dispositioned N/A (this spec has no browser gate at any phase).
- **review/review-fix.md:** adapts `templates/review/review-fix.md` (already generic); adds the full-spec deliverable-class routing (PHP source/test → re-run `make test`; guard/tooling → re-run `make check-pot`; `.pot` drift → correct the literal not the `.pot`; AVL → inline `spec.md` edit) and the hard "do NOT perform the active→completed migration" boundary.
- **documentation/prompt.md:** adapts `templates/documentation/review.md` (the review-task variant, `review_type: full-spec-review`, `phase_number: 999`).

## Validations rationale

`validations: []`. This is a review task, not an implementation task — it produces a review report, not code. The review PROMPT itself runs the mechanical gates (`make test`, `make check-pot`, the aggregate-zero sweeps, the `.pot` msgid-set diff) as part of its four appendices, but the task's own `validations` array is empty because there is no generator/evaluator loop to gate. This matches every prior review task in the spec (all `validations: []`) and the `ffr-review-full` precedent.

## Prompt design choices

The review prompt is optimised for **independent re-verification of the spec's load-bearing claims at HEAD**, not trust in the recorded phase-review passes. The four appendices each name the exact replayable command and the concrete anchors the predecessor briefing surfaced:

- **Appendix A** (both-suite gate) names the default-`SITE ?= premium` gate, `WP_TESTS_LOAD_SEK_PRO=1`, the no-pro-`phpunit.xml` invariant, and the recorded green baseline (free ~606 / premium ~281) so a re-run has a comparison point.
- **Appendix B** (`.pot` net-zero) names the Phase 2 baseline commit `94cec64a`, both domains, the recorded baseline sizes (free 115 / pro 33 msgids, with the header+plural explanation for why they exceed 108/28), and the exact `diff <(git show ...) <(...)` msgid + msgid_plural SET comparison.
- **Appendix C** (guard + aggregate-zero + getter) names `site/web/app/plugins/section-editor-kit/bin/generate-pot.sh` as the shared recipe, the exit-0-clean / exit-2-drift behaviour, the `rg -nP 'Strings::(?!get\b)\w+\('` sweep across both trees (`site/web/app/plugins/section-editor-kit` + `-pro`, and the DocsLinks equivalent) with its expected zero-matches-AND-exit-1 pass signal (and the explicit exit-2-is-an-errored-run-not-a-pass guard), the `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php:95` deactivation-guard caller, and the strict getter's two branches — plus the holistic note that the `WP_DEBUG`-false non-throwing branch was verified by inspection only and never executed under the bootstrap.
- **Appendix D** (floor + Dual-Write + closure boundary) names both plugin main files, the `Stable tag` values (free 1.1.0 / pro 1.0.0), the six-phase canonical-review sweep, and the still-in-active.yaml / not-yet-in-completed.yaml boundary (noting `rest-security-hardening` legitimately co-inhabits `active.yaml`).

The **A5 AVL closure** is called out as first-class: A5 stood Pending and was explicitly deferred to this full-spec review by every prior phase, so the prompt tells the reviewer this is the review that owns closing it (via the full-surface message-family coverage audit) and recommends the `spec.md` A5 row edit as a review-fix action. The **srf-2-2 i18n-polish coordination note** (consolidated at `session-020.md:108`) is called out as legitimately open and must be re-carried, not treated as an unaddressed finding — a full-spec reviewer's natural instinct to "close all open notes at closure" would be wrong here.

No static context files were created: the prompt is self-contained and every file/command it references is named with an at-runtime-read instruction, so a separate context file would only restate what the prompt already says.

## Concerns and risks

- **Stack availability.** Appendices A and C require the Docker stack (`make up SITE=premium`). The prompt provides the static-inspection + documented-evidence fallback and requires the reviewer to state the method rather than fake a run — but a down stack weakens the closing certification to evidence-coherence only.
- **`.pot` path discovery.** The exact committed `.pot` filenames are not hardcoded (they live under each plugin's `site/web/app/plugins/.../languages/`); the prompt instructs the reviewer to locate them via `site/web/app/plugins/section-editor-kit/bin/generate-pot.sh` / `git show 94cec64a --stat`. This is a deliberate trade (avoids a stale hardcoded filename) but adds one discovery step.
- **Path-prefix correction (phase-review REQUEST_CHANGES, HIGH).** The first authoring pass dropped the `site/web/app/plugins/` prefix from the Appendix B/C/D commands (the plugins do not live at repo root). Corrected across all appendices, and the aggregate-zero sweep now states the expected zero-matches-AND-exit-1 signal with an explicit "exit 2 = errored run, not a certified zero" guard so an errored `rg` cannot false-pass the no-static-method-per-string contract. The Appendix B msgid-count parenthetical was also corrected (the count is advisory; `rg '^msgid'` also matches `msgid_plural` lines, so the raw count runs ~2 higher — the pass/fail signal is the empty SET diff, not the count).
- **A5 closure is a judgement call.** Whether the ~11 message-family composed-output assertions constitute "proportionate" coverage is the assessment this review owns; a reviewer could reasonably land Confirmed or Refined. The prompt frames it as review-fix-scale bookkeeping (not a blocker), which is the right altitude, but the disposition itself requires judgement.
- **No new catalogue pattern proposed.** The spec's template evolution was already substantial and landed inside the phase reviews; this task proposes no new pattern and leaves Section 3's cross-phase synthesis to the reviewer.
