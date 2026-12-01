## Session 23 - 2026-03-07T19:30:00Z

### Task: pw-6-3 - Add site cleanup to worktree cleanup flow
**Status**: passed
**Complexity**: 30min

### What was done

The worktree cleanup scripts were extended to handle Docker site teardown, completing the lifecycle for browser-validated tasks. The per-task cleanup script `worktree-cleanup.sh` now reads the registry file before any git cleanup occurs, checking whether the task being cleaned up has `has_browser_validation: true`. If so, it extracts the `worktree_index` and calls three existing scripts to tear down the Docker resources: `worktree-nginx.sh remove` to delete the nginx config, `worktree-db.sh drop` to drop the worktree database, and `worktree-hosts.sh remove` to clean the `/etc/hosts` entry. The `SCRIPT_DIR` variable was hoisted to the top of the script (it was previously computed later for the registry deregister call) so it's available for both the Docker cleanup and the existing registry operations.

The bulk cleanup script `worktree-cleanup-all.sh` received a more comprehensive approach. Rather than iterating per-task to check the registry, it performs sweeping cleanup: glob-removing all `wt-*.conf` files from the nginx worktrees config directory, reloading nginx if the container is running, discovering and dropping all `wordpress_wt_%` databases via a `SHOW DATABASES LIKE` query, and calling `worktree-hosts.sh remove-all`. All Docker commands use `|| true` guards to ensure cleanup proceeds even if individual operations fail (e.g., container not running, database already dropped).

The SKILL.md Step 12 documentation was updated in two places: the cleanup description now explains that the script handles Docker site teardown automatically, and a new instruction was added to perform a single nginx reload after all per-task cleanups complete for batches containing browser-validated tasks. The narration template was also updated to include Docker teardown counts.

### Decisions Made

- The per-task script delegates to existing scripts (`worktree-nginx.sh`, `worktree-db.sh`, `worktree-hosts.sh`) rather than inlining Docker commands directly, maintaining the single-responsibility pattern established in Phase 4.
- The bulk cleanup script uses direct Docker commands and glob patterns instead of delegating per-task because it needs to clean everything regardless of registry state, which may be incomplete or corrupted when bulk cleanup is invoked.
- Docker cleanup runs before git cleanup in both scripts so that the registry is still available to read when determining which resources need teardown.

### Validations
- Type-check: PASS

### Learnings
- The ordering of cleanup phases matters: Docker resources must be torn down while the registry is still readable, since the registry contains the `worktree_index` needed to identify which database and nginx config belong to each task. Once git worktree removal and registry deregistration occur, that mapping is lost.

### Next action
- Task pw-6-2 (browser testing step in parallel flow) is the remaining Phase 6 task. Once both pw-6-2 and pw-6-3 are complete, Phase 7 integration testing can begin.
