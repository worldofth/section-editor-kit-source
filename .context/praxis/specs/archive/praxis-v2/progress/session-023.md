## Session 23 - 2026-03-19T00:00:00Z

### Task: pv2-4-1 - Update review skill for task-folder-based reviews
**Status**: passed
**Complexity**: 2hr

### What was done

Created the new review skill at `.claude/skills/review/SKILL.md` as a thin dispatcher that replaces the old review skill's monolithic approach. The old skill (~91 lines) contained review analysis logic inline; the new skill (~130 lines) delegates all analysis to review pipeline templates and focuses purely on dispatching.

The skill supports two modes. Phase review mode identifies pre-authored review tasks from `tasks/index.yaml` by scanning for tasks whose pipeline references review templates, then directs the user to run `work-next` for execution. Full-spec review mode creates an ad-hoc task folder on the fly, including the folder structure (`index.yaml`, `review/prompt.md`, handoffs directory), a pipeline YAML definition with `review`, `human-decision`, and `review-fix` steps, and registration of the new task in the spec's task index.

The skill uses the new system's frontmatter pattern (`name`, `description`, `argument-hint`) and deliberately excludes the old system's `context: fork` and `agent: review-agent` fields. All review analysis logic (severity categorization, finding generation, lesson alignment verification, validation command execution, report formatting) lives in the review pipeline templates (`phase-review.md`, `full-spec-review.md`, `review-fix.md`) and is not duplicated in the skill.

### Decisions Made

The skill is longer than the old one (130 vs 91 lines) because documenting the ad-hoc task folder creation for full-spec reviews requires specifying the exact folder structure, pipeline YAML schema, and task index registration steps. This is purely structural/procedural content, not review analysis logic, so it remains consistent with the "thin dispatcher" design intent.

The old file at `.claude/skills/review/SKILL.md` was left untouched. The existing system stays functional; cutover happens in Phase 8 (pv2-8-2).

### Validations

No validations defined for this task. This is a YAML/markdown structural task targeting the `.claude/` directory, not application source code.

### Lessons Applied

`refactors-replace` -- The new skill shares zero logic with the old skill. The old skill's review modes, scope detection, trigger conditions, report format specification, and output file path management are all absent from the new skill because they either moved to pipeline templates or became unnecessary since work-next handles pipeline execution. No backward-compatibility paths, fallback logic, or dual-mode support was added.

### Next action

Continue with Phase 4 tasks. pv2-4-2 (generative review-fix with task and sub-phase creation) and pv2-4-3 (frozen snapshot comparison for template evolution guidance) both depend on pv2-4-1 and are now unblocked.
