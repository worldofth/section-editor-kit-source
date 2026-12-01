# Task Creation Result: ms-1-review

## Task overview

ms-1-review is the Phase 1 review task — a review-pipeline task (review → human-decision → review-fix → documentation) that reality-tests the self-contained skeleton before the bulk of the build depends on it. The spec sets an explicit review trigger after Phase 1 precisely because the skeleton, fonts, and token internalization are the load-bearing foundation; catching a self-containment or fonts defect here is far cheaper than at the Phase-8 extraction. It depends on all five Phase-1 standard tasks (ms-1-1 … ms-1-5).

## Template catalogue patterns referenced

This is the review pipeline (`templates/base/review-pipeline.yaml`). `review/prompt.md` adapts `templates/review/phase-review.md`, `review/human-decision.md` adapts `templates/review/human-decision.md`, `review/review-fix.md` adapts `templates/review/review-fix.md`, and `documentation/prompt.md` adapts `templates/documentation/review.md`. The review prompt is authored as a phase-specific overlay rather than a rewrite: it explicitly defers the three-section spine, the pre-spine headers, and the output-format scaffold to the base template (loaded via the "read and follow phase-review.md" reference, per the base template's own warning not to re-state its scaffold), and layers Phase-1 focus areas plus two appendices on top.

## Validations rationale

`validations: []` — correct for a review task. Review tasks run no mechanical validation array of their own; the review step runs the project's validation commands as part of its analysis (recorded in the report's Validation Results table), and any review-fix remediation re-runs the marketing-scoped gates. There is no generator/evaluator loop and thus no task-level `validations` set.

## Prompt design choices

The review prompt is optimised to preserve the three-section spine (the recurring review-format failure mode) while surfacing the two Phase-1 acceptance criteria that the spine alone would not foreground: self-containment/token-internalization and fonts self-hosting. These are rendered as two appendices after Section 3 (the base template's canonical extension shape), each with an independent, replayable verification (escape-path grep, token byte-diff, determinism.css absence, standalone build; and the `dist/` Google-Fonts sweep plus a positive self-hosted-face confirmation). The human-decision prompt keeps the three-gate structure and adds the two appendix verdicts to Decision 1 because they gate acceptance. The review-fix prompt is instructed to honour the human-decision handoff's recorded scope rather than re-scoping (compensating for the known template/pipeline drift) and to re-run the appendix verifications if a fix touches fonts or tokens. The documentation prompt notes this is the phase boundary that advances `current_phase` to 2 and `next_task` to `ms-2-1` on pass.

## Concerns and risks

The main risk is the review subagent collapsing the three-section spine or opening the report at Section 1 — the base template guards this heavily and the overlay explicitly defers to it, but it remains the most common review-format regression. A second risk is the appendix verifications being run against a stale `dist/` (the reviewer must build at HEAD before the self-hosting sweep, which the base template's Running-Validation step covers). The review-fix scope-source drift (template assumes interactive scoping; pipeline scopes at human-decision) is handled by the explicit instruction to read the human-decision handoff. Because Phase 1 is the dependency base, the prompt directs treating an UNMET appendix verdict as REQUEST_CHANGES/BLOCK material rather than a deferrable Low.
