# Documentation Prompt — sba-5-4: Field-Edge Treatment

You are the documentation step for sba-5-4. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter with the mechanical `rg '^\s*deviations: \[\]'` verification), commit message, process reflection. This prompt layers the overlays. If the generator reports zero deviations, the deviation-specific steps collapse to the standard flow.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose: the four-principles verdict table (generator's AND the evaluator's independent judgement), the arena table (what changed per arena, what was deliberately left), and the colour-scheme self-containment result. These feed directly into the phase review and Phase 8's field-edge verdict — they are the audit trail for spec unknown #3.

2. **Step 3a targets.** Walk the full Assumption Validation Log. This task completes Phase 5's implementation evidence for **A2** ("Slot remap + field edge suffices; no structural redesign needed"): with 5-1 through 5-4 all passed and the dual-site browser evidence in hand, A2 may move to Confirmed IF the evaluator's four-principles verdicts are clean and no structural redesign was needed anywhere in the phase — cite the evidence concretely (browser checkpoints, zero structural changes). If any verdict was equivocal, leave A2 for the phase review and record the override decision. Run the mandatory `git diff -- spec.md` verification after any row edit.

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `refactor` if the diff is CSS/markup boundary work (expected); `feat` only if a genuinely new user-visible capability appeared (not expected).

5. **next_task routing.** With sba-5-1..sba-5-4 all passed, the next pending task with satisfied dependencies is `sba-5-review`. Note the phase-completion state in your output (all Phase 5 implementation tasks passed → the review task is next).

## Hard Constraints

- No state-changing git commands; commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml`.
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
