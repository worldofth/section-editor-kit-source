# Documentation: sse-1-2

## Task Metadata

- `spec_path`: `.claude/specs/section-selector-enhancement`
- `task_id`: sse-1-2
- `task_title`: Add image URLs and descriptions to dev YAML configs
- `task_complexity`: 30min
- `diagrams`: []

Note: The orchestrator provides runtime values for `coding_summary`, `validation_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, and `prescribed_lessons`. The orchestrator should switch to `documentation/deviation.md` template if the coding handoff reports a deviation.

---

# Standard Documentation Step Template

Use this template for documentation steps where no deviation occurred.

## Your Task

You are the documentation step in a task pipeline. The coding step has completed and validation results are available. Your job is to write a progress session, update the task status, evaluate diagrams, craft a commit message, and report your results.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## How to Work

### Step 1: Write the Progress Session File

Write the session `.md` file to `{spec_path}/progress/session-{NNN}.md`. Ground your progress entry in reality by running `git status` and `git diff --stat`.

### Step 2: Update the Progress Index

Read and Edit `{spec_path}/progress/index.yaml` to increment sessions and append entry.

### Step 3: Update Task Status

Read and Edit `{spec_path}/tasks/index.yaml` to update the task's status.

### Step 4: Evaluate Diagrams (Conditional)

Skip — no associated diagrams.

### Step 5: Craft the Commit Message

`[sse-1-2] Title` format with Co-Authored-By line.

### Step 6: Report Context Window Statistics

## Output Format

Return your results using the documentation result handoff format.
