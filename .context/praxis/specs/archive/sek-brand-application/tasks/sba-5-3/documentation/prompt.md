# Documentation Prompt — sba-5-3: Motion Ladder

You are the documentation step for sba-5-3. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter with the mechanical `rg '^\s*deviations: \[\]'` verification), commit message, process reflection. This prompt layers the overlays. If the generator reports zero deviations, the deviation-specific steps collapse to the standard flow.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose: the per-surface mechanism table (surface | mechanism | result — the research-table mirror), the motion addendum to the theme contract (ease vars + the default-timing swap), the reduced-motion exemption shape, and the stagger implementation shape (guard, cap, delay source). If the evaluator used the documented code-path fallback for the reduced-motion check (CDP emulation unavailable), record that explicitly — Phase 8's live review inherits the residual verification.

2. **Step 3a targets.** Walk the full Assumption Validation Log. This task's evidence mainly accrues to **A2** (slot remap + field edge sufficiency — motion is part of "no structural redesign needed"); leave pending unless decisive, note partial evidence.

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `refactor` — motion re-materialisation, no capability change. E.g. `[sba-5-3]: refactor - Motion ladder: workhorse ease-out, reduced-motion floor, arrival stagger`.

5. **next_task routing.** Next pending with satisfied dependencies is `sba-5-4` (depends on sba-5-1, which has passed). `current_phase` stays 5.

## Hard Constraints

- No state-changing git commands; commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml`.
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
