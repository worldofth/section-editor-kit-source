# Task Creation Result — rsh-final

## Task overview

- **ID**: rsh-final
- **Title**: Spec completion — remove from active, add to completed
- **Phase**: 999 (Spec closure)
- **Type**: standard task (generator / evaluator / documentation)
- **Dependencies**: rsh-review-full

rsh-final is the clerical closure task that retires the `rest-security-hardening` spec once the full-spec review (rsh-review-full) has passed. Its deliverable is two YAML edits — remove the spec from `.context/praxis/specs/active.yaml` and append a completed-index entry to `.context/praxis/specs/completed.yaml` with the in-place path, `status: completed`, `completed: 2026-09-29`, and a faithful summary block. The spec folder is left in place (the current convention). It is the last task in the spec: on pass, `next_task` becomes `null` and the spec is closed.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator sonnet → evaluator sonnet → documentation haiku).
- **generator/prompt.md**: adapts `templates/generator/general.md` as a YAML-edit brief with inlined edit targets and the exact completed-entry shape. A Predecessor Output section notes that rsh-review-full is a review task producing no code, so there is no code state to reconcile — the generator authors the summary from the spec's own artefacts.
- **evaluator/prompt.md**: adapts `templates/evaluator/prompt-markdown-only.md` — Phase 1 mechanical checks dropped (validations `[]`), with S/P/Q as first-class phases and Phase Po skipped-with-rationale (praxis project-state content). No lessons prescribed, so Phase C and Phase A do not run.
- **documentation/prompt.md**: adapts `templates/documentation/standard.md` — last-task closeout (next_task → null, current_phase stays 999), commit type `chore`.

## Validations rationale

`validations: []` — the deliverable is edits to two YAML index files with no automated runtime coverage, so no `type-check`/`lint`/`test`/`build`/`browser` applies (confirmed against `.context/praxis/config/commands.json`: none of those commands exercise the specs index files). The evaluator's markdown-only S/P/Q phases plus a YAML parse check are the verification surface. This matches the empty `validations` array already set for rsh-final in `tasks/index.yaml`.

## Prompt design choices

- **In-place convention (corrected at the review gate).** The completed spec is recorded with an in-place `path` (`.context/praxis/specs/rest-security-hardening`) and the folder is not moved. This matches every spec completed since 2026-08 (content-generation, frontend-framework, frontend-flow-restructure, starterkit-themes, docs-site, docs-voice-remediation, in-plugin-docs, string-registry-and-php-floor). The initial draft used the older `archive/` path plus a deferred `git mv`; the create-next-tasks phase review (finding H1) ground-truthed `completed.yaml` and established that the recent convention is in-place, so the design was switched. The in-place choice also removes the self-referential-move hazard entirely — rsh-final lives inside the spec tree, so any mid-pipeline move would have broken the still-pending evaluator + documentation steps and the orchestrator.
- **Summary authored from evidence, not memory.** The generator prompt directs reading `spec.md` (ACs + AVL), the full-spec review report, `tasks/index.yaml` (deviation counts), and the phase reviews before writing the `>-` summary block, and forbids fabricated figures — the evaluator's Phase Q spot-checks at least one number against the artefacts. This guards the durable historical record against confident-but-wrong closure prose.
- **Convention parity, scoped correctly.** Both prompts anchor on the recent in-place `completed.yaml` siblings (not the whole file, which is split between older archive entries and recent in-place ones) for the entry key set, the path convention, and the summary depth, so the closed entry is indistinguishable in shape from prior recent closures. The evaluator's Pattern-Parity phase names this split explicitly so it compares against the right group rather than overclaiming "every sibling."
- **No static context files.** The canonical files (`active.yaml`, `completed.yaml`, `spec.md`, the reviews) are stable project files read live at runtime per the "static context declined for canonical project files" discipline — a frozen snapshot would only risk staleness.

## Concerns and risks

- **Summary faithfulness depends on the generator actually reading the artefacts.** A sonnet generator could pattern-match a plausible summary from the spec name alone; the evaluator's Phase Q (faithfulness + one corroborated figure) is the backstop, and the prompt's explicit no-fabrication instruction is the first line of defence.
- **AVL should already be terminal** by the time rsh-final runs (rsh-review-full's job). The documentation prompt instructs leaving the AVL untouched and flagging (not silently fixing) any residual `Pending` row, so a missed row surfaces rather than being papered over at the very last step.
- **Convention could shift again.** The in-place vs archive split in `completed.yaml` means a future maintainer could reintroduce archiving; the prompts pin the current (in-place) convention explicitly with named recent siblings so the generator follows what the repo actually does now rather than the older top-of-file pattern.
