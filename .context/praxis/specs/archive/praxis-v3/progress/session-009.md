## Session 9 - 2026-04-02

### Task: pv3-4-1 - Build updated scripts
**Status**: passed
**Complexity**: 1hr

### What was done
- Copied and adapted 5 worktree provisioning scripts from `.claude/scripts/` to `.claude-v3/scripts/`, replacing the old sibling-directory path convention with parameter-based worktree paths compatible with Claude's built-in `isolation: "worktree"` mode.
- `.claude-v3/scripts/worktree-merge.sh` — now accepts `<worktree-path> <main-worktree-path>` instead of `<task-id> <main-worktree-path>`. Branch name detected from worktree HEAD rather than constructed from task ID.
- `.claude-v3/scripts/worktree-wp-setup.sh` — removed task-id parameter (was only used for path construction). Container paths now derived via `WORKTREE_REL` (worktree path relative to project root). Replaced `grep` with `rg`.
- `.claude-v3/scripts/worktree-nginx.sh` — `add` subcommand takes `<worktree-index> <worktree-path>` instead of `<worktree-index> <task-id>`. Nginx `root` uses container path from relative position. Replaced `grep` with `rg`.
- `.claude-v3/scripts/worktree-hosts.sh` — replaced `grep` with `rg`. Fixed `local tmpfile` bug in `remove-all` (was outside function context).
- `.claude-v3/scripts/worktree-db.sh` — exact copy, no changes needed (deals with MySQL, not filesystem paths).

### Decisions Made
- All scripts now accept the worktree path as a parameter rather than constructing it from a task ID and sibling directory convention. This decouples scripts from any specific worktree naming scheme, making them compatible with Claude's built-in worktree isolation.
- Container paths are derived by computing the worktree's path relative to the project root, since the project root maps to `/var/www/html` in Docker. This preserves the Docker mapping without hardcoding worktree directory structure.
- Branch detection in the merge script reads from worktree HEAD rather than constructing `praxis/task-${TASK_ID}`. This is more robust since Claude's worktree isolation may use different branch naming.

### Validations
- Type-check: PASS
- Lint: PASS (2 pre-existing warnings unrelated to this task)
- Tests: SKIP (lightweight task — shell scripts only)
- Build: SKIP (lightweight task — shell scripts only)

### Issues encountered and fixed
- `local tmpfile` in `worktree-hosts.sh` `remove-all` case was outside a function context in the original script. Fixed by removing `local` keyword — this would fail in bash strict mode.

### Learnings
- Pattern discovered: deriving container paths from `realpath --relative-to` is a clean way to bridge host and Docker filesystem layouts without hardcoding conventions.

### Lessons Applied
`refactors-replace` — The old `${MAIN_WORKTREE}-worktrees/wt-${TASK_ID}` path convention was completely removed from all scripts. No fallback logic, no dual-path support. All container path derivation uses the new `WORKTREE_REL` pattern exclusively. Verified with ripgrep that no old patterns remain in the v3 scripts.

### Next action
- Phase 4 review (pv3-4-review) to verify the scripts are correct and complete.

---
