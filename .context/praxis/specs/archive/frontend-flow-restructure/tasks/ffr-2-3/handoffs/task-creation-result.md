# Task Creation Result — ffr-2-3

## Task overview

ffr-2-3 is the spec-reconciliation task of Phase 2. It records the composition/altitude/two-tree architecture narrative — the model ffr-2-1 authored into `composition-model.md` and ffr-2-2 validated live — into the Architecture Overview section of both governing specs (`frontend-framework` and `frontend-quality-floor-and-budgets`), and notes that this spec reopens both (they were closed with their flow diagrams flipped to `implemented`). It is a surgical mirror edit: the content is dictated by the reference doc, and the load-bearing constraint is what it must NOT touch — the pin-schema Data Models (Phase 3 owns those) and the full cross-spec reconciliation / closure disposition (Phase 9 owns that).

## Template catalogue patterns referenced

The generator backbone is `generator/skill-implementation.md` (praxis spec markdown authoring), combined with the Sections-to-TOUCH / NOT-to-TOUCH surgical-edit discipline drawn from `generator/praxis-reference-or-template-authoring.md`. That combination is deliberate: skill-implementation.md supplies the spec-authoring conventions and the verbatim-anchor surgical-Edit pattern, while the sections-to-touch/not-touch scaffolding gives the generator (and the evaluator) a concrete scope checklist — touch only Architecture Overview, leave Data Models and every other section verbatim. The evaluator is `evaluator/prompt-markdown-only.md` with a surgical scope-containment Phase S. The documentation step is `documentation/standard.md` because there is no design latitude and no expected deviation.

## Validations rationale

`validations: []`. The deliverable is markdown edits to two spec files, with no automated runtime check that applies. The verification burden sits in the evaluator's Structural (surgical scope-containment — Data Models untouched), Pattern-Parity (cross-spec consistency, mirrors composition-model.md), and Qualitative phases. Phase Po is skipped with documented rationale because praxis spec content under `.context/praxis/specs/` is project-bound by design.

## Prompt design choices

The prompt is optimised for scope containment. It names the exact sections to touch (`## Architecture Overview` in each spec) and the exact sections to preserve verbatim (`## Data Models` above all, plus every other section), and it explains WHY the Data Models boundary matters: Phase 3 migrates the pin schema byte-symmetric across six parity sources, and recording reference/link keys into a Data Models section here would create drift Phase 3 then has to fight. It also fences off Phase-9 work explicitly (no acceptance reconciliation, no Closure Disposition rewrite, no active/completed move) so the reopened-status note stays a note rather than sliding into the full cross-spec reconciliation ffr-9-2 owns. The prompt requires a post-edit `git diff` per spec to confirm hunks fall only inside Architecture Overview, and names composition-model.md as the canonical narrative to mirror (both specs must stay consistent with it and with each other, without locking the pin schema).

## Concerns and risks

The primary risk is boundary bleed in two directions: down into Data Models (locking a pin schema Phase 3 owns) and forward into Phase 9 (reconciling acceptance / rewriting the closure disposition). The prompt and evaluator guard both explicitly — the evaluator confirms every diff hunk sits inside Architecture Overview and flags any Phase-9 reconciliation as scope creep. A secondary risk is cross-spec inconsistency, where the two Architecture Overviews describe the model differently; the evaluator reads both and confirms they agree with each other and with composition-model.md. Because this task depends only on ffr-2-1 (not ffr-2-2), it can run before the live proof lands; that is acceptable — recording the architecture narrative does not require the proof, and the phase review reconciles the whole picture afterward.
