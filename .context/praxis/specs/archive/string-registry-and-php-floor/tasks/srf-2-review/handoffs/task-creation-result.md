# Task Creation Result — srf-2-review

## Task overview

srf-2-review is the Phase 2 review — a holistic single-phase review of the i18n safety-net + getter scaffolding built by srf-2-1 (ArrayRegistry trait + test), srf-2-2 (make-pot tooling + `.pot` baseline), and srf-2-3 (naming-convention doc). In context, Phase 2 lays the three foundations every later reshape phase consumes, so this review is the gate that confirms the getter contract, the extraction-integrity baseline, and the naming governor are all sound before Phase 3 begins reshaping DocsLinks against them. It uses the review pipeline (review → human-decision → review-fix → documentation), not the standard generator/evaluator loop.

## Template catalogue patterns referenced

Review: `review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase review, preserving the three-section spine verbatim and layering Phase 2 focus areas onto the base Analysis Dimensions. It carries one phase-specific appendix (`## Phase 2-Specific Analyses`) after Section 3 for `.pot` Baseline Verification — the artefact-verification dimension (msgid counts, plural pairs, idempotence, domain headers) that does not fit as a code finding and must not be flattened into a peer of the spine sections. This follows the base template's appendix pattern (Phase 4's review is the canonical worked example the skill cites).

Human-decision: `human-decision.md` adapts `templates/review/human-decision.md`, keeping the three sequential gates intact and surfacing the `.pot` appendix result alongside Decision 1. Phase 2 has a real prescribed lesson (`schema-generation-invariant` on srf-2-2), so the Lessons gate is more likely to carry a substantive recommendation than Phase 1's was.

Review-fix: `review-fix.md` adapts `templates/review/review-fix.md` minimally (the template is already generic), pins the schema-generation-invariant discipline for any `.pot` remediation (regenerate, never hand-patch), and honours the human-decision scope rather than re-asking.

Documentation: `documentation/review.md` (review-task variant) — the context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`) matches this pipeline; `standard.md`/`deviation.md` would not.

## Validations rationale

`[]` — a review task runs no build/test gate of its own; the review step *runs* `php-test` as part of its validation dimension (recorded in `## Validation Results`) but the task's own `validations` array is empty, matching how srf-1-review was authored. The review independently spot-verifies the `.pot` counts and plural pairs when the stack is up.

## Prompt design choices

The review prompt is optimised to check the three things Phases 3–5 will lean on. For srf-2-1 it pins the getter's exact contract (late static binding, `array_key_exists`, the loud-on-missing sentinel with silent-empty as a High finding, closure resolution, no-memoization as a locale-switch correctness High finding) and the trait/test style-parity split. For srf-2-2 it makes `.pot` integrity a first-class dimension (counts, `_n()` plural pairs, generated-not-hand-edited, idempotence) and ties it to the `schema-generation-invariant` lesson, plus checks the A6 audit disposition (run, captured, honestly recorded/deferred). For srf-2-3 it checks the six required rules and — the load-bearing check — that every worked example draws a real method+literal from `Strings.php`, with an invented example a High finding. It binds the AVL check to A6 (validated this phase), A1 (reinforced), and A4 (correctly stays Pending — the doc governs but does not yet validate it), with the mandatory `git diff -- spec.md` confirmation for any narrated row edit. It runs the open-coordination-note sweep because srf-2-2 may open one for an audit warning whose source fix belongs to a reshape phase.

## Concerns and risks

Low. The review's own scope is well-bounded and the three tasks' surfaces are distinct (PHP trait, tooling+artefact, markdown), so findings should be cleanly attributable. The one area needing reviewer care is the `.pot` idempotence / timestamp-header verification — if the review cannot re-run make-pot in its sandbox, it must verify idempotence from srf-2-2's documented evidence rather than fake a run; the prompt directs the appendix to record how the timestamp was handled so the review can assess the method even without re-executing. No predecessor deviations bear on the review task itself.

## Post-review revision (create-next-tasks phase review, Medium finding mirror)

The phase review's Medium finding (weak test-discovery verification for the net-new `ArrayRegistryTest`) had a latent mirror in this review prompt's Validation section — "Confirm the new `ArrayRegistryTest` ran in the free suite" could be satisfied by the aggregate green count, which can stay green off the pre-existing tests even if `tests/Support/` failed to autoload. The Validation section now directs the reviewer to confirm the class was **discovered and ran** via a named `--testdox`/`--list-tests` invocation rather than inferring from dot-progress or the aggregate count, matching the strengthened srf-2-1 evaluator.
