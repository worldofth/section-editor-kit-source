# Session 015: Review Fix — Phase 4 Findings

## Task

pv31-4-review review-fix step: Address findings M1, M2, M3, L1 from phase 4 review with human-approved direction.

## What Changed

### Fundamental: Folder ownership shift (M1 + human direction)

The human identified that the M1 finding (folder creation ambiguity) was a symptom of a deeper design issue. The approved direction redefines the split:

- `create-tasks` creates only `tasks/index.yaml` with empty `folder` fields
- `create-next-task` owns individual task folder creation and fills in `folder` after authoring
- Phase identification in `create-next-task` uses empty `folder` field (not execution status) to find next tasks to author

Updated `create-tasks` SKILL.md, `create-next-task` SKILL.md, and `tasks-index.yaml` template.

### M2: Lesson files in review subagent

Added `.claude/lessons/index.yaml` and prescribed lesson detail files to the review subagent's read list in Step R1. Added "Lesson alignment" as a review criterion.

### M3: Handoff schema step field

Updated `handoff-index-schema.md` to distinguish pipeline execution entries from task authoring entries (`task-creation-result`).

### L1: R3/R4 handoff sync

Added instructions to Steps R3 and R4 to update `task-creation-result.md` handoffs after prompt revisions.

### L2: Skipped

Communication style file exists; project-wide pattern per human direction.

## Files Modified

- `.claude/skills/create-next-task/SKILL.md`
- `.claude/skills/create-tasks/SKILL.md`
- `.claude/references/handoff-index-schema.md`
- `.claude/templates/tasks-index.yaml`

## Validation

No automated validation needed (markdown/YAML only).
