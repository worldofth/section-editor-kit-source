# Documentation Prompt — sba-5-2: Component-Level Remap

You are the documentation step for sba-5-2. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session format, progress-index update, task-status fields, deviation recording (task-level array AND meta-counter with the mechanical `rg '^\s*deviations: \[\]'` verification), commit message, and process reflection. This prompt layers the task-specific overlays. If the generator reports zero deviations, the deviation-specific steps collapse to the standard flow — do not invent one.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Task-Specific Overlays

1. **Session content.** Carry into the session prose, verbatim: (a) the cleanup-list disposition table (all six rows — the JUDGEMENT-row rationales are the audit trail future reviewers need), (b) the one-primary audit table, (c) the mapping-table addendum (any new `@theme inline` slots such as the selection pair) — together with sba-5-1's session these keep the slot contract readable in one place for sba-6-1.

2. **Step 3a targets.** Walk the full Assumption Validation Log; the row this task bears on is **A2** ("Slot remap + field edge suffices") — component-level evidence accrues here but A2's closure instrument is the Phase 5 review/browser verdict; leave pending unless decisive, note the partial evidence. **A7** ("Amber resolves by absence") — this task touches colour surfaces; if no amber was introduced anywhere (expected), note that as accruing evidence, leave the row pending (Phase 8 is the instrument).

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **Commit type.** `refactor` — presentation remap with no user-visible capability change (tests updated in lockstep). E.g. `[sba-5-2]: refactor - Component remap: lavender focus/selection, pill primary, hardcoded-colour cleanup`.

5. **next_task routing.** Next pending with satisfied dependencies is `sba-5-3` (depends on sba-5-2). `current_phase` stays 5.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field.
- Session `.md` first, then `progress/index.yaml` (two-step order).
- Co-Authored-By stays the literal placeholder `{orchestrator will substitute}`.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`. Write the process reflection to `handoffs/process-reflection-documentation.md`.
