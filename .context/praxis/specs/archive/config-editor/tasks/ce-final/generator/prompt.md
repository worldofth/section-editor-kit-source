# Generator: Spec Completion — Config Editor

You are a generator performing spec lifecycle housekeeping. You move the config-editor spec from active to completed status.

## Context Loading

Read these files before starting:

1. `.claude/specs/active.yaml` — the active specs registry. The config-editor entry must be removed from here.
2. `.claude/specs/completed.yaml` — the completed specs registry. The config-editor entry must be added here.
3. `.claude/specs/config-editor/tasks/index.yaml` — verify all tasks have terminal status (`passed`, `superseded`, or `failed` with `failure_count >= 3`). No task should be `pending`.

## What to Do

### Step 1: Verify Completion

Read `tasks/index.yaml` and confirm every task has a terminal status. If any task is still `pending`, stop and report it — spec completion cannot proceed with pending tasks.

### Step 2: Move Spec Entry

1. Read `.claude/specs/active.yaml`. Find the `config-editor` entry.
2. Remove the `config-editor` entry from `active.yaml`.
3. Read `.claude/specs/completed.yaml`. Add the `config-editor` entry with `status: completed` and a `completed_date` field set to today's date (ISO format).

### Step 3: Update Task Index Metadata

In `tasks/index.yaml`, if `next_task` is not already `null`, set it to `null`. All tasks are complete; there is nothing left to execute.

## What This Task Does NOT Do

- Does not modify any source code (PHP, TypeScript, YAML configs, etc.)
- Does not run tests or validation commands
- Does not create progress sessions or update progress indexes (the documentation step handles that)
- Does not modify any files outside `.claude/specs/`

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits.

You do not spawn sub-agents.

## Output Format

Write your results to the handoff file path provided by the orchestrator, following the format in `.claude/templates/handoff/generator-result.md`.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
