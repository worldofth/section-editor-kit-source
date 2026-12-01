# Documentation: sse-1-1

## Task Metadata

- `spec_path`: `.claude/specs/section-selector-enhancement`
- `task_id`: sse-1-1
- `task_title`: Add image and description to SectionConfig, regenerate schema
- `task_complexity`: 30min
- `diagrams`: []

Note: The orchestrator provides runtime values for `coding_summary`, `validation_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, and `prescribed_lessons`. The orchestrator should switch to `documentation/deviation.md` template if the coding handoff reports a deviation.

---

# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred. For tasks where the coding agent reported a deviation from the planned approach, use `deviation.md` instead.

## Your Task

You are the documentation step in a task pipeline. The coding step has completed and validation results are available. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate and update any diagrams associated with the task
4. Craft a commit message
5. Report your results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## Context

You receive the following from the orchestrator:

- `spec_path`: Absolute path to the spec directory
- `task_id`: The task identifier
- `task_title`: Human-readable task title
- `task_complexity`: The complexity estimate
- `coding_summary`: What the coding agent reported
- `validation_results`: Pass/fail per check type, error output if any
- `overall_status`: `passed` or `failed`
- `last_session`: The current last session number from the progress index
- `is_retry`: Whether this is a retry attempt, and the attempt count
- `lessons_applied`: Which prescribed lessons the coding agent reported applying
- `prescribed_lessons`: The task's prescribed lessons list
- `diagrams`: Array of diagram paths associated with this task

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to the spec's progress directory:

```
{spec_path}/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Ground your progress entry in reality by running `git status` and `git diff --stat` to see the actual file changes.

Write progress entries as clear flowing prose with complete sentences.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit it to increment `total_sessions`, update `last_session`, and append a new session entry.

### Step 3: Update Task Status

Read `{spec_path}/tasks/index.yaml`. Find the task entry matching `task_id`. Update the status based on the validation outcome.

### Step 4: Evaluate Diagrams (Conditional)

Skip this step — this task has no associated diagrams.

### Step 5: Craft the Commit Message

Create a commit message following the `[task-id] Title` format with Co-Authored-By line.

### Step 6: Report Context Window Statistics

Report your context window usage at the end of your work.

## Output Format

Return your results using the documentation result handoff format.
