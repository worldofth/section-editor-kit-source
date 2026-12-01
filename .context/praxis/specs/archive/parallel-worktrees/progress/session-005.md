## Session 5 - 2026-03-07T18:30:00Z

### Phase 1 Review Fixes
**Status**: completed
**Review**: `.claude/specs/parallel-worktrees/reviews/phase-1-review.md`

### What was done

Applied five fixes across all Phase 1 worktree lifecycle scripts based on the Phase 1 code review findings (M1-M4, L1) plus a user-requested grep-to-rg migration.

The most substantial change was rewriting `worktree-registry.sh` from YAML with awk-based parsing to JSON with `jq`. The old YAML approach used fragile awk scripts for entry removal and sed for listing, which was error-prone and hard to maintain. The new JSON approach uses `jq` for all operations: `init` writes a well-formed `{"active":[]}` object, `add` performs upsert semantics by filtering out any existing entry with the same `task_id` before appending (preventing the duplicate-entry bug identified as M4), `remove` filters with `map(select(.task_id != $id))`, and `clear` simply reinitializes the empty structure. The registry filename changed from `.registry.yaml` to `.registry.json` accordingly.

All scripts previously hardcoded `WORKTREES_PARENT="/data/projects/wp-component-editor-worktrees"` and `NODE_MODULES_SOURCE` paths. These are now derived from the `main-worktree-path` argument as `WORKTREES_PARENT="${MAIN_WORKTREE}-worktrees"` and `NODE_MODULES_SOURCE="${MAIN_WORKTREE}/node_modules"`, making the scripts portable across different project locations.

In `worktree-merge.sh`, the `cd "$MAIN_WORKTREE" && git merge ...` pattern was replaced with `git -C "$MAIN_WORKTREE" merge ...`, matching the `git -C` convention used in all other scripts and avoiding working directory side effects.

The `worktree-cleanup.sh` script now calls `worktree-registry.sh remove` when a `.registry.json` file exists in the worktrees parent directory, so that cleaning up a worktree also deregisters it from the registry.

All `grep` calls across the five scripts were replaced with `rg` (ripgrep), aligning with the project's preference for ripgrep.

### Files changed

- `.claude/scripts/worktree-registry.sh` (94 lines changed): YAML+awk to JSON+jq rewrite, upsert semantics, derived paths
- `.claude/scripts/worktree-setup.sh` (6 lines changed): derived paths, grep to rg
- `.claude/scripts/worktree-merge.sh` (9 lines changed): derived paths, `git -C` consistency, grep to rg
- `.claude/scripts/worktree-cleanup.sh` (12 lines changed): derived paths, registry deregistration on cleanup, grep to rg
- `.claude/scripts/worktree-cleanup-all.sh` (6 lines changed): derived paths, grep to rg

### Validations
- Type-check: PASS

### Learnings
- `jq` upsert pattern using `map(select(.field != $val)) + [new_entry]` is clean and atomic for registry-style data, avoiding the fragile awk multi-line record parsing that YAML required.
- Deriving all paths from a single `main-worktree-path` argument is simpler and more robust than accepting multiple path arguments or hardcoding values.

### Next action
- Proceed to Phase 2 tasks or continue with any remaining review items.

---
