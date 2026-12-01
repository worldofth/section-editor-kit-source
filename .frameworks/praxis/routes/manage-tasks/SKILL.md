---
name: manage-tasks
description: Query and update tasks with targeted reads/writes instead of full file operations. Use when the user asks about task status, wants to mark a task as done or failed, check what task is next, add a new task, update task fields, split a large task, adjust dependencies, or get a summary of task progress. Triggers include "what's the next task", "mark task X as passed", "update task status", "add a new task to phase 2", "show task summary", "show pipeline status", or any request to read or modify tasks/index.yaml.
argument-hint: <spec-path>
---

Query and update tasks by directly reading and editing `tasks/index.yaml`.

**Philosophical Frame**: Precise interaction with the task data - touch only what you need.

## When to Use

- Checking what task is next
- Updating a single task's status, failure count, or notes
- Adding deviations to a task
- Adding new tasks to a phase
- Viewing pipeline step status and execution history for a task
- Getting summary stats for dashboards

## Data Location

**Global task index**: `<spec-path>/tasks/index.yaml` -- the single source of truth for task metadata (id, title, phase, status, complexity, dependencies, validations, etc.). Read with the Read tool, edit with the Edit tool.

**Task folders**: Each task ID corresponds to a folder at `<spec-path>/tasks/{id}/`. The folder contains:
- `index.yaml` -- pipeline definition (steps, prompts, context, handoff paths)
- `handoffs/index.yaml` -- execution trace (which steps ran, status, timestamps)
- `handoffs/` -- directory containing handoff artifact files
- Step-specific subdirectories (e.g., `generator/`, `evaluator/`) with prompt and context files

## Available Operations

### Get Next Task

Read `<spec-path>/tasks/index.yaml`. Apply this priority logic to the `tasks` array:

1. **Retry candidates**: Find any task with `status: failed` and `failure_count < 3`. If multiple, pick the lowest phase.
2. **Blocked detection**: If any task has `status: failed` and `failure_count >= 3`, report blocked state with the task details.
3. **Next pending**: First task (by array position) with `status: pending` whose `dependencies` all have `status: passed` or `status: superseded`. Prefer lower phase numbers.
4. **All complete**: If every task has `status: passed` or `status: superseded`.
5. **Dependencies unmet**: Pending tasks exist but none have all dependencies satisfied.

### Get Task by ID

Read `<spec-path>/tasks/index.yaml` and find the task entry matching the given ID. Display the global index fields (status, phase, complexity, dependencies, validations, etc.).

Then read the task folder for execution details:

1. **Pipeline status**: Read `<spec-path>/tasks/{id}/index.yaml` to display the pipeline steps. For each step, show its name, whether it is optional, and its prompt path. Cross-reference with the handoff index to show which steps have completed, which are pending, and which failed.

2. **Execution history**: If `<spec-path>/tasks/{id}/handoffs/index.yaml` exists, read it and summarise the handoff entries. For each entry, show the step name, status, timestamp, and context stats. Highlight any out-of-order signals (`next_step` fields) that indicate retry loops.

3. **Folder path**: Display the task folder location (`tasks/{id}/`) for reference.

### Update Task Fields

Read `<spec-path>/tasks/index.yaml`, find the task by ID, then use the Edit tool to change specific fields. Common updates:

- `status` -- pending, in-progress, passed, failed, superseded
- `failure_count` -- integer
- `last_failure_reason` -- string
- `complexity` -- estimate string
- `requires_human_review` -- true/false

### Add Deviation to Task

Read `<spec-path>/tasks/index.yaml`, find the task by ID, then Edit to append a new entry to its `deviations` array:

```yaml
      - session: session-NNN
        type: implementation_approach
        description: Plan assumed X, but Y was required because Z
```

Also Edit `meta.deviation_tracking` to increment `current_count` and add the task ID to `tasks_with_deviations` if not already present.

### Update Meta Fields

Read `<spec-path>/tasks/index.yaml`, then Edit the `meta` section. Common updates:

