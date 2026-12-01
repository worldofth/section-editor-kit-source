# Generator Result: pv31-2-3

## What Was Implemented

Five targeted edits to `/data/projects/wp-component-editor/.claude/skills/work-next/SKILL.md`:

### 1. Fast task lookup via `next_task` field
Added a `next_task` fast-path at the top of step 1 (Determine the next task). If the field is non-null, the orchestrator uses that task ID directly and skips the full priority parsing logic. If null, falls back to the existing retry/blocked/pending/complete/unmet priority logic unchanged.

### 2. Removed handoff folder initialization
Removed the former step 3 ("Initialize the handoff index") which created the `handoffs/` directory and wrote an empty `handoffs/index.yaml`. This is now solely the responsibility of `create-tasks`. Renumbered step 4 (Narrate) to step 3.

### 3. Step prompts passed to subagent (not read by orchestrator)
- Removed section A ("Read the step prompt") from Pipeline Execution step processing. The orchestrator no longer reads prompt file content into its own context.
- Updated section E (Launch the subagent) to instruct the subagent to read the prompt file itself via path.
- Updated the generator re-execute instructions to remove "Re-read the generator step's prompt file" — the subagent handles that.
- Re-lettered sections: former A→removed, former B→A (static context), former C→B (dynamic context). Updated cross-references accordingly.

### 4. Phase boundary logic fixed
Rule 4 of Continuation Logic rewritten: a phase boundary is only complete when ALL tasks in the phase — including the phase review task — have `status: passed` or `status: superseded`. The review task is part of the phase. The orchestrator does not stop at a phase boundary while the review task is still pending; it picks up the review task via standard priority logic and only advances to the next phase after the review task passes.

### 5. Parallel mode worktree instructions clarified
Updated the Parallel Dispatch section to:
- Explicitly state that worktrees are already created by the Worktree Lifecycle section before dispatch begins.
- Explicitly prohibit using `isolation: "worktree"` in Task tool calls (explains why: destroys worktrees between waves).
- Confirm script-managed worktrees at `.claude/parallel-worktrees/wt-<task-id>` are used instead.
- Updated subagent prompt item 1 from "step prompt content" to "instruction to read the prompt file path" (consistent with change 3).
- Removed stale reference to "steps 2 and 3 of Task Selection" for handoff init (those steps no longer exist).

## Files Changed

- `/data/projects/wp-component-editor/.claude/skills/work-next/SKILL.md`
- `/data/projects/wp-component-editor/.claude/diagrams/praxis/orchestrator-control-flow.md`

## Deviations

**Worktree clarification deviation**: The task spec said to add `isolation: "worktree"` instructions to parallel mode. Project memory explicitly prohibits this (`never use isolation: "worktree"`, use script-managed `.claude/parallel-worktrees/` instead). The implementation follows project convention: the parallel mode section now clarifies the script-managed approach and explicitly prohibits `isolation: "worktree"`, which directly contradicts the task spec's stated approach but correctly follows the project's established convention.

## Lessons Applied

- `conversational-vs-autonomous` (weight 4): Orchestrator passes paths to subagents, not content — consistent with autonomous workflow pattern where agents own their own context loading.
- `refactors-replace` (weight 3): Removed handoff init step cleanly rather than leaving dual paths.

## Context Window Statistics

- Files read: SKILL.md (559 lines), lessons/index.yaml (17 entries), progress/index.yaml (6 sessions)
- Edits made: 8 targeted Edit calls to SKILL.md
- Final SKILL.md: approximately 550 lines (9 lines net reduction from removals)
