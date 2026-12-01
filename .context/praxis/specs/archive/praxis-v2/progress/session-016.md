## Session 16 - 2026-03-18T00:00:00Z

### Task: pv2-3-1 - Update create-tasks for folder-based task output with template composition
**Status**: passed
**Complexity**: 4hr

### What was done

Created the new `create-tasks` skill at `.claude/skills/create-tasks/SKILL.md` (251 lines) that replaces the previous flat-file task creation approach with a folder-based pipeline system using template composition. The skill defines a seven-phase process that takes a project plan and produces structured task folders ready for work-next execution.

The seven phases are: plan analysis (extracting tasks, dependencies, complexity, diagram paths, and lesson IDs), template selection (applying the composition diagram's decision criteria to select coding, validation, and documentation templates per task), composition dialogue (presenting auto-selected templates to the human for confirmation or adjustment), task folder creation (writing `index.yaml` pipeline definitions, `manifest.yaml` provenance records, step-specific `prompt.md` files in subfolders, and `handoffs/index.yaml` for runtime state), review task auto-creation at phase boundaries (using `base/review-pipeline.yaml`), global index creation (with the new `folder` field pointing to each task's folder), and progress tracking initialization.

The skill also documents fractional phase number support (e.g., 5.5, 5.7) for sub-phases created by review-fix, includes guidance on when to include or skip the optional scout step, and explicitly prohibits standalone test tasks since the work-next cycle already handles test creation within implementation tasks.

Additionally updated `.claude/templates/tasks-index.yaml` to include the `folder` field in the example task entry, ensuring the template matches the schema that `create-tasks` produces.

Actual filesystem changes confirmed by git:
- `.claude/skills/create-tasks/SKILL.md` (new file, 251 lines)
- `.claude/templates/tasks-index.yaml` (1 line added -- `folder` field in example entry)

### Decisions Made

The skill was structured as a conversational seven-phase process rather than a fully autonomous generation pipeline. Phase 3 (composition dialogue) is the critical human interaction point where template selections are presented for confirmation, ensuring assumption A2 (composition manageability) is tested at authoring time rather than discovered at execution time.

Template selection criteria were documented inline with a note that the composition diagram at `.claude/templates/composition-diagram.md` is the authoritative reference. This avoids divergence while providing a quick-reference summary within the skill itself.

The review task auto-creation was designed to produce review pipeline task folders with a different step structure (review, human-decision, review-fix) rather than following the standard pipeline, reflecting that reviews have a fundamentally different control flow involving human gating.

### Validations

No validations defined for this task (praxis infrastructure, markdown/YAML only). Skipped.

### Lessons Applied

`acceptance-criteria` -- The coding agent ensured the skill genuinely implements end-to-end folder-based task creation with template composition rather than wrapping the old flat-file approach in a new interface. The output produces real task folders with `index.yaml` pipeline definitions, `manifest.yaml` provenance tracking, step-specific prompt files in subfolders, and handoff indexes. The old flat-file approach is entirely replaced by this folder-based structure.

### Next action

Task pv2-3-2 (update create-plan for richer task structure with template suggestions) can now proceed, as can any other Phase 3 tasks whose dependencies are met. The create-tasks skill will be exercised end-to-end in pv2-3-5 when the test feature is run through the full task authoring pipeline.

---
