# Task Creation Result — cef-8-1

## Task overview

cef-8-1 is the Phase-8 gate spike: a read-only audit of the config-editor UI that catalogues whether each of the 39 field-type YAMLs has a complete, authorable config-edit form (the form a user fills in when adding a field of that type to a section through the config editor). The deliverable is `cef-8-authoring-audit.md` with a per-field-type verdict (OK / Partial / Broken / Untestable), concrete findings for each non-OK form, and a Recommendations-for-cef-8-2 section that formally scopes the fix batch — including a total complexity estimate and a structural decision (single task / split / no-op / repurpose). This task exists because Phase 7 only exercised the config-editor UI incidentally; the kitchen-sink fixture was hand-authored. Arc B cannot proceed until we know which forms work and which don't. cef-8-1's findings gate cef-8-2's scope and cef-8-3's authoring feasibility.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/audit.md` as the discipline spine — auditor framing, no-fix discipline, scope-containment via working-tree cleanliness, and "the deliverable IS the work" framing. The paired-procedure pattern is honoured: `generator/audit-procedure.md` is authored as the runbook, derived from `.claude/templates/generator/audit-procedure-template.md`. The snapshot → mutate → diff → categorise → restore spine was adapted to a read-only UI audit (no mutation): Steps 0 (prerequisites, Docker check), 1 (test-bed strategy — create-flow or scratch-copy, explicitly no-save), 2 (walk inventory), 3 (record verdicts), 4 (write deliverable), 5 (restore working tree — empty for Strategy A, rm scratch for Strategy B), 6 (close agent-browser), 7 (self-check). A separate `generator/deliverable-structure.md` static context file enumerates the required sections of the deliverable so the auditor does not re-derive them. This mirrors cef-7-1's composition.

The evaluator prompt is heavily adapted from `.claude/templates/evaluator/prompt.md`. Phase 1 mechanical checks are skipped because the task's validations array is empty; Phase 2 browser is skipped because browser was used as an inspection tool (by the generator) but is not in the task's validations array. Phase 3 is restructured around three sub-phases: scope containment (hard gate — `git diff` against directory targets, scratch-file cleanup verification), deliverable completeness (section-by-section verification against `deliverable-structure.md`, row-count match between audit table and `ls` output), and qualitative review (spot-check three random rows, verify all "structural" field types are audited per `spec-category-assumption-verification`, verify recommendations are actionable, verify the no-save and fixture-integrity assertions hold).

The documentation prompt uses `.claude/templates/documentation/deviation.md` as the structural backbone (audit tasks frequently surface unanticipated findings) with explicit downgrade guidance: if the generator reports no deviations and the Out-of-Scope section is minimal, documentation records `type: standard`. This mirrors cef-7-1's composition. The commit message format is adapted to name the deliverable produced.

## Validations rationale

The task's `validations: []` matches the index entry. No automated check applies:

- `type-check`, `lint`, `test`, `build` — no source code touched
- `php-test` — no PHP touched
- `lint-config`, `lint-config-field-types` — read-only inspection of YAMLs, no edits
- `browser` — the generator uses agent-browser to inspect the UI, but no save round-trip happens and no browser checkpoint gate is needed; the evaluator's scope-containment phase covers verification that nothing was mutated by the browser session

This matches how cef-7-1 was evaluated: read-only audits are graded by deliverable correctness, not by mechanical test runs.

## Prompt design choices

The generator prompt is optimised for **no-fix discipline + complete 39-field coverage + actionable scope handoff to cef-8-2**. Three specific risk patterns the prompt guards against:

1. **Silent fix during inspection.** The auditor sees a form with a missing control and is tempted to patch the React component. The `out-of-scope-validation` lesson is prescribed and named, and the prompt's allowed-files list + the evaluator's scope-containment hard gate (with directory-targeted `git diff` checks) backstop the discipline.

2. **"Structural" fields skipped.** `tab`, `tabs`, `sections`, `child-section` are tagged structural or hidden-from-picker but each has a reachable config-edit form. `spec-category-assumption-verification` is prescribed; the procedure explicitly names these four handles and insists each be audited; the evaluator cross-checks the table for their presence.

3. **Compound-field sub-key omission.** Per cef-7-2's discovery, field-type YAMLs declare editor controls but React components define the stored shape. The prompt instructs the auditor to cross-check each compound field-type's form against the React component's prop interface (`src/components/fields/<Name>Field.tsx`), not against the field-type YAML. This is called out as the "highest-risk check" in the procedure.

The two static context files are `generator/audit-procedure.md` (the runbook; without it step ordering would have to be inferred) and `generator/deliverable-structure.md` (the required deliverable sections; without it the auditor re-derives the shape, risking missing sections like Recommendations-for-cef-8-2 which is the formal scope handoff).

Predecessor output (cef-7-7/7-8/7-9) is referenced in the prompt's Predecessor Output section: cef-7-8's addSection state-slice fix and cef-7-9's FieldRow memoisation are current runtime behaviours the auditor should expect, not misclassify as new bugs. The kitchen-sink fixture (`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`) is flagged as file-authored-not-config-editor-authored; the auditor must not use it as a save target (fixture-isolation-for-round-trip-tests).

The evaluator prompt is optimised for **scope-containment rigor**. The directory-targeted `git diff` checks (themes/blocks, plugin/configs, plugin/includes, src/) are the primary gate; a single modified source file fails the task. Secondary gates: row-count match between the audit table and `ls configs/field-types/ | wc -l`, presence of every required section, citation of screenshots that actually exist, actionability of the Recommendations section. The spot-check-three-random-rows methodology borrows from cef-7-1's evaluator — it scales well without requiring the evaluator to re-audit all 39 fields.

The documentation prompt uses the deviation variant by default with an explicit downgrade path; audit tasks sometimes run cleanly and the standard format is adequate then. The commit message format names the deliverable so future readers can trace the audit's output from the git log.

## Concerns and risks

- **Docker / browser environment dependency.** The audit needs a running Docker stack and the config-editor page reachable. If Docker is down or the WP site is unreachable, the audit cannot proceed. The procedure's Step 0 mandates the preflight; the generator should NOT attempt to audit via code reading alone because several classes of form defect (crashes, blank panels, broken validation) only manifest at runtime in the browser. If Docker refuses to come up, the generator should STOP and surface to the human rather than fake the audit.

- **Agent-browser session fragility.** React combobox interactions require a three-step click → snapshot → click pattern; snapshots go stale after scroll. The procedure references these patterns but the auditor will likely hit friction. The evaluator's Phase 3 does not re-run the audit; if the generator reports "4 field types could not be fully inspected due to agent-browser session crashes", the evaluator should accept this as a documented deviation rather than fail the task — as long as the deliverable records which handles were affected and why.

- **"Broken" vs "Partial" judgement calls.** A form that renders but lacks a placeholder is Partial-cosmetic; a form that renders but lacks a required sub-key control is Partial-blocking. The deliverable's verdict semantics are explicit, but the auditor's judgement on the boundary is unavoidable. The Cosmetic Observations section absorbs the former; the Findings section absorbs the latter. If the auditor over-flags cosmetic concerns as Partial, cef-8-2's scope inflates unnecessarily; if under-flagged, real blockers get missed. Mitigation: the Recommendations section requires a complexity estimate per finding — cosmetic-only findings naturally collapse to 15min estimates and are easy to triage.

- **Recommendations section dependency.** cef-8-2 is explicitly authored against this audit's Recommendations. If the audit surfaces a radically different scope than the plan anticipated (e.g., 15 forms need repair, or 0 need repair), the human may re-run `/create-tasks` against the findings before cef-8-2 dispatches. `requires_human_review: true` per the index — the human reads the deliverable before cef-8-2 runs.

- **Arc-B authoring feasibility depends on the exit condition.** If cef-8-1 surfaces that critical forms (children, sections, tabs, repeater) are broken, cef-8-3's authoring plan changes materially — those are the high-coverage structural fields in the kitchen-sink. The Summary section of the deliverable must explicitly state whether Arc B can proceed and under what conditions; the human uses this as the go/no-go for the remainder of Phase 8.

- **Thin validation coverage by design.** The task has `validations: []` — no type-check, lint, test, or build gate. This is correct for a read-only audit but means a subtle bug in the deliverable (e.g., a typo in a suspected-source-location citation) would not be caught mechanically. The evaluator's spot-check approach compensates statistically but not exhaustively.

## Revisions applied post-phase-review

- **L1 (lesson integration)**: Added an explicit "Apply `spec-category-assumption-verification`" subsection to the generator prompt naming `tab`, `tabs`, `sections`, `child-section`, and `hidden` by handle and requiring each to appear in the per-type audit table with a verdict grounded in an actual UI walk, not a short-circuit.
- **M1 (evaluator section enumeration)**: Expanded the evaluator's Phase 2 Deliverable Completeness section to enumerate the required deliverable sections inline (not just by reference to `generator/deliverable-structure.md`), so an evaluator reading only the evaluator prompt knows the expected shape.
