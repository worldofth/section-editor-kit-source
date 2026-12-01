# Documentation — far-6-1: Populate context/praxis

Follow `.claude/templates/documentation/standard.md` verbatim. This task is bounded deterministic content copy with path-rewrite discipline — the expected path is `standard.md`, not `deviation.md`.

If the generator handoff at `handoffs/generator-result-*.md` (latest iteration) reports `Deviations: None` (the expected case), stay on `standard.md`.

If the generator handoff reports a substantive deviation, switch autonomously to `.claude/templates/documentation/deviation.md` and record the deviation per that template. A lesson-count drift from 31 at authoring time to a different number at execution is a runtime-read observation, NOT a deviation — the generator prompt explicitly instructs the agent to runtime-read the authoritative count. Do not escalate count drift to a deviation entry.

## Task-Specific Context

- **Task ID**: `far-6-1`
- **Task title**: Populate context/praxis with lessons, diagrams, live indexes, scaffold templates, project-bleed templates, config
- **Phase**: 6
- **Spec path**: `.claude/specs/frameworks-and-routes`
- **Diagrams associated**: `architecture/overall-architecture.md`, `architecture/crud-operations.md`, `architecture/validation-flow.md`, `architecture/reconciliation-flow.md`, `architecture/recursive-nesting.md`, `preview/initial-load-sequence.md`, `preview/live-update-cycle.md` — these live under `.claude/diagrams/` at source and are being COPIED to `context/praxis/diagrams/` by this task. The diagrams themselves are not substantively modified by the task; the diagram evaluation step in `standard.md` should verify they arrived intact at the destination, not re-evaluate their accuracy against current code (they were current before the copy; they are current after the copy).

## Status Intent

On a `pass` verdict from the evaluator, update `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

- Set `tasks[id=far-6-1].status` to `passed`
- Set the global `next_task` field to `far-6-review`
- Set `current_phase` to 6

On an `iterate` or `fail` verdict, follow the standard template's failure handling — increment `failure_count`, record `last_failure_reason`, do not advance `next_task`.

## Progress Session

Write the session `.md` file to `.claude/specs/frameworks-and-routes/progress/session-NNN.md` (next available session number, zero-padded three digits). NOT `/tmp/`, NOT anywhere else. Per the session template, capture what was copied, any runtime-read count observations, and which acceptance prongs were verified.

## Commit Message

Use the spec's commit-message convention observed on recent commits: `[far-6-1]: chore - Populate context/praxis with lessons, diagrams, indexes, templates, config`.
