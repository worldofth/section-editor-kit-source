# Task Creation Result — ar-final

## Task overview

`ar-final` (phase 999, "Spec completion — remove from active, add to completed") is the terminal task of the
`audit-remediation` spec. It is a standard task (generator → evaluator → documentation). Its single
dependency is `ar-review-full`; once the full-spec review passes, this task performs the spec-tracking
bookkeeping that closes the spec: remove `audit-remediation` from `.context/praxis/specs/active.yaml` and
append a completed-spec entry to `.context/praxis/specs/completed.yaml`. It fills the closure gap between "the
work is reviewed and approved" and "the spec is recorded as done" — the same admin step that closed
`boundary-safety-hardening` and every prior completed spec.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md`, which is the catalogue's default for "one-off
configuration-file edits" and explicitly covers surgical edits to canonical short project files via its
"Static context declined for canonical project files" discipline — the exact shape here (two small YAML
index files read live at runtime, no frozen snapshot). The evaluator prompt adapts
`evaluator/prompt-markdown-only.md` rather than the standard `evaluator/prompt.md`, because the deliverable
is YAML-only with `validations: []`; that variant drops Phase 1 Mechanical Checks and makes Structural
Verification, Pattern-Parity, and Qualitative Review first-class, which is precisely what a
"did-the-index-edit-land-correctly" check needs. The documentation prompt adapts
`documentation/standard.md` (not the deviation variant) because the deliverable is fully specified with no
design latitude, and not `documentation/review.md` because this is a standard task, not a review task.

The evaluator adaptation carries three task-specific structural checks layered onto Phase S (audit-remediation
absent from active.yaml, present-exactly-once in completed.yaml with all required fields, both files
parse), a Phase P pattern-parity check against the `boundary-safety-hardening` sibling entry (field set,
key order, block-scalar style, in-place `path` convention), a documented Phase Po skip (praxis-framework
content), and a Phase Q faithfulness spot-check of the summary against `reviews/full-spec-review.md` and
`project-plan.md`.

## Validations rationale

`validations: []`. The deliverable is two YAML edits to praxis spec-tracking indexes — there is no
TypeScript, PHP, or test surface, so none of `type-check` / `lint` / `test` / `build` / `php-test` applies
(each is confirmed present in `config/commands.json`, but none is relevant to a YAML-index edit). The
verification burden shifts entirely to the markdown-only evaluator's structural, pattern-parity, and
qualitative phases, plus a YAML-parse check. This matches how the other markdown/YAML-only tasks in the
praxis corpus are configured.

## Prompt design choices

The generator prompt is optimised for two things: getting the mechanical edit exactly right (remove one
active entry cleanly, append one completed entry with the precise required field set and the in-place `path`)
and producing a faithful multi-phase summary. It carries an explicit per-phase outcome skeleton so the
generator does not have to re-derive the spec's arc from scratch, but instructs it to read `spec.md`,
`project-plan.md`, `reviews/full-spec-review.md`, and `progress/index.yaml` at runtime to ground every claim
— the skeleton is scaffolding, not a substitute for reading the actual outcomes. The single most important
guardrail is the "do NOT move/archive the spec folder" instruction: the recent completed specs
(`boundary-safety-hardening`, `inactive-fields-and-migrations`) kept their in-place `.context/praxis/specs/<name>`
path while the older archived specs used `.context/praxis/specs/archive/<name>`, and the generator must
follow the recent in-place precedent — the user confirmed this at task-creation time.

No static context files were staged. Both index files, plus the spec/plan/review sources for the summary,
are canonical project files read at runtime; the full-spec-review deliverable does not even exist until the
predecessor runs, so a frozen snapshot would be both stale and impossible to capture at authoring time.

## Concerns and risks

The main risk is the summary's faithfulness — a completion summary is prose synthesis, and the generator
could over- or under-state an outcome. The evaluator's Phase Q faithfulness spot-check against the full-spec
review and plan is the compensating control, and the prompt explicitly forbids inventing outcomes. A
secondary, low risk is block-scalar indentation drift in the appended completed.yaml entry (the sibling
entries use `summary: >-` with specific indentation); the evaluator's YAML-parse check and Phase P
style-parity check catch this. There are no missing predecessors at execution time (ar-review-full will have
run), and the deliverable is small and well-bounded — this is a low-complexity closure task.
