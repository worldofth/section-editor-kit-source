# Task Creation Result: ipd-3-review

## Task overview

`ipd-3-review` is the Phase 3 review of the `in-plugin-docs` spec. It reviews the single implementation task `ipd-3-1` (the editor-facing tips Help tab on SEK-configured post-edit screens). It is a review-pipeline task: four steps (`review`, `human-decision`, `review-fix`, `documentation`), no generator/evaluator. Its purpose is to validate the config-gate correctness, the substrate routing, the editor-register voice, and the spec's content-phase review triggers before Phase 3 closes and the spec advances to Phase 4.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline templates, mirroring the ipd-2-review house style. `review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase review, preserving the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the four pre-spine headers verbatim, with Phase 3's focus areas layered into the spine rather than promoted to top-level sections. `review/human-decision.md` adapts `templates/review/human-decision.md` near-verbatim (three decision gates intact). `review/review-fix.md` uses `templates/review/review-fix.md` near-verbatim (already generic). `documentation/prompt.md` uses `templates/documentation/review.md`, the review-task variant whose context fields match this pipeline.

The single phase-specific structural addition is **Appendix A — Phase 3 Content Acceptance Closure**, layered after Section 3 and before the Recommendation (the canonical appendix pattern, matching Appendix A in ipd-2-review). It operationalises the spec's content-phase review triggers as an explicit MET/UNMET closure: the `editing/*` slug re-verification against `astro.config.mjs`, the three gate cases, tips-tab link resolution, voice-ban closure in the editor register, per-plugin text domain, zero hardcoded URLs, and `dist/` unchanged.

## Validations rationale

`validations: []` — correct for a review task. Review tasks run no mechanical validation commands; the review step re-runs targeted greps (slug re-verification, voice-ban, hardcoded-URL sweep, `dist/` diff) as evidence-gathering within the review, not as pipeline `validations`.

## Prompt design choices

The review prompt is optimised for the two disciplines Phase 3 most needs a second set of eyes on. First, **config-gate correctness**: the gate is a conjunction (`base === 'post' && hasConfig()`), so the review demands both conjuncts be independently proven, and it flags the subtle false-passing-negative trap — a non-configured negative that points at the shipped theme is meaningless because the theme's `main.yaml` catch-all makes `hasConfig()` true for every post type, so the real non-configured case only exists against a no-`main.yaml` temp theme. Second, **the live-unreachable negative**: per ipd-2-review Decision 3.2, the tab-absent branch cannot be exercised live on the shipped themes, so Appendix A records its evidence as the PHPUnit temp-theme negative (`browser-crash-fallback-via-analysis`), not a live browser check — and the reviewer confirms the evaluator did not over-claim a live negative it could not run.

Two further phase-specific focus areas were added to the spine: **constructor-injection soundness** (`DocsHelpTabs` gained a `MetaBox` dependency; the review checks `$metaBox` is in scope at the construction site, the injection is via constructor not a service-locator/global, and the four admin-tab tests are still green after the change) and **editor-register voice** (the tips copy must read in the onboarding/support/handover register, distinct from the admin tabs' docs register — a check on register fitness, not just the ban list). The AVL focus is **A5** (MetaBox tab as acceptable editor discoverability), the row this phase produces evidence for, with an explicit note that A5's live confirmation is only the positive render.

The human-decision prompt keeps the three gates intact and calls out the load-bearing Phase 3 findings to watch. The review-fix prompt is near-verbatim generic with the settled-scope note and a Phase 3 re-validation checklist (three-way gate proof, admin-tab tests green, editor-register voice, positive-only browser recheck). The documentation prompt advances `current_phase` and sets `next_task` to `ipd-4-1` on pass.

## Concerns and risks

Low risk. The review pipeline is well-established (ipd-1-review and ipd-2-review both passed), and Phase 3 is a single small PHP task. The one thing the review must not let slip is the false-passing-negative test trap, which both the ipd-3-1 evaluator and this review prompt flag as High severity — if the non-configured negative silently asserts against a catch-all-configured theme, the gate's absent-case is untested and the review would be the last line of defence. The review-fix step's dynamic set is `handoffs: all` (not the template default `from:review`) so the human-decision handoff — the settled-scope source — is surfaced declaratively; earlier steps are review + human-decision, so `all` yields exactly those two.
