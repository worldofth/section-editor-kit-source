# Task Creation Result: cef-4-review

## Task Overview

- **ID**: cef-4-review
- **Title**: Phase 4 review — Drift fixes
- **Phase**: 4
- **Complexity**: 1hr
- **What it accomplishes**: End-of-phase review of all five Phase 4 implementation tasks (cef-4-1..5). Produces a structured review report with code findings, lesson recommendations, and template-catalogue recommendations. The human-decision step gates the outcome (APPROVE / REQUEST_CHANGES / BLOCK), and review-fix executes any approved remediation.

## Pipeline Shape: Review (not Standard)

This task uses `templates/base/review-pipeline.yaml`. Pipeline steps:

1. **review** (opus) — produces the report
2. **human-decision** (no model — runs in main conversation thread) — three sequential decision gates
3. **review-fix** (opus, optional) — runs only on REQUEST_CHANGES; remediation
4. **documentation** (haiku) — closes out the task, writes session, updates index

Folder shape: `review/` and `documentation/` subdirectories (NOT `generator/` or `evaluator/`).

## Template Catalogue Patterns Referenced

### Review: `templates/review/phase-review.md` (adapting)

Customisations:

- **Phase-4-specific focus areas** added: cross-task regression risk (5 implementation tasks all touched ConfigTransformer.php), code-quality consistency after multi-generator edits, design-decision validation (cef-4-3 hidden field invisibility, cef-4-5 chosen shape), coordinated multi-finding fix assessment (cef-4-1)
- **Phase-4-specific lessons** named: fix-all-errors (cef-4-1), reconciliation-awareness (cef-4-1/2/3), out-of-scope-validation (every task), refactors-replace (cef-4-2), spec-category-assumption-verification (cef-4-3 hidden category)
- **Phase-4-specific template catalogue questions** named: coordinated multi-finding template variant?, predecessor-handoff-runtime-read pattern promotion?, synthetic-test-required pattern?, php-evaluator selection accuracy?

The full review methodology lives in `templates/review/phase-review.md` — the cef-4-review prompt explicitly instructs the reviewer to read it and apply the methodology with the phase-4-specific adaptations.

### Human-decision: `templates/review/human-decision.md` (adapting)

Customisations:

- Standard three-gate structure preserved (Code findings / Lessons / Templates)
- **Phase-4-specific severity calibration** added to Decision 1: regression of an earlier Phase fix is Critical or High; cef-4-5 chosen shape applied inconsistently is Medium; ConfigTransformer.php style drift is Low
- **Phase-4-specific lesson signals** named in Decision 2: reinforcements for fix-all-errors / reconciliation-awareness, weight adjustments for sweep discipline, candidates for new lessons on coordinated-multi-finding-fix or design-decision verification
- **Phase-4-specific template catalogue signals** named in Decision 3: coordinated-fix.md variant, predecessor-handoff pattern promotion, synthetic-test pattern, php-evaluator selection rule sharpening
- **Post-decision routing notes** include the cef-5-1 unblock pointer ("`/create-next-task` for Phase 5 needed before `/work-next` can dispatch")

### Review-fix: `templates/review/review-fix.md` (as-is, with phase-4 notes)

Customisations:

- Generic methodology preserved — read the human-decision handoff for scope, do not re-ask the human
- Phase-4-specific notes added on likely scope of code fixes (regression remediation, ConfigTransformer.php cleanup, cef-4-3 hidden field gaps, cef-4-5 sweep gaps), lesson edits, and template-catalogue edits
- Re-review recommendation guidance: substantive remediation → recommend re-review; markdown-only or single-line fixes → human may skip

### Documentation: `templates/documentation/review.md` (adapting)

Customisations:

- **Phase-4-specific session content** required: explicitly note which Phase 4 implementation tasks were affected by review-fix changes and whether the changes regressed any of their fixes
- **current_phase advancement rule** stated explicitly: advance to 5 only when ALL six Phase 4 tasks (cef-4-1..5 + cef-4-review) are passed/superseded
- **Diagram evaluation** for `architecture/crud-operations.md` — relevant if review-fix touched ConfigTransformer.php or React reconciliation (cef-4-1 already flagged this diagram as potentially affected)
- **Phase completion note** required: if Phase 4 just completed, the doc agent must state that Phase 5 is unblocked AND that the human must run `/create-next-task` before `/work-next` can dispatch cef-5-1
- Three commit message templates provided (APPROVE / REQUEST_CHANGES + remediation / BLOCK)

## Validations Rationale

`[]` — review tasks have no automated validation. The reviewer runs validation commands as part of the review methodology (per the source template), but the validations field on the task is empty because there is no pass/fail mechanical gate at the task level.

## Prompt Design Choices

The four prompts are written as **thin adaptations** of the source templates rather than verbatim copies. Each prompt:

1. Names the source template authoritatively ("Follow this template")
2. Names the phase-specific adaptations (focus areas, severity calibrations, lesson signals, template-catalogue questions)
3. Points at the specific handoffs and paths the agent will work with

This design choice reduces drift between the cef-4-review prompts and the source templates: when the source templates evolve, this task's prompts inherit the changes automatically (since they delegate methodology). Phase-specific adaptations are isolated to phase-specific sections.

## Concerns and Risks

- **Template drift between human-decision template and pipeline reality**: per the create-next-task skill notes, there is a known drift where the review-fix template assumes it handles scoping itself, but the actual pipeline has the human-decision step do the scoping separately. The cef-4-review review-fix prompt explicitly instructs the agent to read the human-decision handoff for scope and NOT re-ask. This compensates for the template drift at the task-prompt level.
- **Documentation step's diagram evaluation depends on review-fix scope**: if review-fix touched ConfigTransformer.php or React reconciliation, the doc agent must evaluate whether `crud-operations.md` needs updating. The prompt provides the framework but the doc agent makes the call.
- **Phase boundary advancement rule**: the doc agent must understand that `current_phase` advances to 5 ONLY when all six Phase 4 tasks (5 implementation + 1 review) are passed. The prompt states this explicitly.
- **Phase 5 unblock note**: the doc agent must surface that `/create-next-task` is needed before Phase 5 can run. Without this, the human may attempt `/work-next` and the orchestrator will hit the empty-folder placeholder for cef-5-1.

## Predecessor Deviations

All five Phase 4 implementation tasks' outcomes unknown at authoring time. The review prompt instructs the reviewer to assess actual outcomes via the standard methodology — including reading task-creation-result handoffs to compare intent vs execution.