- `meta.total_tasks` -- total task count
- `meta.deviation_tracking.current_count` -- deviation count
- `meta.deviation_tracking.tasks_with_deviations` -- add task ID
- `meta.rules` -- append new rule

### Add New Task

Two-step process:

**Step 1: Edit `tasks/index.yaml`** to append the new task to the `tasks` array and increment `meta.total_tasks`:

```yaml
  - id: auth-2-4
    title: Handle edge case for expired tokens
    phase: 2
    status: pending
    complexity: 30min
    dependencies: []
    validations: [type-check, test]
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: []
    lessons: []
    deviations: []
```

**Step 2**: Note that the task folder (`tasks/{id}/`) must also be created with its `index.yaml` pipeline definition, prompt files, and handoff directory. This folder creation is handled by the `create-tasks` skill or the review-fix template, not by manage-tasks. When adding a task via manage-tasks, record the global index entry and inform the user that `create-tasks` must be run to generate the task folder structure.

### Mark Task as Superseded

Edit `tasks/index.yaml` to set the task's `status` to `superseded`.

**Superseding rules:**
- Superseded tasks are skipped during traversal
- Dependencies on superseded tasks must be updated manually
- Related tasks in the same phase are NOT automatically superseded
- **Re-address the register in the same change.** Every open coordination note addressed to the superseded task (`rg -n -F '→ <task-id>]' <spec-path>/progress <spec-path>/spec.md`) and every Assumption Validation Log row whose `Validated When` or deferral target names it must move, in the same change, to the absorbing task id or to a named `follow-up.md` item. Record the supersession and its successor mapping in `spec.md` (for a whole phase, set its phases-table Status to `superseded (<successor>)`). Follow `.context/praxis/templates/documentation/standard.md` Step 3d § "A supersession re-addresses the register in the same change" for the token mechanics. Origin: plugin-directory-submission pds-review-full Section 3 Rec 5 (commit `31a93f9d` superseded Phase 6 but left 11 notes and 4 AVL rows with dead owners).

### Split Large Task

Mark the original as superseded and add new smaller tasks:

1. Edit `tasks/index.yaml` to set `status: superseded` on the original task
2. Edit `tasks/index.yaml` to append the new task entries and increment `meta.total_tasks`
3. Note that task folders for the new tasks must be created by `create-tasks` -- manage-tasks only handles the global index entries

### Move Task Between Phases

Edit `tasks/index.yaml` to change the task's `phase` field. Task folder names are based on task IDs (not phases), so no folder rename is needed.

### Adjust Dependencies

Edit `tasks/index.yaml` to modify the `dependencies` array on the relevant task entries.

### Validation After Restructuring

After significant task changes:

1. Verify task folders exist for all task IDs in `tasks/index.yaml` (each should have `tasks/{id}/index.yaml`)
2. Check all dependency IDs reference valid tasks with no circular dependencies
3. Update `meta.deviation_tracking` if the restructuring is itself a deviation

### Get Summary Stats

Read `<spec-path>/tasks/index.yaml` and compute:
- Total tasks and counts by status
- Phase-by-phase breakdown (group tasks by `phase`, count statuses per phase)
- Phase completion: a phase is complete when all its tasks are `passed` or `superseded`
- Blocked tasks: tasks with `failure_count >= 3`
- Deviation tracking from `meta.deviation_tracking`

### Get Pipeline Summary (All Tasks)

Read `<spec-path>/tasks/index.yaml` for the task list, then for each task that has `status: in-progress` or `status: failed`, read its `tasks/{id}/handoffs/index.yaml` to provide a pipeline-level view: which steps completed, which are pending, and any active retry loops.

## Primary Tools

- **Read** -- read `tasks/index.yaml`, individual `tasks/{id}/index.yaml` pipeline definitions, and `tasks/{id}/handoffs/index.yaml` execution traces
- **Edit** -- modify `tasks/index.yaml` for status updates, new entries, and meta changes
- **Write** -- not used for task folder creation (that is `create-tasks`' responsibility)
