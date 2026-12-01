## Session 4 - 2026-03-16T11:15:00Z

### Task: rfl-2-1 - Update create-plan to suggest lessons per phase
**Status**: passed
**Complexity**: 30min

### What was done

Added a new step 5 ("Suggest lessons per phase") to the create-plan skill at `.claude/skills/create-plan/SKILL.md`. This step instructs the planner to review loaded lessons from `.claude/lessons/index.yaml` and their detail files, then identify which lessons would genuinely help the coding agent avoid known mistakes during each phase. The guidance emphasizes selectivity: not every phase needs lessons, and prescription should only happen where a specific risk pattern matches a lesson's "when it applies" section. The plan output gains a "Lesson Suggestions" section mapping lesson IDs to phases with brief rationale.

The new step was inserted between step 4 (discover existing diagrams) and the former step 5 (collaborative planning), mirroring the structural pattern of step 4 where the planner reads existing project assets and incorporates them into planning output. All subsequent steps were renumbered from 5-10 to 6-11.

A corresponding `NO_PRIOR_KNOWLEDGE_TEST` checkbox was added to the verification checklist, with a concrete bad/good example contrasting blanket suggestion ("all lessons for all phases") against targeted prescription ("refactors-replace suggested for Phase 2 because of migration from old config to new").

### Decisions Made

Placing the lessons review step immediately after diagram discovery was a natural fit since both steps involve reading existing project metadata and feeding it into the planning process. The step deliberately avoids being prescriptive about how many lessons to suggest, instead relying on the planner's judgment about risk pattern matching. This prevents the "suggest everything everywhere" failure mode that would dilute the signal value of lesson prescriptions.

### Validations

No validations defined for this task. This is a praxis framework update affecting only markdown skill documentation, so type-check, lint, test, and build are not applicable.

### Issues encountered and fixed

None. The change was straightforward, involving insertion of a new process step and renumbering of subsequent steps.

### Lessons Applied

No lessons were prescribed for this task.

### Next action

Continue with the remaining Phase 2 tasks: rfl-2-2 (update create-tasks to assign lesson IDs from plan) and rfl-2-3 (update work-next to include full lesson detail for prescribed lessons).

---
