## Session 3 - 2026-03-07T16:30:00Z

### Task: pw-1-3 - Create worktree cleanup scripts (single + all)
**Status**: passed
**Complexity**: 30min

### What was done

Two cleanup scripts were created in `.claude/scripts/`, completing the worktree lifecycle teardown side. The single-worktree script `worktree-cleanup.sh` accepts a task ID and the main worktree path, then removes the corresponding worktree directory at `/data/projects/wp-component-editor-worktrees/wt-<task-id>` and deletes the `praxis/task-<id>` branch. Branch deletion tries `-d` first and falls back to `-D` if the branch is not fully merged, which is important because tasks that fail validation may never get merged. Both the worktree and branch removal steps are guarded with existence checks so the script is fully idempotent.

The bulk cleanup script `worktree-cleanup-all.sh` takes only the main worktree path and iterates over all worktrees registered under the worktrees parent directory, removing each one. It then deletes all `praxis/task-*` branches with `-D` (force, since these are batch-cleaned and merge status is irrelevant), removes the `.registry.yaml` file if present, and runs `git worktree prune` to clean up any stale metadata. The directory existence check on the worktrees parent directory prevents errors when no worktrees have ever been created.

Both scripts follow the conventions established by `worktree-setup.sh`: `#!/usr/bin/env bash`, `set -euo pipefail`, `[worktree-cleanup]`/`[worktree-cleanup-all]` log prefixes, and `|| true` guards where needed for pipefail compatibility.

Files created:
- `.claude/scripts/worktree-cleanup.sh` (35 lines, executable)
- `.claude/scripts/worktree-cleanup-all.sh` (51 lines, executable)

### Decisions Made
- The single cleanup script uses a try-soft-then-force pattern for branch deletion (`-d` then `-D`) rather than always force-deleting. This preserves the safety check for branches that have been properly merged while still handling the common case where a failed task's branch was never merged.
- The bulk cleanup script unconditionally uses `-D` for branch deletion since it is a "nuke everything" operation where merge status is irrelevant.
- Registry file removal is only in the bulk script, not the single script. A single worktree cleanup should leave the registry intact for other active worktrees to use.

### Validations
- Type-check: PASS

### Issues encountered and fixed
None. The implementation was straightforward and followed established patterns from the setup script.

### Learnings
- The `git worktree list --porcelain` output format uses `worktree <path>` lines that can be grep-filtered, which is more reliable than parsing the human-readable table format.
- The `|| true` guard on grep and branch listing commands is essential under `set -euo pipefail` since these commands return non-zero when no matches are found.

### Next action
- pw-1-4 (Create worktree registry management script) is the last task in Phase 1 and can proceed next.

---
