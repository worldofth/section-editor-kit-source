# Task Creation Result — scd-final

## Task overview

`scd-final` is the spec's admin-closure task. It runs after `scd-review-full` has passed and the full-spec review has issued its APPROVE verdict (with the Closure-Phase Sidebar resolved). The task is mechanical and entirely admin-shaped: two literal YAML edits — remove the spec's entry from `.context/praxis/specs/active.yaml`, append a corresponding entry to `.context/praxis/specs/completed.yaml`. No source code, no design decisions, no behavioural verification. The task closes out the `slash-command-dispatch` spec's lifecycle.

After scd-final passes, the spec is fully closed: every task has `status: passed`, `current_phase` remains at 999 (the spec's last phase), `next_task` is `null`, the spec entry lives in `completed.yaml` with a substantive multi-line summary capturing scope and outcomes, and `active.yaml` no longer references the spec.

## Template catalogue patterns referenced

The task uses the standard three-step pipeline (generator / evaluator / documentation) with these adaptations:

**Generator** adapts `templates/generator/general.md`. The choice over `skill-implementation.md` reflects that the deliverable is YAML configuration edits to praxis spec-tracking files, not skill/template/reference-doc authoring. `general.md` is the correct backbone for mechanical configuration-file edits per its own Selection Guidance. The prompt inlines the literal entry shapes (the active.yaml entry to remove, the completed.yaml entry to append) so the generator does not need to discover or invent the shape. The Edit-tool surgical-append approach is preferred for completed.yaml to preserve byte-identical existing content.

**Evaluator** adapts `templates/evaluator/prompt-markdown-only.md`. The deliverable is YAML-only with `validations: []`, which is the canonical fit for the markdown-only evaluator variant. Phase Po is **default-skipped with documented rationale** per the codified nine-consecutive-recurrence precedent — the deliverable is praxis-framework content authored AT this project FOR this project's praxis spec-tracking workflow. The Phase Po Skip Rationale section in the evaluator prompt names the five required elements explicitly. Phase S, Phase P, Phase Q are first-class.

**Documentation** adapts `templates/documentation/standard.md`. The adaptation: set `next_task` to `null` (the spec has no further pending tasks), LEAVE `current_phase` at 999 (the spec's last phase number — the praxis convention is to leave `current_phase` at the last completed phase, not advance past it for closure), skip Step 3a (Assumption Log audit — closed by scd-review-full), and use the `[scd-final]: chore -` commit-message format. The commit type `chore` is correct per the documentation template's commit type selector (internal-only housekeeping; no production code change, no test addition).

## Validations rationale

Validations array is empty (`[]`). The deliverable is two YAML edits to praxis spec-tracking files. There is no `type-check`, `lint`, `test`, or `build` that applies to `.context/praxis/specs/*.yaml`. The `lint-config` and `lint-config-field-types` commands target component editor configuration files (not praxis spec tracking) and do not apply.

The validation surface for this task is structural (Phase S confirms both edits landed and the YAML remains valid), pattern-parity (Phase P confirms the new completed.yaml entry's shape matches the file's existing entries), and qualitative (Phase Q confirms the summary is substantive and accurately reflects the spec's execution outcomes).

## Prompt design choices

The generator prompt inlines the literal Edit shapes for both files. This removes ambiguity at the lowest cost: the generator does not need to read the active.yaml entry and infer its boundary; the prompt names the 12-line block verbatim. Same for the completed.yaml append: the prompt names the canonical `name` / `path` / `summary` triple and the `>-` block-scalar form for the multi-line summary.

The generator prompt's "Adapt the summary's content" instruction acknowledges that the wording above the prompt is authoring-time — if scd-review-full's handoff captured a divergence between the active.yaml plan-summary and the actual execution outcome (e.g., the 41-reference figure in the active.yaml plan became 87 references in execution because Phase 3 scope grew to include code-fence blocks and discovery refusal-messages), the generator should reflect the actual outcome, not the authoring-time wording. The prompt names this explicitly so the generator does not feel locked to a possibly-stale summary.

The evaluator's Phase Po skip rationale is the load-bearing portability discipline element. Without the rationale, the skip would be silent and a process failure. With the rationale, the skip is auditable: a reviewer can read the five required elements (what the deliverable is / why project-bound is correct / what the standard grep would surface / why running anyway would be worse / the exemption claim) and confirm the project-bound framing is correct for this deliverable.

The documentation prompt's "next_task = null" instruction is the spec-closure signal. When `work-next` reads the index and sees `next_task: null`, it surfaces the spec as complete. The "current_phase stays at 999" instruction is the matching convention — the spec's last phase number is 999; advancing past it would create a phantom phase that does not correspond to any task.

## Concerns and risks

The primary risk is the generator drifting in summary content. The completed.yaml entry's `summary` is the canonical historical record of the spec's outcomes; if the generator paraphrases sloppily or omits load-bearing detail (the two skill files, the routing protocol deletion, the sweep counts, the new lesson, the template-catalogue additions), the historical record loses precision. The prompt names the load-bearing detail explicitly (specific file paths, specific counts, specific identifiers) so the generator has a checklist to verify against.

A secondary risk is the surgical Edit on active.yaml failing if the file's contents diverged from the authoring-time shape (e.g., a new spec entered active.yaml between scd-final's authoring and execution). The prompt names this scenario: "if the file at runtime has more than one active spec entry, only remove the slash-command-dispatch entry and leave the others intact." The generator should Read the file before constructing the Edit, not assume the authoring-time shape.

A tertiary risk is the evaluator misclassifying Phase Po. If the evaluator runs the portability grep against the YAML files instead of skipping with rationale, the grep will return many hits (project-relative paths, praxis route references) and either pollute the findings or trigger a misleading "iterate" verdict. The prompt names the skip explicitly and structures the rationale section with the five required elements so the evaluator follows the codified default rather than re-deriving.

The task's `lessons` array is empty. The documentation step's Lessons Applied section should state "The task's lessons array is empty" explicitly, per the Enumeration Discipline subsection now codified in `templates/generator/general.md` and the other generator templates. The prompt names this explicitly so the generator does NOT open with "No lessons were prescribed" wording (which would be auditable as a mismatch against the codified discipline).
