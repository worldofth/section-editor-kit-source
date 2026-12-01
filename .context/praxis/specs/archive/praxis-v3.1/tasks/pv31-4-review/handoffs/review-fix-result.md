# Review Fix Result: Phase 4

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: Step 1 folder creation ambiguity | Medium | Fixed | Rewritten as fundamental ownership change: create-next-task owns folder creation, create-tasks leaves `folder` empty, phase identification uses empty `folder` field |
| M2: Review subagent missing lesson files | Medium | Fixed | Added `.claude/lessons/index.yaml` and prescribed lesson detail files to review subagent read list (Step R1 item 5), added "Lesson alignment" review criterion |
| M3: task-creation-result step field description | Medium | Fixed | Updated handoff-index-schema.md to distinguish pipeline execution entries from task authoring entries |
| L1: R3/R4 missing task-creation-result update | Low | Fixed | Added explicit instructions to update task-creation-result.md after prompt revisions in both R3 and R4 |
| L2: Communication style reference | Low | Skipped | File exists; this is a project-wide pattern (human direction) |

## Deferred Findings

None.

## Changes Made

### Fundamental: Folder ownership shift (M1 + new direction)

The human identified that M1 was a symptom of a deeper issue: the division of responsibility between `create-tasks` and `create-next-task` for folder creation was unclear. The approved fix:

1. **`create-tasks` SKILL.md** (`.claude/skills/create-tasks/SKILL.md`): The Phase 5 field list now includes `folder` as explicitly empty/null, with a note that `create-next-task` fills it in. The prior note saying "The index does not include a folder field" was replaced with a field list entry showing it starts empty.

2. **`create-next-task` SKILL.md** (`.claude/skills/create-next-task/SKILL.md`):
   - **Phase identification** rewritten: instead of checking task execution status (`passed`, `superseded`, `failed`), it finds the first task with an empty/null `folder` field. This is correct because at task-creation time, no tasks have been executed.
   - **Step 1** now explicitly states ownership of folder creation and instructs updating the `folder` field in the index after creating each folder.

3. **`tasks-index.yaml` template** (`.claude/templates/tasks-index.yaml`): Example entry's `folder` field changed from `tasks/feature-1-1/` to empty, matching the new convention.

### M2: Lesson files in review subagent

Added item 5 to the review subagent's read list in Step R1, instructing it to read `.claude/lessons/index.yaml` and detail files for prescribed lessons. Added a "Lesson alignment" review criterion between "Validations correctness" and "Context sufficiency".

### M3: Handoff schema step field

Updated the `step` field description in `.claude/references/handoff-index-schema.md` to distinguish between pipeline execution entries (where `step` matches the task folder's `pipeline` array) and task authoring entries (where `step` is `task-creation-result`, produced by `create-next-task` before pipeline execution).

### L1: R3/R4 handoff sync

Added explicit instructions to both Step R3 (fix loop) and Step R4 (redo) to update `handoffs/task-creation-result.md` files after prompt revisions, keeping the handoffs in sync with actual authored content.

## Lesson Changes Applied

None requested by the review.

## Process Improvements Applied

None applied inline. Recommendation 1 (output-vs-flow cross-check in skill-implementation.md template) was not in the human-approved scope.

## Validation

No automated validation needed -- all changes are markdown/YAML files under `.claude/`.

## Files Modified

- `.claude/skills/create-next-task/SKILL.md` — phase identification rewrite, Step 1 ownership, R1 lesson files, R3/R4 handoff sync
- `.claude/skills/create-tasks/SKILL.md` — folder field in Phase 5 field list
- `.claude/references/handoff-index-schema.md` — step field description
- `.claude/templates/tasks-index.yaml` — empty folder field in example
