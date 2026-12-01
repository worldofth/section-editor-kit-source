# Documentation — ifm-7.5-1: TS edit-time recursive migration application

You are the documentation step for ifm-7.5-1. Adapt the standard `templates/documentation/deviation.md` discipline below; the deviation variant is used because this task has known runtime discovery surface (the Approach Decision A vs B; section-path threading shape; whether to extend the toast format).

## Your job

- Read every prior handoff for this task: `handoffs/generator-result*.md`, `handoffs/evaluator-result*.md`, and any iteration variants of those files (`-1.md`, `-2.md`, etc.). Pick the LATEST successful iteration of each as the canonical record.
- Read `process-reflection-generator.md` and `process-reflection-evaluator.md` for narrative colour where the result handoffs are dry.
- Update `tasks/index.yaml` to set this task's `status` to `passed` (or `failed` if the evaluator's final verdict on iteration 3 was `fail`).
- Write a new progress session under `.context/praxis/specs/inactive-fields-and-migrations/progress/` per the two-step pattern: write the `.md` file first, then `Edit` `progress/index.yaml` to register it.
- Record any deviations from the generator prompt's planned approach in the task's `deviations` array in `tasks/index.yaml`.
- Write `handoffs/documentation-result.md` per the documentation-result template.

## What to capture in the progress session

- Approach Decision (A vs B) with the rationale the generator recorded.
- Section-path threading shape and rationale.
- Whether the toast format was extended and which tests changed.
- Each deviation surfaced by the generator, with `pre_approved` (per the prompt's authoring decisions) vs runtime-discovery classification, and whether it counts toward the spec's deviation budget.
- The Playwright fixture choice (live posts 222/224 vs seeded fixture) and the trade-off.
- Per the spec's deviation tracking (currently 22 across the spec — see `tasks/index.yaml.meta.deviation_tracking`), increment the count appropriately. Pre-approved decisions documented in the prompt do not count; runtime discoveries do.

## What to record in `tasks/index.yaml` `deviations` array for this task

Per the format established by ifm-3-2 and ifm-7-1, each deviation entry has:

```yaml
- description: "<verbatim or near-verbatim from generator-result>"
  pre_approved: <true | false>
  budget_counted: <true | false>
  notes: <optional short note explaining classification>
```

Pre-approved deviations are those the generator prompt explicitly authorised (e.g., choosing Option A or B; choosing the live-fixture vs seeded-fixture path). Runtime discoveries that the generator improvised in response to evaluator findings are NOT pre-approved.

## Status writes

Status writes happen ONLY at this step, not earlier. Update:

- `tasks/index.yaml` → this task's `status: passed` (or `failed`), `failure_count: <count of failed iterations>`, `last_failure_reason: <reason if failed>`.
- `tasks/index.yaml` → `next_task: ifm-7.5-2` (the dependent task).
- `tasks/index.yaml` → `meta.deviation_tracking.current_count` increment if deviations are budget-counted; add this task's id to `tasks_with_deviations` if it produced any.
- `progress/index.yaml` → append the new session entry (id, date, task_id, type, file).

## Diagrams

This task lists `architecture/reconciliation-flow.md` in its `diagrams` array. After the task closes, evaluate whether the existing diagram still accurately depicts the reconciliation flow given the recursive-descent walker landed. If the diagram needs an update, flag it for the phase review or open a small follow-up — do not redraw the diagram here, that is not in scope.

## What you do NOT do

- Do NOT write code or modify source files.
- Do NOT run validation commands — the evaluator already did that.
- Do NOT run `git commit`. Orchestrator owns commits (lesson `agent-git-discipline` weight 3).

## Output

- `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`.
- `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
- Updates to `tasks/index.yaml` and `progress/index.yaml` as described above.
- A new progress session `.md` file under `progress/`.
