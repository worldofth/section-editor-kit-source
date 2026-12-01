# Task Creation Result: cev2-6-review

## Task overview

Task cev2-6-review is the Phase 6 boundary review for the Content-Type Edit Experience. It reviews the combined output of cev2-6-1 (content-type section picker with multi-select modal) and cev2-6-2 (removable section card list with confirmation). This is a review task using the review pipeline shape.

Phase 6 is the first phase that fully exercises the content-type editing path end-to-end. The Phase 5 review specifically flagged thin content-type test coverage as a gap, making this review's save round-trip validation particularly important.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` with four Phase 6 focus areas injected: content-type save round-trip fidelity, multi-select modal integration correctness, section ordering preservation through save/load, and ConfigTransformer content-type path correctness. The template's standard analysis dimensions (security, type safety, logic, patterns, performance, tests) are preserved, with the Phase 6 focus areas adding domain-specific review criteria.

The human-decision prompt adapts `templates/review/human-decision.md` with minimal changes — the three-gate structure (code findings, lessons, template catalogue) is preserved as-is.

The review-fix prompt adapts `templates/review/review-fix.md` with the addition of an instruction to read the human-decision handoff for scoping rather than re-asking the human. This addresses the known semantic drift between the template (which assumes it handles scoping itself) and the actual pipeline (where human-decision handles scoping separately).

The documentation prompt uses `templates/documentation/review.md` adapted for the Phase 6 review task context.

## Validations rationale

The validations array is empty (`[]`), which is correct for a review task. The review step runs validation commands itself as part of its analysis procedure, but the task-level validations array is for the evaluator step (which review tasks do not have).

## Prompt design choices

The review prompt is optimised for catching content-type path regressions. The Phase 5 review's finding about thin content-type test coverage is embedded as a specific focus area so the reviewer knows to verify whether cev2-6-1 closed that gap. The review prompt also calls out cross-boundary data consistency (PHP AdminPages -> React editor) as a specific dimension because this is where data shape mismatches are most likely to hide.

The human-decision prompt is close to the template — the three-gate structure works well for phase reviews and the Phase 6 context does not warrant structural changes.

The review-fix prompt includes the instruction to follow the human-decision handoff's scope, which is the standard compensation for the semantic drift noted in the create-next-task skill instructions.

## Concerns and risks

The review task depends on both cev2-6-1 and cev2-6-2 completing successfully. If either task fails and requires retries, the review scope may include code from retry iterations, which can make the git diff harder to parse. The review prompt's context loading procedure (reading progress sessions and process reflections) should surface retry context to help the reviewer understand the final state.

The review has no prescribed lessons. This is typical for review tasks — the review step itself performs lesson alignment verification as part of its analysis.
