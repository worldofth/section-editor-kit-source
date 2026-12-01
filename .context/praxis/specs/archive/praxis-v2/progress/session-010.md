## Session 10 - 2026-03-18T00:00:00Z

### Task: pv2-2-1 - Write thin work-next SKILL.md — sequential execution path
**Status**: passed
**Complexity**: 4hr

### What was done

Created `.claude/skills/work-next/SKILL.md` (206 lines), the core orchestrator skill for the praxis-v2 pipeline system. This is the single most important skill in the new framework -- it is the entry point that reads a task's pipeline definition and executes each step sequentially by spawning generic subagents via the Task tool.

The SKILL.md covers six major sections: task selection with priority logic (retry candidates first, then blocked check, then next pending, then all-complete detection), pipeline execution with static and dynamic context resolution, the scout step exception for context filtering, control flow including out-of-order signals for retry loops, task completion with commit handling, and continuation logic for deciding whether to proceed to the next task or pause at phase boundaries.

Key design decisions embedded in the skill: the orchestrator passes file paths to subagents rather than file content (subagents read their own context), handoff artifacts are opaque to the orchestrator except for the scout step, and the three-failures guardrail tracks failures per task rather than per step. The documentation step is responsible for updating task metadata, keeping the orchestrator itself thin.

### Decisions Made

The orchestrator was designed to be genuinely thin -- it does not write code, run tests, write progress entries, or modify source files. All of those responsibilities belong to the subagents it spawns. This keeps the orchestrator's cognitive surface small and predictable, which is critical given it runs in the main conversation context where context window pressure is highest.

The failure count tracks at the task level rather than the step level because a single task might fail at different steps across retries (validation fails once, then browser testing fails after the coding fix). A per-step counter would mask the fact that the task itself is proving problematic.

The scout step exception was documented as an explicit carve-out rather than a general pattern. Only the scout handoff content is read by the orchestrator; all other handoffs are opaque. This prevents scope creep where the orchestrator gradually starts interpreting more and more handoff content.

### Validations

No validations defined for this task. This is structural/documentation work targeting `.claude/` rather than the React application codebase.

### Lessons Applied

`conversational-vs-autonomous` -- The orchestration logic is embedded directly in the SKILL.md rather than delegated to a script or secondary agent. Subagents are spawned as first-level Task tool calls from the main conversation context, keeping the orchestrator conversational and visible to the user rather than running autonomously behind the scenes.

`out-of-scope-validation` -- The failure handling uses a strict three-failures guardrail with no "pass with caveat" escape hatch. When a task exhausts its retries, it is marked failed and presented to the human. There is no path where the orchestrator decides a partial success is good enough.

`yaml-frontmatter` -- The SKILL.md includes proper YAML frontmatter with `name`, `description`, `user-invocable: true`, and `argument-hint` fields, following the established skill file format.

### Next action

Proceed to pv2-2-2 (parallel execution path with worktree integration) and pv2-2-4 (adapt manage-tasks for folder-based tasks), both of which depend on this task or pv2-1-8 and can now be unblocked.

---
