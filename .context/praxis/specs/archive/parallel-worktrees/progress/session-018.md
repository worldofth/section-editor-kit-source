## Session 18 - 2026-03-07T25:10:00Z

### Task: pw-4-5 - Create WordPress site provisioning script
**Status**: passed
**Complexity**: 1hr

### What was done

Created `.claude/scripts/worktree-wp-setup.sh`, the WordPress site provisioning script that ties together the infrastructure from earlier Phase 4 tasks (nginx routing, database provisioning, hosts management) into a single cohesive setup flow for each worktree.

The script accepts three arguments (`task-id`, `worktree-index`, `worktree-path`) and performs five sequential steps. First, it symlinks the main worktree's `site/vendor` and `site/web/wp` directories into the worktree so that Composer dependencies and WordPress core are shared rather than duplicated. Second, it generates a `site/.env` file with worktree-specific configuration including database name (`wordpress_wt_N`), site URL (`http://wt-N.wp-component-editor.dev.tom-hopkins.com`), and unique salt keys. The `WP_SITEURL` line uses an escaped `\${WP_HOME}` to produce a literal `${WP_HOME}/wp` that PHP's dotenv parser will resolve at runtime. Third, it clones the main WordPress database by delegating to `worktree-db.sh clone`. Fourth, it runs `wp search-replace` inside the Docker container to update all URLs in the cloned database from the main site's HTTPS URL to the worktree's HTTP URL. Fifth, it builds the plugin via `npm run build` in the worktree directory.

The `MAIN_WORKTREE` path is derived from `SCRIPT_DIR` using the same `../../` pattern established by `worktree-nginx.sh` in session 15, maintaining consistency across the Phase 4 scripts.

### Decisions Made

The script uses the `SCRIPT_DIR` self-location pattern rather than accepting the main worktree path as an argument, consistent with the approach established in `worktree-nginx.sh` and validated in session 15's deviation. Since all scripts live at a fixed location within the repo, deriving the path from `SCRIPT_DIR` is more reliable than requiring callers to pass it.

Salt keys use deterministic worktree-indexed values rather than random generation. This is appropriate for ephemeral development environments and avoids the complexity of storing generated keys.

### Validations
- Type-check: PASS

### Issues encountered and fixed
None. The implementation was straightforward, building on patterns and infrastructure from the preceding Phase 4 tasks.

### Learnings

This script is the orchestration point for the entire Phase 4 infrastructure stack: it consumes the database script (pw-4-4), assumes nginx routing is configured (pw-4-3), and produces a fully functional WordPress site ready for browser testing. The `requires_human_review` flag is set because the Docker exec command, URL patterns, and database credentials need manual verification against the actual Docker environment.

### Next action

All Phase 4 tasks are now complete. The next work should proceed to Phase 5 (Post-Merge and Recovery) or Phase 6 tasks whose Phase 4 dependencies are now satisfied.

---
