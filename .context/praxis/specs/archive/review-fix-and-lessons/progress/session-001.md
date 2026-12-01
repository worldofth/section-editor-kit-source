## Session 1 - 2026-03-16T10:30:00Z

### Task: rfl-1-1 - Add lessons field to task templates and create-tasks skill
**Status**: passed
**Complexity**: 30min

### What was done

Added the `lessons` field to the task data model in the two files that define the canonical task structure. In `.claude/templates/tasks-index.yaml`, a `lessons: []` entry was added to the task template between `diagrams` and `deviations`, ensuring every new task index generated from the template includes the field. In `.claude/skills/create-tasks/SKILL.md`, the field was added in three places: the Task Structure definition section (describing it as an array of lesson IDs from `lessons/index.yaml`), and both example task entries in the YAML example block (one with an empty array, one populated with `[barrel-files, mock-referential-stability]` to demonstrate the populated variant). A new process step 6 was inserted describing how to cross-reference the plan's lesson suggestions against `lessons/index.yaml` and assign relevant IDs to individual tasks, with the existing steps 6 through 9 renumbered to 7 through 10.

### Decisions Made

The populated example uses real lesson IDs (`barrel-files`, `mock-referential-stability`) rather than placeholder names, which grounds the example in the actual lessons system and makes the format immediately clear to agents reading the skill. Placing the new process step before the human review step (rather than after) reflects the natural workflow: lesson assignment happens during task decomposition alongside dependency and diagram assignment, before final review flagging.

### Validations

No validations defined for this task. This is a praxis framework update affecting only markdown and YAML template files, with no application code or build artifacts to check.

### Issues encountered and fixed

None. The changes were straightforward additions to existing structures.

### Learnings

The task data model is defined in two places that must stay in sync: the template file (which drives generation) and the skill file (which drives agent understanding). The skill file carries the heavier burden since it contains both the field definition prose and the YAML examples that agents pattern-match against.

### Lessons Applied

Not applicable. This is an early foundational task in the review-fix-and-lessons spec; no lessons were prescribed.

### Next action

Proceed with rfl-1-2 to add the `lessons_applied` field to the progress session template, completing Phase 1's data model updates.

---
