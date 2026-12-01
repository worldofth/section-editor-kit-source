# Task Creation Result — cef-7-1

## Task overview

cef-7-1 is the Phase 7 spike: a read-only audit producing `render-path-audit.md`, an inventory of every field-type YAML in the wp-component-editor plugin paired with its Sage Blade consumer template (if one exists). The audit's headline payload is per-field-type rows (handle, category, storage shape, has-config-set-default, live-fixture coverage, render-path verdict, notes) plus a special-case section dedicated to the `hidden` field type. The hidden-field special-case exists because it is the human's stated headline concern — the field stores a config-set value but it is unverified that this value reaches the rendered output. The deliverable becomes the design input for cef-7-2 (which authors the kitchen-sink section using the recommendations) and the verification baseline for cef-7-3 (which runs browser validation against the kitchen-sink). cef-7-1 produces no code and modifies no source files; the deliverable IS the work.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/audit.md` as the discipline spine — auditor framing, no-fix discipline, scope-containment via working-tree cleanliness verified by the evaluator, and the "deliverable IS the work" instruction. The template's pairing convention with a separate procedure file is honoured: `generator/audit-procedure.md` is created as the runbook, derived from `.claude/templates/generator/audit-procedure-template.md` but stripped of the snapshot/mutate/restore steps because this audit is read-only (no fixture mutation, no browser scenarios). The procedure file lists the five inventory steps in order, the deliverable structure, and the explicit "out of scope (do NOT do)" enumeration.

The procedure file's "Repository-specific paths" section names the field-type YAMLs directory, the Sage blocks directory, the PHP transformer, and the main content-type config — front-loaded so the agent does not re-discover them per step.

The evaluator prompt is heavily adapted from `.claude/templates/evaluator/prompt.md` — Phase 1 mechanical and Phase 2 browser are skipped (validations is empty), and Phase 3 is restructured around three sub-phases: scope containment (hard gate, including a directory-targeted `git diff` check on field-type YAMLs and Sage blocks), deliverable completeness (verifies the per-type table row count matches the YAML count from `ls`, and that the four required sections are present), and qualitative review (spot-check accuracy of three table rows, defensibility of the hidden-field trace, accuracy of "no live fixture coverage" claims, `spec-category-assumption-verification` adherence, and recommendations actionability for cef-7-2).

The documentation prompt uses `.claude/templates/documentation/deviation.md` as the structural backbone — audit tasks frequently surface unanticipated discoveries that warrant explicit recording even when the audit "passed". The prompt explicitly instructs the documentation agent to downgrade to a `standard` session if the generator-result reports no deviations and the deliverable's out-of-scope section is minimal — the deviation template structure provides the right scaffolding either way.

## Validations rationale

The task's `validations: []` matches the index entry. No automated check applies:

- `type-check`, `lint`, `test`, `build` — no source code touched
- `php-test` — no PHP touched
- `lint-config`, `lint-config-field-types` — read-only inspection of YAMLs, no edits
- `browser` — no UI surface; the audit is desk-only

The evaluator's scope-containment + deliverable-completeness phases substitute for mechanical checks. This matches how cef-3-1 (the earlier round-trip audit in this spec) was evaluated — read-only audits are evaluated by the deliverable's correctness and completeness, not by automated test runs.

## Prompt design choices

The generator prompt is optimised for **no-fix discipline + complete coverage**. The single largest risk is that the agent silently fixes drift it notices — a malformed YAML, a stale comment, a Blade template referencing a non-existent field — rather than recording the finding under "Out-of-scope observations". The audit template's no-fix language is reinforced in this prompt with an explicit allowed-files list and an explicit "the evaluator will FAIL if any source file is modified" warning. The `out-of-scope-validation` lesson is prescribed and named.

The second-largest risk is incomplete coverage — the agent omits a field-type YAML from the table because it "looks structural" (`tab.yaml`, `sections.yaml`, `child-section.yaml` with `hiddenFromPicker: true`). The `spec-category-assumption-verification` lesson is prescribed precisely to govern this: every YAML appears in the table even if its render verdict is "container-only, no rendered value of its own". The procedure file reinforces this in Step 1.

The procedure file (`generator/audit-procedure.md`) is the only static context. It is the runbook; without it the audit's step ordering would have to be inferred from the prompt, which is fragile. Considered and excluded: a static copy of the cef-4-3 generator-result (rejected — the procedure tells the agent to read it at runtime, which respects `handoff-runtime-read` discipline and avoids stale embedded line numbers).

The evaluator prompt is optimised for **specific completeness verification** — comparing the table row count against the actual `ls` count of field-type YAMLs (a row count mismatch is a hard finding), spot-checking three random rows for accuracy, and verifying the hidden-field trace cites actual code rather than fabricating precision. The directory-targeted `git diff` check (on field-type YAMLs and Sage blocks specifically) is a defence against the most likely scope violation: silently editing a YAML or Blade file to "improve" it during the audit.

The documentation prompt uses the deviation variant because audit tasks routinely surface unanticipated discoveries. The prompt's Step 1 includes explicit language for downgrading to a standard session if no deviations were reported — preventing inflated deviation counts when the audit ran cleanly.

## Concerns and risks

- **Hidden-field render trace may produce "Unknown" verdict.** If the trace through `ConfigTransformer.php` to a Blade consumer cannot be completed (e.g., no Blade currently consumes a `hidden`-typed field, because no live fixture currently uses one), the verdict will be "no-consumer-found". This is itself a valuable finding — it tells cef-7-2 that the kitchen-sink section MUST include a hidden field with a config-set value AND a Blade template that reads it AND cef-7-3 MUST verify the value reaches the rendered output. The deliverable's "Recommendations for cef-7-2" section formalises this. Risk: agent invents a verdict rather than honestly reporting the gap. Mitigation: prompt explicitly says "Honest 'Unknown — to be located during downstream triage' verdicts are acceptable; fabricated certainty is not."
- **Field-type YAML count is volatile across reads.** New field-type YAMLs may be added in the future; the count of 37 (from current state) is not guaranteed at runtime. The evaluator dynamically counts via `ls` rather than hardcoding 37 — robust to additions.
- **Live-fixture coverage is binary, not gradient.** A field handle may appear in showcase.yaml but only in a context that doesn't exercise its full save/load round-trip. The audit's "covered" verdict is structural-presence only, not "round-trip verified". The Recommendations section should distinguish — and the prompt instructs the agent to flag any handle whose presence is suspect.
- **Parallel execution with cef-7-0**: cef-7-1 reads source files but writes only to its own `tasks/cef-7-1/handoffs/` directory. cef-7-0 writes only to `.claude/lessons/`, `.claude/templates/`, and `.claude/CLAUDE.md`. No file-level overlap. The orchestrator's worktree-per-task setup prevents accidental contention.
- **Downstream task shape depends on this audit's output.** If the audit surfaces a wide gap (e.g., "8 field types have no template consumer; 3 of those are commonly used in production"), cef-7-2's kitchen-sink scope grows substantially. The Recommendations section is the formal handoff to cef-7-2 — the human will read it before cef-7-2 dispatches.
- **`requires_human_review: true`** per the index entry — the deliverable IS a design input for downstream tasks, so the human reviews it before cef-7-2 runs. The orchestrator should pause for human review of `render-path-audit.md` between cef-7-1 passing and cef-7-2 dispatching.
