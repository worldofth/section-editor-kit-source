# Task Creation Result — cef-8-2

## Task overview

cef-8-2 is the Phase-8 pre-authoring fix batch. It closes every non-OK finding in cef-8-1's Recommendations section so that cef-8-3 can author the kitchen-sink-arc-b section through the config editor without hitting broken forms. Its scope is NOT pre-specified at task-creation time — it depends on what cef-8-1's audit discovers. The generator reads `cef-8-authoring-audit.md` at runtime and treats its Recommendations section as the fix scope. Three outcomes are possible: standard fix batch (scope ≤ 3hr, generator fixes the findings coordinated with a sweep table), scope halt (scope > 3hr, generator halts and recommends decomposition), no-op (audit found 0 non-OK findings). Each outcome has explicit handoff semantics and commit messages.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/coordinated-fix.md` as the structural spine — the prompt keeps the "confirm every named finding is addressable" step, the sweep discipline with sweep-table requirement, the third-level-fix permission with rationale, and the boundaries-and-output-format sections. The departure from the standard template is that the finding list is not hardcoded — the prompt instructs the generator to read cef-8-1's audit deliverable at runtime and derive scope from its Recommendations section. This is an unusual shape; no existing catalogue template handles "scope defined by an earlier task's deliverable", so the generator prompt embeds the halt condition (scope > 3hr) and the no-op condition (0 findings) inline. This pattern may be worth proposing as a catalogue entry called `generator/audit-driven-coordinated-fix.md` if cef-8-2 passes cleanly — flagged in Concerns below.

The evaluator prompt is heavily adapted from `.claude/templates/evaluator/prompt.md`. Phase 1 mechanical checks run the full suite (type-check, lint, test, build). Phase 2 browser testing is required because the fixes are UI-surface (config-edit forms) and mechanical checks alone cannot verify a form renders correctly. A "Scope-halt / No-op fast path" is added at the top: if the generator's handoff reports a halt or no-op outcome, the evaluator verifies the audit deliverable supports the claim and fast-passes without running mechanical or browser checks. Phase 3 qualitative review adds two specific sub-checks: scope-containment against cef-8-1's Recommendations (every finding was fixed or explicitly deferred; no files outside scope were modified), and sweep-table review (required for coordinated fixes per the `sweep-table-in-handoff` lesson). The evaluator also enforces reconciliation-awareness for any fix touching the data layer.

The documentation prompt uses `.claude/templates/documentation/deviation.md` as the default because cef-8-2's scope is audit-driven and will rarely match the plan's 2hr placeholder. The prompt explicitly enumerates the three possible outcomes (standard fix batch, scope halt, no-op) and provides tailored session content, task-index update guidance, and commit message templates for each. This is a departure from the standard deviation template, which assumes a single outcome shape. Worth considering as a reusable pattern for "outcome-branching documentation".

## Validations rationale

The task's `validations: [type-check, lint, test, build, browser]` match the index entry. Rationale:

- `type-check` — fixes likely touch TypeScript (React field components, prop interfaces). Required.
- `lint` — same reason. `.eslintrc` is present; lint is a codified convention gate.
- `test` — fixes to React components may break existing component tests under `src/components/fields/__tests__/` or the component's sibling `.test.tsx` file. Vitest suite must pass.
- `build` — the browser phase depends on compiled assets under `dist/assets/`. Without a build, the browser scenario tests pre-fix code.
- `browser` — config-edit form defects are observable only at runtime in the config-editor UI. Mechanical checks cannot verify "does the Save button re-enable after a sub-key is filled".

Excluded validations and why:

- `php-test` — excluded because the fix scope is predicted to be React-side (form rendering, prop interfaces). If cef-8-1's Recommendations surface a PHP-side fix (e.g., `ConfigFormHandler` save-path shape mismatch), the generator should note it and either (a) include php-test in the iteration via evaluator browser round-trip, or (b) flag the task needs its validations array expanded. The evaluator's "Round-Trip Validation Gate" in Phase 2 substitutes partially.
- `lint-config` / `lint-config-field-types` — excluded because the fix scope is form-rendering, not field-type YAML structure. If the generator edits a field-type YAML, the evaluator's qualitative review should spot-check `npm run lint:config:field-types` passes manually.

## Prompt design choices

The generator prompt is optimised for **audit-driven scope discipline + coordinated-fix sweep discipline + scope-halt safety net**. Three specific risks the prompt guards against:

1. **Scope creep.** Without an explicit halt condition, an agent might try to close all 8 findings when the audit predicted 4 and the real scope is 4hr. The prompt's halt-at-3hr rule + the evaluator's scope-containment check (any file modified outside cef-8-1's cited sources without documented third-level-fix rationale is a finding) backstop this.

2. **Missed sibling defects.** Coordinated fixes often close the obvious finding and miss the sibling. The sweep discipline is prescribed via `fix-all-errors` and `reconciliation-awareness`; the sweep table is required in the handoff; the evaluator verifies every finding has at least one row and checks that "skip" decisions carry specific reasons.

3. **Stale line-number citations.** cef-8-1's audit cites suspected source locations. Between cef-8-1 and cef-8-2, unrelated edits to `EditorStateContext.tsx` or `ComponentBody.tsx` (post-cef-7-8, post-cef-7-9) may have shifted lines. The prompt's Predecessor Output section names the recent cef-7-series edits and the handoff-runtime-read discipline, instructing the generator to read current file state before editing.

No static context files are included in the task folder because all required context is runtime-read:

- cef-8-1's audit deliverable (dynamic, not authored yet at cef-8-2 creation time)
- cef-8-1's generator-result handoff (runtime-read per `handoff-runtime-read`)
- The React field component files (runtime-read because the generator may need any subset)
- Predecessor handoffs for cef-7-8 and cef-7-9 (runtime-read)

Embedding static copies would stale the context.

The evaluator prompt is optimised for **fast-path outcome detection + full-mechanical + browser round-trip + scope-containment**. The fast path for halt/no-op is the largest departure from the default evaluator template; it is necessary because running the full suite on a halt or no-op wastes iteration cycles and muddies the verdict. The fast path also prevents a green "fake pass" if the generator fabricates a halt without the audit deliverable supporting it — the evaluator cross-references before short-circuiting.

The documentation prompt's multi-outcome structure is a departure from the default but matches reality: the commit message, session content, and task-index updates differ by outcome. Collapsing into a single generic variant would force the documentation agent to guess which outcome it is documenting.

## Concerns and risks

- **Audit deliverable may not be on disk at cef-8-2 dispatch.** The orchestrator must ensure cef-8-1 has completed before cef-8-2 runs. The dependencies array declares this (cef-8-2 depends on cef-8-1), and the orchestrator enforces dependency satisfaction. But if the human dispatches cef-8-2 manually out of order, the generator's first action (read the audit deliverable) will fail. The prompt instructs the generator to STOP and surface if the deliverable is missing — this is the right behaviour, but the human must know to expect it.

- **Scope estimate fidelity.** cef-8-1's complexity estimates are author-guesses, not measurements. A finding estimated as 30min may turn out to be 2hr. If the generator's discovery reveals the real scope > 3hr despite the audit claiming ≤ 3hr, the generator should halt at that point too. The prompt's halt-condition language covers this implicitly via the 3hr cap, but the evaluator should accept a late halt (after partial fixes landed but the generator recognised scope creep mid-task) if the generator cleanly reverts with `git checkout --` and writes an honest halt handoff.

- **Third-level fixes may break validations.** A fix that touches a TypeScript type affecting SectionConfig requires `npm run generate:schema` to regenerate JSON schemas (per `schema-generation-invariant`). If the generator forgets this, type-check may pass but a downstream schema-freshness test fails. The evaluator's Phase 1 catches this mechanically. The prompt names this case explicitly.

- **Browser round-trip requires a scratch test bed.** The evaluator's Phase 2 instructs Strategy B (scratch-copy + `rm`) for save round-trips. If the evaluator forgets and saves against `kitchen-sink.yaml`, that fixture is corrupted in-session. The prompt's "Fixture Isolation — Critical" section backstops this, naming every shipped fixture explicitly and instructing `rm` at end. Fixture corruption during the cef-8-2 evaluation would be a visible `git diff` that the orchestrator's commit step catches — a late catch but not silent.

- **The audit-driven-scope pattern is novel.** No other task in this spec or prior specs has used the "scope defined by the earlier task's deliverable" pattern. The halt and no-op paths are handled inline but may have edge cases the prompt does not anticipate (e.g., audit deliverable exists but is malformed; audit Recommendations section is empty but Findings section lists non-OK rows — a deliverable bug). The prompt instructs the generator to surface ambiguity to the orchestrator rather than improvise. If this pattern proves robust through Phase 8, flag it in the review for promotion to a catalogue entry (`generator/audit-driven-coordinated-fix.md`).

- **Outcome-branching documentation is unusual.** The documentation prompt branches on three outcomes. Risk: the documentation agent misidentifies the outcome and applies the wrong template. Mitigation: the prompt names the outcome-detection rule (read the generator's handoff; `git diff --stat` empty implies halt or no-op; non-empty implies fix batch; the halt vs no-op distinction is in the handoff prose).

- **No coverage for PHP-only fixes.** If cef-8-1 surfaces a form whose config-edit form renders correctly but whose save-path shape is wrong in PHP, the fix is PHP-side and this task's validations miss `php-test`. The prompt flags this and the evaluator's browser round-trip partially covers it via save+re-load, but a brittle PHP fix could slip through. Acceptable risk: the audit is explicitly about the UI form, not the save path.

## Revisions applied post-phase-review

- **M2 (lesson step-by-step integration)**: Added a "Lessons — Apply Step-by-Step" subsection to the generator prompt's How to Work section. It walks through `fix-all-errors` (grep siblings; record decisions in sweep table; fix in same changeset) and `reconciliation-awareness` (read reconcileFields before changing stored shape; run generate:schema when touching SectionConfig/PostTypeConfig; verify fixture round-trip does not drop keys) as concrete per-step guidance rather than abstract references.
- **L3 (error grouping guidance)**: Extended the evaluator's Error Capture section with grouping guidance: verbatim-capture is preserved as an absolute rule; short leading summary lines identifying root causes are allowed as a readability aid ABOVE the verbatim output. Grouping does not combine unrelated errors.
