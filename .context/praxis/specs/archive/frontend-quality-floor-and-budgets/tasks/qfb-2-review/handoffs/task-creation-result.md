# Task Creation Result — qfb-2-review

## Task overview

`qfb-2-review` is the Phase 2 review. It reviews the two implementation tasks — `qfb-2-1` (pin the
Impeccable detector with deps installed; build the flatten-and-invoke wrapper) and `qfb-2-2` (wire the
floor into the design route's Phase 3 gate) — against the spec's acceptance criteria and the Phase-2
disciplines. Phase 2 is additionally the spec's **designated contemplative pause**: the Review
Triggers name a reality-test of the borrow-and-flatten assumption (A1, A4) after the first floor
integration, so this review is not routine — it is where the mechanism the whole spec depends on is
independently reality-tested before Phases 3–6 build on it.

## Template catalogue patterns referenced

The review pipeline uses the four-step review shape (`review` → `human-decision` → `review-fix`
(optional) → `documentation`) from `templates/base/review-pipeline.yaml`, mirroring the passed
qfb-1-review precedent. `review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase
review: the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue
Recommendations) and the four pre-spine headers are preserved verbatim, and the Phase-2-specific focus
areas are layered onto Section 1's dimensions rather than added as competing top-level sections — the
failure mode the base template and `create-next-tasks` both warn against. One appendix (Appendix A —
Borrow-and-Flatten Reality-Test & AVL Closure) follows Section 3 and precedes the Recommendation,
operationalising the contemplative pause as an independent, replayable reality-test plus an A1/A4 AVL
closure audit.

`human-decision.md` keeps the three sequential decision gates intact and adds a Phase-2 severity note;
it surfaces Appendix A's reality-test verdict alongside Decision 1 because Phase 2 is the pause where
the human weighs whether borrow-and-flatten held, not just code correctness. `review-fix.md` records
that scope is pre-decided by the human-decision step (compensating for the base template's known
semantic drift) and foregrounds the deps-pin/full-engine-live invariant and the surgical
sharpens-not-gates SKILL-edit discipline. The documentation step uses `documentation/review.md` (the
review pipeline shape), NOT standard/deviation.

## Validations rationale

`[]` — a review task runs no mechanical validations of its own; its "validation" is the reviewer
independently re-running the phase's checks and the Appendix A reality-test. The review prompt
instructs the reviewer to run the validation commands and to re-run the subprocess-injection sweep and
the full-engine-live assertion itself rather than trusting the task evaluators' recorded passes.

## Prompt design choices

The review prompt is optimised to independently reality-test the single mechanism the spec hangs on.
Three checks are foregrounded as at-least-High because they are the load-bearing invariants: the
detector must be the full pinned engine (not the 2-rule deps-less degrade, proven by the WCAG-contrast
fixture assertion), the design system must be injected explicitly (not via the walk-up resolver that
cannot find `design-contract.md`), and the flatten step must feed real resolved DOM (not the raw
`var()`-based variant). For qfb-2-2, the sharpens-not-gates boundary and the recording-vs-source
behavioural-validation integrity are the focus, because a floor that becomes an automatic gate would
remove taste from the loop the framework exists to protect. Appendix A makes the reality-test
replayable (PASS/FAIL with commands shown) and closes the A1/A4 AVL rows honestly — confirming a
partial-evidence hold where a single-variant exercise is all the implementation tasks produced, or
advancing a row where the review's own independent test provides sufficient grounds and the human
approves.

## Concerns and risks

The main risk this review guards against is a silently-degraded floor: the deps-less-checkout failure
mode passes shallow inspection (the wrapper "runs" and returns findings) while only firing 2 of ~55
rules, so the review independently re-runs the full-engine-live assertion rather than trusting the
recorded pass. Second, the borrow-and-flatten reality-test may surface that A1 needs more than
single-variant evidence to certify — the appendix is designed to hold A1/A4 at Pending with grounded
partial evidence rather than force a premature Confirmed, and the human-decision step frames a failed
reality-test as a scope-reconsideration signal, not merely a patch. Third, because qfb-2-2 depends on
qfb-2-1's exact wrapper contract, the review verifies the wired invocation actually matches the
shipped `scripts/design-floor.mjs` signature — a cross-task drift that would only fail at runtime.

## Revisions (Phase 2 review — REQUEST_CHANGES, fix-all)

Following the Phase 2 authored-prompts review, the review prompt gained an "Authoring-scope notes"
block so the executing reviewer does not mis-file two deliberate authoring decisions as findings: (1)
qfb-2-1's fixture asserts the statically-visible fundamentals (contrast load-bearing) and
deliberately omits bounce-easing (a Phase-4 motion concern outside the static-html path) — flag only
a missing contrast proof or a silently-un-asserted statically-visible fundamental; and (2) qfb-2-2's
markdown-only-plus-`[browser]` evaluator override is a genuine template-catalogue gap to route to
Section 3 as a recommendation, not a Section 1 defect. These notes were added because the fixes to
qfb-2-1 and qfb-2-2 introduced scoped decisions the reviewer needs framed correctly.
