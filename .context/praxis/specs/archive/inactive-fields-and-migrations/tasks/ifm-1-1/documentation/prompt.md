# Documentation — ifm-1-1: Foundation types + handle pattern + schema regen

You are the documentation step for ifm-1-1. Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. This task-specific prompt names the parameters and a few task-specific notes.

## Context the orchestrator hands you

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-1-1`
- `task_title`: "Add MigrationRule type + handle pattern constraint + schema regen + one-shot handle-pattern lint"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[data-layer-context-flow, schema-generation-invariant]`
- `diagrams`: `[]`

## Task-specific notes

1. **Schema-freshness signal**: If the evaluator's mechanical-check log shows `scripts/lint-config.test.ts > schema freshness` green, surface that explicitly in the session prose — it's the canonical signal that `schema-generation-invariant` was honoured.
2. **Handle-pattern lint outcome**: The session must record whether `node scripts/lint-handle-pattern.js` reported any violations. If yes, this is the first real-world validation of spec assumption **A1** ("Handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` does not break any existing config"). Update the Assumption Validation Log in `spec.md` per Step 3a of the standard documentation template:
   - All handles compliant → A1 status `Confirmed`, Validated When: `Phase 1 (ifm-1-1)`, Validation Method: "scripts/lint-handle-pattern.js scanned <N> handles across <M> YAML config files", Outcome: "No violations; the dotted-path delimiter is safely reservable."
   - Violations found → A1 status `Challenged` (not invalidated — the violation gives the team a choice; the pattern is still defensible after rename), with Outcome describing which handles violated.
3. **Lessons applied**: The generator should report both `schema-generation-invariant` (used to drive the regen-not-hand-edit discipline) and `data-layer-context-flow` (used as background context for "the type must reach every data-layer entry point"). If either is absent from the lessons_applied list, mention it in the session prose — and update the task's `lessons_applied` array accordingly.

## Commit message

Use this format. Substitute the actual session number from the progress index:

```
[ifm-1-1]: feat - Add MigrationRule type + handle pattern + regen schemas

Establishes the data-model and schema groundwork for the inactive-fields-
and-migrations spec. Adds the MigrationRule discriminated union and an
optional `migrations?: MigrationRule[]` field to both SectionConfig and
the post-type config interface. Reserves `.` as the dotted-path delimiter
by adding `^[a-zA-Z_][a-zA-Z0-9_-]*$` as the handle-pattern constraint in
both JSON schemas via the existing post-processor, and ships a one-shot
`scripts/lint-handle-pattern.js` to validate the constraint against every
shipped YAML config before regeneration. Regenerated both schemas via
`npm run generate:schema` (no hand edits).

Records session-NNN in the spec progress index.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adjust the "feat" type if the task ends up failing or being marked as a deviation. If the handle-pattern lint surfaced violations and the task ended `failed`, switch to:

```
[ifm-1-1]: chore - Mark failed pending handle-rename decision
```

with a body explaining the lint findings and what's needed to unblock.

## Standard procedure

Follow `.context/praxis/templates/documentation/standard.md` from Step 1 onward: write the session file at `progress/session-NNN.md`, update `progress/index.yaml`, update `tasks/index.yaml` (status, failure_count, last_failure_reason, current_phase, next_task), run the assumption-log audit per Step 3a, skip Step 3b (no deviations expected unless the lint failed), skip Step 4 (no diagrams in this task), craft the commit message, write the documentation-result handoff, and write the process reflection. Hard constraint: do NOT run `git commit`, `git add`, or any other state-changing git command — the orchestrator owns the commit step.
