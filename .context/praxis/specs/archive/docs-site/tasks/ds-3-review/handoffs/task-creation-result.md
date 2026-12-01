# Task Creation Result — ds-3-review

## Task overview

ds-3-review is the phase-review task closing Phase 3 (field-types reference generator). It reviews
ds-3-1 (the generator: pure module + Astro integration + freshness check + unit tests + the emitted
`_generated` tree) and ds-3-2 (the include-mechanism spike + one worked `select` page + the reusable
recipe). Phase 3 is the spec's designated highest-risk phase (spec Review Triggers: "the field-types
generator is the riskiest machinery — reality-test the parse-and-emit path and the MDX-include
mechanism before content depends on it"), so the review does not merely confirm the build is green: it
re-runs the generator pipeline independently. It uses the review pipeline (review → human-decision →
review-fix → documentation).

## Template catalogue patterns referenced

`review/prompt.md` adapts `templates/review/phase-review.md` for a single-phase review, preserving the
three-section spine verbatim and layering Phase-3-specific focus areas as Section 1 findings/subsections
rather than spine peers. It adds one phase-specific appendix (Generator-Pipeline Verification) after
Section 3, per the base template's Phase-Specific Adaptation guidance — the phase's verification surface
is a generated-artefact pipeline, which is exactly the appendix shape. `human-decision.md` and
`review-fix.md` adapt the canonical templates with minimal change (three-gate structure intact,
human-decision owns scoping); `review-fix.md` carries an extra `schema-generation-invariant` guard.
`documentation/prompt.md` uses `templates/documentation/review.md`.

## Validations rationale

The validations array is `[]` — a review task runs no mechanical gate of its own. The review prompt
instead directs the reviewer to re-run the phase's actual gates (`docs-test` + `docs-build`) if the
handoff evidence is thin, and to independently re-run the generator pipeline (idempotence, freshness
tripwire, completeness reconciliation, include render) in Appendix A. The Validation Results section is
reshaped to the two docs-site gates with the root Type-check/Lint/Tests/Build rows marked N/A.

## Prompt design choices

The review prompt is optimised to reality-test the riskiest machinery rather than trust the evaluator's
recorded passes. The nine focus areas target the exact correctness surfaces: the `oneOf`-not-`anyOf`
parse and base-property subtraction by schema property names (with the explicit `COMMON_OPTION_HANDLES`
correction carried through from ds-3-1's brief); an inventory-independent completeness reconciliation of
the 43 arms (the reviewer re-enumerates with `jq` rather than trusting the count, per
`enumerate-then-reconcile`); the `schema-generation-invariant` idempotence + do-not-edit-header checks;
the freshness-check ownership boundary (docs output vs committed input, not upstream `generate:schema`);
the ds-3-2 include mechanism actually rendering (built HTML, table included not copied); the thin+additive
integration; premium-tier-label-only; `_generated` placement outside routed space; and framework
specifics against installed source. Appendix A operationalises the pipeline re-runs at review time
(post-commit, so `git checkout --` is the correct restore, unlike the evaluator's pre-commit `cp`). The
prompt also carries the A1 disposition check (the phase's first real evidence for the Astro-integration
assumption — flag both an unchanged Pending and an overclaimed Confirmed) and a Section 3 note assessing
the first use of the `generative-artefact-pipeline-verification.md` evaluator overlay as catalogue
signal.

## Concerns and risks

The main risk a review of this phase must catch is a **generator that builds but is subtly wrong** — a
base-prop leak, a missing arm, a non-idempotent emit, a copied-inline table that silently drifts from
source, or a freshness check that guards the wrong boundary. The appendix's independent re-runs
(idempotence, freshness tripwire, completeness reconciliation, include render) are the structural guard
against a green-but-wrong pass. The review-fix step's `schema-generation-invariant` guard prevents the
tempting-but-wrong remediation of hand-editing a `_generated` fragment. After a clean review, the
documentation step advances `current_phase` to 3 and sets `next_task` to ds-4-1 (Phase 4's first task,
whose only dependency ds-1-1 is passed).
