## Session 20 - 2026-03-07T25:35:00Z

### Task: pw-5-2 - Implement full cleanup-on-error recovery procedures
**Status**: passed
**Complexity**: 1hr

### What was done

Added a comprehensive "Error Recovery -- Parallel Mode" section to `.claude/skills/work-next/SKILL.md`, positioned between the existing "Parallel Execution Mode" and "Continuation Logic" sections. The new section documents recovery procedures for five distinct failure scenarios that can occur during parallel worktree-based task execution:

1. Worktree creation failure mid-batch -- detects non-zero exits from `worktree-setup.sh`, cleans up any partial worktrees via `worktree-cleanup-all.sh`, and falls back to sequential mode for the entire batch.
2. Coding-agent crash -- marks the failed task, continues with remaining independent worktrees, skips the failed worktree at merge time, and cleans it up normally afterward.
3. Post-merge validation failure -- stops immediately when `npm run type-check` fails after a rebase, leaves all remaining worktrees intact for human inspection, and relies on Step 0 stale detection for eventual cleanup.
4. Session interruption -- handles the case where the orchestrator session ends unexpectedly (Ctrl+C, context exhaustion). Worktrees and registry persist on disk and are cleaned up automatically by Step 0 on the next invocation. Tasks that were committed but not rebased lose their branch work, which is acceptable since their status was never updated to `passed`.
5. Merge conflict -- detects `REBASE_CONFLICT` output from `worktree-merge.sh`, stops all further rebases, preserves worktrees for human inspection, and defers cleanup to the next session's Step 0.

Each scenario includes a detection mechanism, specific recovery actions, and a narration template. The guiding principle throughout is conservative recovery: preserving state for human inspection rather than aggressively cleaning up.

### Decisions Made

The coding agent placed all five scenarios in a single `## Error Recovery -- Parallel Mode` section rather than scattering recovery instructions throughout the parallel execution flow. This keeps the recovery logic easy to reference as a cohesive unit while the main parallel flow stays focused on the happy path. The narration templates follow the same style established in earlier sections of SKILL.md.

### Validations
- Type-check: PASS

### Issues encountered and fixed
None. The implementation was straightforward documentation work with no code changes required.

### Learnings
- The recovery procedures lean heavily on existing infrastructure: `worktree-cleanup-all.sh` handles batch cleanup, Step 0 stale detection provides automatic recovery on next invocation, and the registry file serves as the durable record of in-flight worktrees.
- Scenarios 3, 4, and 5 all converge on the same eventual recovery path (Step 0 cleanup on next invocation), which validates the design of the stale worktree detection added in pw-3-4.

### Next action
- Phase 5 will be complete once pw-5-1 (post-merge validation flow) is also finished. Both pw-5-1 and pw-5-2 are running in parallel in separate worktrees.

---
