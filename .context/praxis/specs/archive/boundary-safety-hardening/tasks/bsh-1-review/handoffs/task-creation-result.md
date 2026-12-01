# Task Creation Result — bsh-1-review

## Task overview

`bsh-1-review` is the Phase 1 review task of the `boundary-safety-hardening` spec. It depends on
`bsh-1-1` (the coordinated boundary-honesty fix) and gates the Phase 1 boundary. It is a review-pipeline
task — review, human-decision, review-fix (conditional on REQUEST_CHANGES), documentation — not a
generator/evaluator implementation task. Its job is to verify that the H1/H2/H5/XOR fix landed
correctly inside the spec's central guardrail (no diagnostic detail on the wire), to resolve the
phase's explicit Review Trigger (assumption A1 — whether `error_log('[WCE] …')` is the right
server-side diagnostic sink), and to surface any lesson or template-catalogue evolution from how
`bsh-1-1` was authored and executed.

## Template catalogue patterns referenced

The four prompts adapt the four review-pipeline templates. `review/prompt.md` adapts
`review/phase-review.md` for a single-task phase: the three-section spine (Code Findings / Lesson
Recommendations / Template Catalogue Recommendations) and the four pre-spine headers are preserved
verbatim, and the phase-specific concerns are layered on top — as Section 1 subsections where they
produce code findings, and as a `## Phase 1-Specific Analyses` appendix (after Section 3, before the
Recommendation) where they are phase-scoped verifications the spine does not otherwise surface. This
follows the template's explicit appendix-not-extra-section discipline. `review/human-decision.md`
adapts `human-decision.md` with the three gates intact, plus an A1-resolution note. `review/review-fix.md`
adapts `review-fix.md` with the standard pipeline compensation for the known template/pipeline drift
— the human-decision step owns scoping, so the review-fix prompt directs the agent to read the
human-decision handoff and honour the recorded scope rather than re-asking. `documentation/prompt.md`
adapts `documentation/review.md` (the review variant, whose context contract — `review_handoff`,
`human_decision_handoff`, `review_fix_handoff`, `task_status_intent` — matches this pipeline; the
standard/deviation documentation templates do not fit a review task).

## Validations rationale

`validations: []`. Review tasks produce a markdown report and (conditionally) inline remediation;
there is no generator deliverable for an evaluator to mechanically validate. The review step itself
runs `make test` as part of its analysis (recorded in the Validation Results table) and the review-fix
step re-runs it after any remediation, but the task's own `validations` array is empty because no
pipeline step is a standalone evaluator. This matches the review-pipeline convention.

## Prompt design choices

The review prompt is optimised to keep the three-section spine intact while operationalising the four
Phase-1-specific verifications the spec cares about: (1) the A1 reality-test, rendered as an appendix
verdict because the spec defers A1's confirmation to this review and the documentation step needs a
clear verdict to advance the spec.md Assumption Validation Log row; (2) the wire-message immutability
audit, called out as Critical-eligible because it is the spec's central over-surfacing guardrail; (3)
the capturing-catch restore check for the delete handler (an unrestored `$e` is a fatal); (4) the
args-layer XOR expression assessment, which is where the plan's one pre-approved in-scope deviation
(route-level vs per-arg `validate_callback`) is most likely to appear. The prompt explicitly forbids
flattening these into peers of the spine — the canonical failure mode the phase-review template warns
about. The human-decision prompt adds an A1-resolution note so the assumption is not left dangling in
the audit trail at APPROVE time. The review-fix prompt front-loads the human-decision-handoff-first
scoping directive (the documented template/pipeline drift) and defaults to the inline path given Phase
1 is a single small PHP file. No static context files were placed in the folder — the review step's
context is resolved dynamically (`handoffs: all`, `progress: path`) and the prompt's context-loading
list directs the reviewer to the spec, plan, task handoffs, manifest, lessons, and git history at
runtime.

## Concerns and risks

The review depends entirely on `bsh-1-1` having run and produced its handoffs; if dispatched before
`bsh-1-1` is complete the context-loading list will find empty handoffs (the orchestrator's dependency
ordering prevents this, but it is the structural precondition). The A1 verdict is partly judgement —
"is `error_log` the right sink?" cannot be proven by tests alone, only argued from idiom-fidelity and
the absence of a better in-repo alternative; the prompt frames it as a Confirmed/Refined/Challenged
verdict rather than a binary so the reviewer can record nuance. The biggest audit-trail risk is the A1
AVL row: both the `bsh-1-1` documentation step and this review's documentation step have a path to
advance it, so there is a small chance of a double-update or a gap — the review prompt mitigates this
by making an unadvanced row a Medium finding, and the documentation prompt's `git diff -- spec.md`
verification confirms the edit actually landed.
