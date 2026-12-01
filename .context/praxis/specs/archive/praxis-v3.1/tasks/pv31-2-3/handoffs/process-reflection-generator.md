# Process Reflection: Generator for pv31-2-3

## Task Summary

Five edits to `work-next/SKILL.md`: phase boundary fix, handoff init removal, step prompt delegation, next_task fast lookup, parallel mode worktree clarification.

## What Went Well

- The SKILL.md was readable enough to identify all five change sites precisely without needing a search pass.
- The worktree deviation was caught immediately from project memory before making any edits — no rollback needed.
- Section re-lettering (A/B/C → A/B after removing step A) was caught and fixed in the same pass.

## What Was Tricky

- After removing section A (Read the step prompt) and renaming C→B, the "step B" reference in the subagent launch prompt list needed updating. This required a second edit that wasn't anticipated upfront.
- The "Re-read the generator step's prompt file" instruction in the Control Flow section also needed updating to align with the orchestrator-no-longer-reads-prompts change — this secondary reference was easy to miss.

## Process Observations

- Reading the full SKILL.md in one pass before editing was essential: it revealed the secondary reference in Control Flow that needed updating alongside the primary change in Pipeline Execution.
- The task spec's contradiction with project memory (isolation: "worktree" vs script-managed) was clear-cut: project memory wins, and the deviation is noted in the handoff.

## Retry Note

**This generator was retried.** The initial attempt omitted the diagram update entirely. The evaluator correctly flagged that `.claude/diagrams/praxis/orchestrator-control-flow.md` was not updated to reflect the SKILL.md changes. The retry addressed four stale nodes:

1. `INIT_HANDOFFS` — removed (handoff directory initialization is now solely `create-tasks`'s responsibility)
2. `READ_PROMPT` — removed (orchestrator no longer reads step prompt content; subagent reads its own prompt file)
3. `MARK_FAILED` — updated label to reflect intent-passing pattern (`task_status_intent` passed to doc step; doc step writes the failure status — orchestrator does not write directly)
4. `CHECK_PHASE_DONE` — updated label to make explicit that the review task is included in the phase boundary condition

Additionally added:
- `CHECK_NEXT_TASK` and `USE_NEXT_TASK` nodes to represent the `next_task` fast-path in task selection
- Updated `JUMP_BACK` target from `READ_PROMPT` to `COLLECT_STATIC` (since `READ_PROMPT` was removed)
- Updated `classDef` assignments to remove stale nodes and add new ones
- Updated changelog in frontmatter to record the pv31-2-3 changes

**Lesson**: Diagram updates must be part of the same mental checklist as SKILL.md edits whenever control flow changes. Diagrams are prescriptive, not illustrative — a stale diagram directly contradicts the spec.
