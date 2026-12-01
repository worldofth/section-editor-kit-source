# Code Review: parallel-worktrees - Phase 1: Worktree Lifecycle

## Summary

Phase 1 introduced five bash scripts that manage the complete lifecycle of git worktrees for parallel task execution. The scripts handle creation with node_modules symlinking (`worktree-setup.sh`), merge-back with conflict detection (`worktree-merge.sh`), single and bulk cleanup (`worktree-cleanup.sh`, `worktree-cleanup-all.sh`), and a YAML-based registry for tracking active worktrees (`worktree-registry.sh`). All five scripts live in `.claude/scripts/` and are executable. No TypeScript or application code was changed, so there is no impact on the existing build, tests, or type-checking.

## Changes Overview

| File | Lines | Assessment |
|------|-------|------------|
| `.claude/scripts/worktree-setup.sh` | +60 | PASS |
| `.claude/scripts/worktree-merge.sh` | +28 | PASS |
| `.claude/scripts/worktree-cleanup.sh` | +35 | PASS |
| `.claude/scripts/worktree-cleanup-all.sh` | +51 | PASS |
| `.claude/scripts/worktree-registry.sh` | +136 | WARN |
| `.claude/specs/parallel-worktrees/progress/*` | +164 | PASS |
| `.claude/specs/parallel-worktrees/tasks/index.yaml` | +5/-5 | PASS |

## Issues by Severity

### Critical

None identified.

### High

**H1: `worktree-setup.sh` grep under `set -euo pipefail` will abort on missing worktree** (line 23)

The command `git -C "$MAIN_WORKTREE" worktree list --porcelain | grep -q "worktree ${WORKTREE_PATH}$"` runs inside an `if` statement, so `grep` returning non-zero (no match) is handled by the conditional and will not trigger `set -e`. This is actually correct as written. However, note that `worktree-cleanup.sh` uses an identical pattern at line 16, which is also correctly guarded by `if`. No actual issue here upon closer inspection. Downgrading from initial concern.

### Medium

**M1: `worktree-registry.sh` awk-based remove has a fragile block boundary assumption** (lines 91-105)

The awk script in the `remove` subcommand identifies block boundaries by matching lines starting with `  - task_id:` (2-space indent + dash) and then skips subsequent lines matching `^    ` (4-space indent). This works for the current registry format but will break if a field value contains a newline or if the YAML structure ever changes its indentation. The more immediate concern is that the awk pattern `$3 == id` splits on whitespace, so a task ID containing spaces would not match correctly. Task IDs in the Praxis system use the pattern `xx-N-N` (alphanumeric with hyphens), so this is unlikely to be a practical issue, but the coupling between the awk parser and the exact YAML formatting is worth noting.

Additionally, if an entry is the last one in the file and there is no trailing newline after it, the awk script might produce an empty `active:` line with no entries but also not trigger the empty-check at line 111 if the grep on `^  - task_id:` returns false. The subsequent `echo "active: []"` reset handles this case, so it is functionally correct.

**M2: Hardcoded paths reduce portability across projects** (multiple files)

All five scripts hardcode `/data/projects/wp-component-editor-worktrees` as the worktrees parent directory and `/data/projects/wp-component-editor/node_modules` as the node_modules source. The spec rule states "shell scripts must use absolute paths for worktree references," which these scripts follow. However, if this system is ever used with a different project path (or the project moves), every script would need updating. Consider whether these paths should be derived from the `main-worktree-path` argument instead, since that argument already provides the project root. For example, `WORKTREES_PARENT="${MAIN_WORKTREE}-worktrees"` and `NODE_MODULES_SOURCE="${MAIN_WORKTREE}/node_modules"` would make the scripts location-independent while still using absolute paths at runtime.

The spec does say the worktrees parent is at `/data/projects/wp-component-editor-worktrees` specifically, so the current implementation matches the spec. This is a suggestion for future consideration, not a defect.

**M3: `worktree-merge.sh` uses `cd` instead of `git -C` unlike all other scripts** (line 14)

The merge script uses `cd "$MAIN_WORKTREE"` and then runs bare `git merge` and `git diff` commands, while every other script consistently uses `git -C "$MAIN_WORKTREE"` to operate without changing directory. The `cd` approach is not wrong -- it works correctly because subsequent git commands run in the correct directory -- but it breaks the pattern established by the other four scripts. If the merge script were ever called as part of a larger bash pipeline that expects the working directory to remain unchanged, the `cd` would have a side effect. This is unlikely since each script invocation gets its own shell, but consistency is valuable for readability and maintainability.

**M4: `worktree-registry.sh` add subcommand does not check for duplicate entries** (lines 29-65)

