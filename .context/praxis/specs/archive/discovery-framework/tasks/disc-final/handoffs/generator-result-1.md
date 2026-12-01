## What was implemented

Moved the `discovery-framework` spec registration from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. The entry's `status` field was updated from `draft` to `completed`, the `completed: 2026-04-27` date field was added, and the `name`, `path`, and `summary` fields were preserved verbatim. The active.yaml file now contains only the comment block header (no entries remain). Both files parse as valid YAML after the edit.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/active.yaml` — Removed the four-line discovery-framework entry (name, path, status, summary) and the blank separator line that followed it, leaving only the file-level comment block.
- `/data/projects/wp-component-editor/.context/praxis/specs/completed.yaml` — Appended the discovery-framework entry at the end of the file after a blank separator line, following the recent-entry shape (name, path, status, completed, summary).

## Deviations

None. The runtime shape of completed.yaml's recent entries matched the task-creation-time expectation exactly (name / path / status / completed / summary). The active.yaml entry was four lines as anticipated. No deviations from the described approach.

## Lessons applied

No lessons were prescribed for this task. The work was bounded mechanical YAML registry editing with no architectural or process decisions to apply lessons against.