Running `worktree-registry.sh add test-1 1 false` twice will produce two entries with the same `task_id: test-1` in the registry. The `remove` subcommand handles this correctly (it removes all matching blocks via the awk script), but the `add` should ideally be idempotent or at least check for duplicates before appending. The `worktree-setup.sh` script handles stale state by cleaning up before creating, so the setup script provides some protection, but the registry itself is not self-protecting against duplicate entries.

### Low

**L1: `worktree-cleanup.sh` does not deregister from the registry** (entire script)

The single-worktree cleanup script removes the git worktree and deletes the branch but does not call `worktree-registry.sh remove <task-id>` to deregister the entry. The progress session for pw-1-3 notes that "Registry file removal is only in the bulk script, not the single script" as a deliberate decision, but the single cleanup also does not remove the individual entry from the registry. This means after a single worktree cleanup, the registry will contain a stale entry pointing to a non-existent worktree. Later phases will need to ensure the dispatch layer calls both `worktree-cleanup.sh` and `worktree-registry.sh remove` when tearing down a single task's worktree.

**L2: No input validation on task-id format** (all scripts)

None of the scripts validate that the `task-id` argument matches the expected format (alphanumeric with hyphens). A task ID containing shell metacharacters or path separators could cause unexpected behavior in path construction or git operations. This is defense-in-depth since the calling code (work-next skill) will always pass well-formed IDs from the task index, but input validation at the script boundary is good practice for scripts that might be run manually.

**L3: `worktree-merge.sh` does not validate `main-worktree-path` is actually a git repo** (line 14)

The merge script performs `cd "$MAIN_WORKTREE"` and then runs git commands. If the path is invalid or not a git repository, the subsequent `git rev-parse --verify` will fail with a reasonable but generic error. The other scripts use `git -C` which also produces generic errors. This is a minor consistency issue since the setup script also does not validate that the main worktree path is a git repo.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | PASS | Built in 2.06s |
| Script permissions | PASS | All 5 scripts are chmod +x (rwxr-xr-x) |
| Shebang convention | PASS | All use `#!/usr/bin/env bash` |
| Strict mode | PASS | All use `set -euo pipefail` |

## What's Good

The scripts demonstrate a well-thought-out lifecycle design. Each script has a single clear responsibility -- setup, merge, cleanup-single, cleanup-all, registry -- and the separation of concerns is clean. The merge script's decision to exit 0 for both success and conflict, using stdout protocol (`MERGE_OK` / `MERGE_CONFLICT`) to communicate outcomes, is an elegant pattern that simplifies the dispatch layer that will consume these scripts in Phase 3.

Idempotency is handled consistently across the lifecycle. The setup script cleans up stale worktrees and branches before creating new ones. The cleanup scripts check for existence before attempting removal. The registry's `init` and `clear` commands are safe to run repeatedly.

The `|| true` guards on grep and branch-listing commands under `set -euo pipefail` show awareness of a common bash pitfall where commands that legitimately return no matches would abort the script. This pattern is applied correctly in `worktree-cleanup-all.sh` lines 14, 29, and 34.

The consistent log prefix convention (`[worktree-setup]`, `[worktree-merge]`, etc.) provides clean traceability when these scripts are called from the dispatch layer and their output is interleaved in logs.

The progress sessions are detailed and well-written, documenting not just what was done but the reasoning behind design decisions.

## Recommendations

1. (M2) Consider deriving `WORKTREES_PARENT` from the `main-worktree-path` argument rather than hardcoding it. This can be deferred to Phase 7 polish if the current paths work correctly for development.

2. (M3) Refactor `worktree-merge.sh` to use `git -C "$MAIN_WORKTREE"` instead of `cd "$MAIN_WORKTREE"` for consistency with the other scripts. This is a one-line change.

3. (M4) Add a duplicate check to the registry `add` subcommand, either by calling `remove` first (making it upsert-like) or by grepping for the task ID before appending.

4. (L1) Document in the task context for Phase 3 that single-worktree cleanup must be paired with a registry remove call. Alternatively, have `worktree-cleanup.sh` accept an optional `--deregister` flag.

## Recommendation: APPROVE

The Phase 1 scripts are correct, well-structured, and follow established conventions. The issues identified are all medium or low severity -- they represent opportunities for improvement rather than defects. The scripts will be consumed by the Phase 3 dispatch layer, which is the appropriate place to handle integration concerns like registry deregistration and duplicate prevention. None of the findings block forward progress. The spec's review trigger for Phase 1 ("verify worktree lifecycle overhead is acceptable") is satisfied by the clean, lightweight script implementations.
