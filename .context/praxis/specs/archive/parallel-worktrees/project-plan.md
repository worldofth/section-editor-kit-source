# Implementation Plan: Parallel Task Execution via Git Worktrees

**Spec**: `.claude/specs/parallel-worktrees/spec.md`
**Created**: 2026-03-07T14:00:00Z
**Complexity**: 16hr (across 7 phases)

## Approach

We're modifying the Praxis orchestration layer (work-next skill) to support parallel task execution using git worktrees as the isolation primitive. Each independent task gets its own worktree, coding-agents and validation-agents dispatch in parallel across worktrees, then results merge back to main sequentially.

We're using git worktrees (not branches-only or separate clones) because:
- Worktrees share the `.git` directory, making them lightweight (~seconds to create vs minutes to clone)
- Each worktree is a full working directory — agents can build, test, and modify files independently
- Standard git merge handles integration after parallel work completes
- Well-established pattern for parallel AI agent workflows (Cursor, Claude Code community)

We're keeping existing agent types (not creating a combined agent) because:
- Each agent maintains a lean, focused context window — preserving the 86% success rate
- The sub-agent depth constraint (first-level Task calls only) is already validated
- Retry logic stays in work-next where it's been reliable across 388+ tasks

### Alternatives Considered

- **Combined worktree-task-agent** (coding + validation + retries in one agent): Rejected — bloats context window with validation output + retry context. Each retry adds ~4KB of error traces. By attempt 3 the agent would have the original brief + 3 rounds of code changes + 3 rounds of error output. Current architecture keeps each agent lean.
- **Git branches without worktrees** (single working directory, stash/switch): Rejected — agents would need to serialize, defeating the purpose. Can't have two agents editing files in the same directory.
- **Separate full clones per task**: Rejected — each clone copies the full `.git` history (21MB) plus `node_modules` (378MB). Worktrees share `.git` and symlink `node_modules`.

## Implementation Phases

### Phase 1: Worktree Lifecycle

**Goal**: Implement the shell-level utilities for creating, configuring, and cleaning up worktrees. These run as direct Bash commands from work-next (not a separate agent).

**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **pw-1-1**: Create worktree setup script
   - Create a shell script at `.claude/scripts/worktree-setup.sh` that:
     - Takes arguments: `task-id`, `main-worktree-path`
     - Creates parent dir `/data/projects/wp-component-editor-worktrees/` if not exists
     - Runs `git worktree add /data/projects/wp-component-editor-worktrees/wt-{task-id} -b praxis/task-{task-id}` from main worktree
     - Symlinks `node_modules`: `ln -s /data/projects/wp-component-editor/node_modules /data/projects/wp-component-editor-worktrees/wt-{task-id}/node_modules`
     - Verifies the worktree is functional: `cd` into it, confirm `git status` works, confirm `node_modules` symlink resolves
     - Returns the worktree path on success, exits non-zero on failure
   - Pattern: Follow existing shell scripts in `site/web/app/plugins/wp-component-editor/bin/install-wp-tests.sh` for argument handling style
   - Validation: Run the script manually against the current repo, verify worktree created, symlink works, `npm run type-check` passes in worktree

2. **pw-1-2**: Create worktree merge script
   - Create `.claude/scripts/worktree-merge.sh` that:
     - Takes arguments: `task-id`, `main-worktree-path`
     - From main worktree, runs `git merge praxis/task-{task-id} --no-edit`
     - If merge succeeds (exit 0), outputs "MERGE_OK"
     - If merge has conflicts (exit non-zero), outputs "MERGE_CONFLICT" followed by `git diff --name-only --diff-filter=U` (conflicted files), then runs `git merge --abort` to restore clean state
     - Does NOT delete the worktree or branch (cleanup is separate)
   - Validation: Create a test worktree, make a non-conflicting change, merge. Then create a conflicting change and verify conflict detection + abort.

3. **pw-1-3**: Create worktree cleanup script
   - Create `.claude/scripts/worktree-cleanup.sh` that:
     - Takes arguments: `task-id`, `main-worktree-path`
     - Runs `git worktree remove /data/projects/wp-component-editor-worktrees/wt-{task-id} --force`
     - Runs `git branch -d praxis/task-{task-id}` (safe delete, already merged)
     - If branch delete fails (not merged), uses `-D` (force delete — this is a worktree branch, not user work)
   - Also create `.claude/scripts/worktree-cleanup-all.sh` for recovering from interruptions:
     - Lists all worktrees via `git worktree list --porcelain`
     - Identifies any in `/data/projects/wp-component-editor-worktrees/`
     - Removes them all and deletes corresponding `praxis/task-*` branches
     - Removes the registry file
   - Validation: Create 2 worktrees, clean up one, clean up all, verify no orphans remain

4. **pw-1-4**: Create worktree registry management
   - Create `.claude/scripts/worktree-registry.sh` with subcommands:
     - `init` — create `/data/projects/wp-component-editor-worktrees/.registry.yaml` with empty `active: []`
     - `add <task-id> <worktree-index> <has-browser>` — append entry to `active` array
     - `list` — output current registry contents
     - `remove <task-id>` — remove entry from `active` array
     - `clear` — reset to empty
   - The registry is a simple YAML file tracking active worktrees for recovery. work-next reads it on startup to detect stale worktrees from interrupted sessions.
   - Registry format matches spec's data model (task_id, worktree_index, path, branch, site_url, db_name, has_browser_validation, created)
   - Validation: `init`, `add` two entries, `list`, `remove` one, `clear`, verify file contents at each step

**Gotchas**:
- `git worktree add` fails if the branch already exists — the setup script should check first and clean up if stale
- The symlink path `../../wp-component-editor/node_modules` is relative — use absolute paths to avoid confusion when agents `cd` around
- Worktree paths with special characters in task IDs (dots, underscores) work fine with git, but the registry YAML must quote them

### Phase 2: Dependency Graph Analysis

**Goal**: Implement the algorithm that identifies parallelizable task batches from the task index. This is pure logic embedded in the work-next skill instructions — no separate code, just the algorithm documented clearly enough for the LLM to execute.

**Complexity**: 1hr
**Dependencies**: None

**Tasks**:

1. **pw-2-1**: Document the batch identification algorithm in work-next
   - Add a new section to `.claude/skills/work-next/SKILL.md` (after "Session Start: Context Triage") called "Parallel Batch Identification"
   - The algorithm:
     1. After identifying the "next pending" task via existing priority logic, note its phase number
     2. Collect ALL pending tasks in that same phase whose dependencies are all satisfied (status: passed or superseded)
     3. If this collection has > 1 task, it's a parallelizable batch — enter parallel mode
     4. If this collection has exactly 1 task, proceed with existing sequential mode (no changes)
   - Include worked examples using real task indexes:
     - wordpress-fields Phase 5: tasks wf-5-1, wf-5-2, wf-5-3, wf-5-4 all depend on wf-4-4 (previous phase) — batch of 4
     - undo-redo Phase 6: tasks ur-6-1 and ur-6-2 both depend on ur-5-1 — batch of 2, but ur-6-3 depends on ur-6-1 so it waits
     - compound-fields: every phase is linear — always batch of 1, always sequential
   - Document the "dependency satisfaction" check: a dependency is satisfied when its status is `passed` or `superseded`. A pending or failed dependency blocks the task.
   - Validation: Read 3 real task indexes from completed specs, manually trace the algorithm, verify batch identification matches the analysis from spec creation

**Gotchas**:
- Tasks with `status: failed` and `failure_count < 3` are retry candidates — they should be handled BEFORE batch identification (existing priority logic). Batching only applies to pending tasks.
- A phase may have both parallelizable and sequential tasks: if Phase 5 has A, B (independent) and C (depends on A), then batch {A, B} runs first, then C runs sequentially after A passes.

### Phase 3: Parallel Dispatch in work-next

**Goal**: Modify the work-next skill to support the full parallel execution flow — worktree creation, parallel coding-agent dispatch, parallel validation-agent dispatch, retry handling, and merge-back.

**Complexity**: 4hr
**Dependencies**: Phase 1 (worktree scripts), Phase 2 (batch algorithm)

**Tasks**:

1. **pw-3-1**: Add parallel execution mode to work-next SKILL.md
   - This is the core change. Add a new "Parallel Execution Mode" section to `.claude/skills/work-next/SKILL.md` that describes the full flow when a batch of > 1 task is identified.
   - The section covers:
     - **Worktree Setup**: For each task in the batch, run `worktree-setup.sh` via Bash. Narrate each creation.
     - **Registry Update**: Run `worktree-registry.sh add` for each worktree.
     - **Brief Building**: Build briefs for ALL tasks in the batch (read each task's `.md` file, load progress context). Each brief includes the worktree path as the working directory instruction.
     - **Parallel Coding Round**: Spawn one `coding-agent` per task via the Task tool, all in the same message. Each agent's prompt includes:
       - The task brief (same as sequential mode)
       - An explicit instruction: "Your working directory is {worktree-path}. All file reads, edits, writes, and Bash commands MUST use this path as the base. Do not modify files in the main worktree."
       - The validation commands from `.claude/config/commands.json`
     - **Wait and Collect**: Wait for all coding-agents to return. Narrate each result.
     - **Parallel Validation Round**: Spawn one `validation-agent` per task. Each agent's prompt includes:
       - The validation commands for that task
       - An explicit instruction: "Run all commands from within {worktree-path}. Use `cd {worktree-path} && {command}` for each validation command."
     - **Wait and Collect**: Wait for all validation-agents to return. Narrate each result.
     - **Retry Handling**: For each task that failed validation:
       - Spawn a coding-agent retry with error context (same as sequential retry, but directed at the worktree path)
       - Then spawn a validation-agent for that worktree
       - Up to 3 total attempts per task
       - Tasks that exhaust retries are marked failed
     - **Sequential Merge**: For each successful task (in the order they appear in the task index):
       - Run `worktree-merge.sh` via Bash
       - If merge succeeds, run post-merge validation: `npm run type-check && npm run test` in main worktree
       - If post-merge validation fails: STOP, narrate what failed, show the human the merge that caused it. Do not merge further.
       - If merge has conflicts: STOP, narrate the conflicted files, do not attempt resolution. Human intervention required.
     - **Documentation**: After all merges succeed, spawn documentation-agent for each completed task (sequentially, in main worktree). Same as sequential mode.
     - **Commits**: Git commit per task in main worktree. Same as sequential mode.
     - **Cleanup**: Run `worktree-cleanup.sh` for each worktree. Run `worktree-registry.sh clear`.
   - File: `.claude/skills/work-next/SKILL.md` — insert new section between "Execution Sequence" and "Continuation Logic"
   - Validation: Invoke `/work-next` on a spec with a parallelizable phase, verify it creates worktrees, dispatches in parallel, merges, and commits correctly

2. **pw-3-2**: Add working directory instructions to coding-agent
   - Modify `.claude/agents/coding-agent.md` to add a "Working Directory" section:
     - "If the brief specifies a working directory path, all file operations (Read, Edit, Write, Glob, Grep) and Bash commands must use that path as the base. When the brief says 'Your working directory is /data/projects/wp-component-editor-worktrees/wt-lp-1-1/', treat that as your project root."
     - "Read `.claude/lessons.md` and `.claude/config/commands.json` from the main worktree path (these are shared), but read and modify source code only in the specified working directory."
   - This is a small addition — the agent already follows brief instructions, this just makes the working directory contract explicit.
   - File: `.claude/agents/coding-agent.md:13` (in Context Loading section)
   - Validation: `npm run type-check` (no code changes, just markdown)

3. **pw-3-3**: Add working directory instructions to validation-agent
   - Modify `.claude/agents/validation-agent.md` to add working directory handling:
     - "If the prompt specifies a working directory, prefix all validation commands with `cd {working-directory} &&`. For example: `cd /data/projects/wp-component-editor-worktrees/wt-lp-1-1/ && npm run type-check`"
   - File: `.claude/agents/validation-agent.md` — add after "Receiving Validation Commands" section
   - Validation: `npm run type-check` (no code changes, just markdown)

4. **pw-3-4**: Add stale worktree recovery to work-next session start
   - Modify the "Session Start: Context Triage" section in `.claude/skills/work-next/SKILL.md` to add a step before "1. Determine the next task":
     - "Step 0: Check for stale worktrees"
     - Run `worktree-registry.sh list` (or check if `.registry.yaml` exists)
     - If registry has active entries, narrate: "Found stale worktrees from interrupted session: [list]. Running cleanup..."
     - Run `worktree-cleanup-all.sh`
     - Narrate: "Stale worktrees cleaned up. Proceeding with normal triage."
   - File: `.claude/skills/work-next/SKILL.md:12` (before "### 1. Determine the next task")
   - Validation: Create a stale worktree manually, invoke `/work-next`, verify it detects and cleans up before proceeding

5. **pw-3-5**: Update continuation logic for parallel batches
   - Modify the "Continuation Logic" section to account for parallel batches:
     - A parallel batch of N tasks counts as N toward the 5-task pause threshold
     - Phase boundary check uses the existing logic (all tasks in phase passed/superseded) — no change needed, parallel just completes multiple tasks at once
     - After a parallel batch completes, check: are there more parallelizable tasks in the current phase? If so, form the next batch and continue. If not, check for sequential tasks. If phase is complete, stop at boundary.
   - File: `.claude/skills/work-next/SKILL.md` — update "Continuation Logic" section
   - Validation: Trace through a phase with 4 independent tasks followed by 2 dependent tasks — verify the continuation logic handles both the batch and the sequential tail correctly

**Gotchas**:
- The coding-agent needs absolute paths to the worktree, not relative paths. Relative paths break when the agent changes directories during implementation.
- The validation-agent must `cd` into the worktree for EACH command, not just once at the start. Each Bash invocation in Claude Code starts in the default working directory.
- Post-merge validation must run in the MAIN worktree (after merge), not in the task worktree. The main worktree has the merged state.
- The `npm run build` step (for browser testing) uses a relative `outDir` in `vite.config.ts:54` (`site/web/app/plugins/wp-component-editor/dist`). In a worktree, this resolves correctly because the worktree has its own `site/` directory. But `node_modules` is a symlink back to main — Vite resolves `@` alias via `path.resolve(__dirname, './src')` at `vite.config.ts:50`, which uses the worktree's `__dirname`. This should work correctly.

### Phase 4: Multi-Site Docker

**Goal**: Enable multiple WordPress sites within the existing Docker containers — one per worktree — for browser testing.

**Complexity**: 4hr
**Dependencies**: Phase 1 (worktree lifecycle)

**Tasks**:

1. **pw-4-1**: Update docker-compose.yml for worktree volume mounts
   - Add worktree directory mounts to nginx, php-fpm, and php-cli services:
     - `../wp-component-editor-worktrees:/var/www/worktrees` (alongside existing `../site:/var/www/html`)
   - This mount only takes effect if the directory exists — Docker creates a bind mount to an empty dir if it doesn't exist yet, which is harmless.
   - File: `docker/docker-compose.yml:8-9` (nginx volumes), `:32-35` (php-fpm volumes), `:44-47` (php-cli volumes)
   - Validation: `cd docker && docker-compose config` to verify YAML is valid. `make restart` to verify containers come up.

2. **pw-4-2**: Add Traefik wildcard routing labels
   - Add a second Traefik router to the nginx service in `docker/docker-compose.yml` for worktree subdomains:
     ```
     - traefik.http.routers.wce-wt-rt.entrypoints=web
     - traefik.http.routers.wce-wt-rt.rule=HostRegexp(`^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`)
     - traefik.http.routers.wce-wt-rt.service=wce-service
     ```
   - This uses the `web` entrypoint (port 80, HTTP) without TLS — worktree sites are dev-only and don't need SSL.
   - The existing main site router (`wce-rt`) continues to use `websecure` with TLS.
   - Important: Traefik v3.6 uses the regex syntax `HostRegexp(` backtick regex backtick `)` — no named capture groups needed.
   - File: `docker/docker-compose.yml:15-23` (nginx labels section)
   - Validation: `make restart`, then `curl -H "Host: wt-1.wp-component-editor.dev.tom-hopkins.com" http://localhost` should reach nginx (will 404 since no site exists yet, but should not get connection refused).

3. **pw-4-3**: Create nginx config template for worktree sites
   - Create `docker/nginx/worktree-site.conf.template`:
     ```nginx
     server {
         listen 80;
         server_name ~^wt-(?<wtnum>\d+)\.wp-component-editor\.dev\.tom-hopkins\.com$;

         # Dynamic root based on subdomain number
         set $wt_root /var/www/worktrees;

         # We need an include-based approach since nginx can't do dynamic root from regex
         # Alternative: use a single server block with a map
         root /var/www/html/web;  # fallback

         # Include generated worktree configs
         include /etc/nginx/conf.d/worktrees/*.conf;

         index index.php index.html;

         location / {
             try_files $uri $uri/ /index.php?$args;
         }

         location ~ \.php$ {
             try_files $uri =404;
             fastcgi_split_path_info ^(.+\.php)(/.+)$;
             fastcgi_pass php-fpm:9000;
             fastcgi_index index.php;
             include fastcgi_params;
             fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
             fastcgi_param PATH_INFO $fastcgi_path_info;
             fastcgi_buffering off;
         }
     }
     ```
   - Actually, a simpler approach: generate individual `.conf` files per worktree, each with an exact `server_name` and `root`. Nginx includes all `.conf` files in `conf.d/`. Create a `docker/nginx/worktrees/` directory (empty, mounted into container).
   - Create `.claude/scripts/worktree-nginx.sh` with subcommands:
     - `add <worktree-index> <task-id>` — generates `docker/nginx/worktrees/wt-{index}.conf` with server block pointing to `/var/www/worktrees/wt-{task-id}/site/web` and server_name `wt-{index}.wp-component-editor.dev.tom-hopkins.com`
     - `remove <worktree-index>` — deletes the conf file
     - `reload` — runs `docker exec wce_nginx nginx -s reload` to pick up config changes
   - Update `docker-compose.yml` to mount `./nginx/worktrees/:/etc/nginx/conf.d/worktrees/`
   - File: `docker/nginx/worktrees/` (new directory), `.claude/scripts/worktree-nginx.sh` (new script), `docker/docker-compose.yml:9` (new volume mount)
   - Validation: Run `add 1 test-task`, verify generated conf is valid (`docker exec wce_nginx nginx -t`), `reload`, verify `curl -H "Host: wt-1..." http://localhost` gets a response (may be 500 since no WP installed yet, but not 404/connection refused)

4. **pw-4-4**: Create database provisioning script
   - Create `.claude/scripts/worktree-db.sh` with subcommands:
     - `create <db-name>` — runs `docker exec wce_mysql mysql -uroot -pmysql8 -e "CREATE DATABASE IF NOT EXISTS {db-name}"`
     - `drop <db-name>` — runs `docker exec wce_mysql mysql -uroot -pmysql8 -e "DROP DATABASE IF EXISTS {db-name}"`
     - `clone <source-db> <target-db>` — dumps source and imports into target (for cloning the main site's data)
   - Database naming convention: `wordpress_wt_{index}` (e.g., `wordpress_wt_1`, `wordpress_wt_2`)
   - Validation: `create wordpress_wt_test`, verify it exists via `mysql -e "SHOW DATABASES"`, `drop wordpress_wt_test`, verify it's gone

5. **pw-4-5**: Create WordPress site provisioning script
   - Create `.claude/scripts/worktree-wp-setup.sh` that:
     - Takes arguments: `task-id`, `worktree-index`, `worktree-path`
     - Copies untracked site dependencies into worktree:
       - Symlink or copy `site/vendor/` → worktree's `site/vendor/` (symlink preferred — it's 17MB of composer deps, read-only)
       - Symlink `site/web/wp/` → worktree's `site/web/wp/` (68MB WordPress core, read-only)
     - Creates worktree's `site/.env` with:
       - `DB_NAME='wordpress_wt_{index}'`
       - `DB_USER='root'`
       - `DB_PASSWORD='mysql8'`
       - `DB_HOST='mysql'`
       - `WP_ENV='development'`
       - `WP_HOME='http://wt-{index}.wp-component-editor.dev.tom-hopkins.com'`
       - `WP_SITEURL="${WP_HOME}/wp"`
       - Salt keys (can reuse main site's or generate new ones)
     - Runs `worktree-db.sh clone wordpress wordpress_wt_{index}` to clone the main site's database (so WP options, theme settings, etc. are pre-configured)
     - Updates `WP_HOME` and `WP_SITEURL` in the cloned database via WP-CLI:
       - `docker exec wce_php_cli wp --path=/var/www/worktrees/wt-{task-id}/site/web/wp search-replace 'https://wp-component-editor.dev.tom-hopkins.com' 'http://wt-{index}.wp-component-editor.dev.tom-hopkins.com' --allow-root`
     - Builds the plugin in the worktree: `cd {worktree-path} && npm run build`
   - Important: The worktree's `site/web/wp` doesn't exist because it's gitignored. We must symlink it from the main site.
   - File: `.claude/scripts/worktree-wp-setup.sh`
   - Validation: Run the full setup for one worktree, verify the site loads at `http://wt-1.wp-component-editor.dev.tom-hopkins.com` (after adding to `/etc/hosts`)

6. **pw-4-6**: Create /etc/hosts management script
   - Create `.claude/scripts/worktree-hosts.sh` with subcommands:
     - `add <worktree-index>` — appends `127.0.0.1 wt-{index}.wp-component-editor.dev.tom-hopkins.com` to `/etc/hosts`
     - `remove <worktree-index>` — removes the corresponding line from `/etc/hosts`
     - `remove-all` — removes all `wt-*.wp-component-editor.dev.tom-hopkins.com` lines
   - Note: Modifying `/etc/hosts` typically requires sudo. The script should check if it has write access and provide a clear error if not. We may need to configure sudoers for this specific operation, or use a different DNS approach (like dnsmasq).
   - This validates assumption A6 from the spec — if `/etc/hosts` can't be modified without sudo, we'll need to find an alternative (e.g., pre-populate entries for wt-1 through wt-4, or use a local DNS resolver).
   - File: `.claude/scripts/worktree-hosts.sh`
   - Validation: `add 1`, verify the entry appears in `/etc/hosts`, `remove 1`, verify it's gone

**Gotchas**:
- WordPress core (`site/web/wp/`) is gitignored — worktrees won't have it. Must symlink from main site.
- `site/vendor/` is also gitignored — same symlink treatment.
- `site/.env` is gitignored — must be generated per worktree with correct DB_NAME and WP_HOME.
- The DB clone approach (dump + import + search-replace) can take 5-10 seconds for small databases. This is acceptable.
- Nginx reload is near-instantaneous and doesn't drop connections.
- The Traefik HTTP→HTTPS redirect applies globally to the `web` entrypoint. Our worktree router uses `web` (port 80) — if Traefik redirects, we need to either: (a) disable the redirect for the wildcard rule using a middleware, or (b) accept HTTPS and deal with cert issues. Testing in Phase 4 will reveal which approach works.

### Phase 5: Post-Merge & Recovery

**Goal**: Implement robust post-merge validation and error recovery for the parallel flow.

**Complexity**: 2hr
**Dependencies**: Phase 3 (parallel dispatch)

**Tasks**:

1. **pw-5-1**: Define post-merge validation flow in work-next
   - Add a "Post-Merge Validation" section to `.claude/skills/work-next/SKILL.md` (within the parallel execution mode section):
     - After each successful merge, run validation in the main worktree: `npm run type-check && npm run test`
     - If validation passes: narrate success, proceed to next merge
     - If validation fails:
       - Narrate the failure with full error output
       - Identify the merge that caused it: "Post-merge validation failed after merging task {task-id}"
       - Show the human: which task was just merged, what the error output is, the list of files changed by that task
       - STOP execution — do not merge further tasks, do not attempt auto-resolution
       - Mark the result as needing human intervention
     - This is deliberately conservative — the human decides whether to: revert the merge, fix the conflict manually, or retry the task
   - File: `.claude/skills/work-next/SKILL.md` (within parallel mode section from pw-3-1)
   - Validation: Trace through a scenario where merge 2 of 3 fails validation — verify the flow stops correctly and presents actionable information

2. **pw-5-2**: Implement full cleanup-on-error
   - Add error recovery procedures to work-next:
     - If worktree creation fails mid-batch: clean up all created worktrees, fall back to sequential for the failed task
     - If a coding-agent crashes (Task tool error): mark that task as failed, continue with other tasks in the batch
     - If post-merge validation fails: leave the remaining worktrees intact (human may want to inspect them), but update the registry to reflect partial completion
     - On next `/work-next` invocation: the stale worktree detection (pw-3-4) handles cleanup
   - Document these recovery paths in a "Error Recovery — Parallel Mode" section of work-next SKILL.md
   - File: `.claude/skills/work-next/SKILL.md`
   - Validation: Manually create a failure scenario (e.g., worktree with a broken merge), invoke `/work-next`, verify recovery

**Gotchas**:
- Post-merge validation must run the FULL test suite in main, not just the tests related to the merged task. Cross-task interactions are exactly what we're trying to catch.
- If merge A succeeds validation but merge B fails, we should NOT revert merge A. It already passed validation. The human only needs to deal with merge B.

### Phase 6: Browser Testing Per Site

**Goal**: Integrate browser testing into the parallel flow using worktree-specific WordPress sites.

**Complexity**: 2hr
**Dependencies**: Phase 4 (Docker multi-site), Phase 5 (post-merge & recovery)

**Tasks**:

1. **pw-6-1**: Integrate worktree site setup into parallel flow
   - Update the worktree setup section of work-next's parallel mode:
     - When creating worktrees, check each task's `validations` array for `"browser"`
     - For browser tasks: run `worktree-wp-setup.sh` (Phase 4 script) after worktree creation
     - Run `worktree-nginx.sh add` and `worktree-hosts.sh add` for each browser worktree
     - Run `worktree-nginx.sh reload` once after all configs are generated
     - Update registry entries with `has_browser_validation: true` and `site_url`
   - File: `.claude/skills/work-next/SKILL.md` (parallel mode, worktree setup section)
   - Validation: Invoke `/work-next` on a spec with a browser-validated task in a parallelizable batch, verify the site is accessible

2. **pw-6-2**: Add browser testing step to parallel flow
   - After successful merge and post-merge validation, add browser testing for tasks with browser validation:
     - Build the plugin in main worktree: `npm run build`
     - For each browser-validated task:
       - Run pre-checks: `make ps`, `make isAccessible` (modified to check the worktree-specific URL)
       - Spawn browser-testing-agent with the worktree's site URL
     - If browser testing fails, the task enters the retry flow (same as sequential mode)
   - Important: browser testing runs AFTER merge to main, not in the worktree. This tests the merged, integrated code.
   - However, the browser test uses the worktree's WordPress site (which has the worktree's database with its own URL config). After merge, we need to rebuild the plugin to main's `site/` and test there. Actually — the simpler approach is to test against the main site after merge, since the merged code is what matters. The worktree sites are useful during development but post-merge testing should use the main site.
   - Decision: Browser testing after merge uses the MAIN site. Worktree sites are used during per-worktree browser testing (if we add that in future). For now, browser testing is sequential after all merges complete, same as today but triggered per-task.
   - File: `.claude/skills/work-next/SKILL.md` (parallel mode, after merge section)
   - Validation: Invoke `/work-next` on a spec with browser validation, verify browser test runs against the main site after merge

3. **pw-6-3**: Add site cleanup to worktree cleanup flow
   - Update worktree cleanup to include Docker site teardown:
     - Run `worktree-nginx.sh remove {index}` for each worktree with browser validation
     - Run `worktree-db.sh drop wordpress_wt_{index}` for each
     - Run `worktree-hosts.sh remove {index}` for each
     - Run `worktree-nginx.sh reload` once
   - Also update `worktree-cleanup-all.sh` to include the Docker cleanup steps
   - File: `.claude/scripts/worktree-cleanup.sh`, `.claude/scripts/worktree-cleanup-all.sh`
   - Validation: Create a full browser worktree setup, clean it up, verify no nginx config, no database, no hosts entry remains

**Gotchas**:
- Browser testing after merge means the main site needs the merged code built. `npm run build` in main worktree after merge handles this.
- If multiple tasks have browser validation, they all test against the main site sequentially. This is the same as current behavior, just triggered after the parallel merge step.
- The worktree WordPress sites are primarily useful for future per-worktree browser testing during the coding phase. For v1, we set them up but use the main site for post-merge testing.

### Phase 7: Integration Testing & Polish

**Goal**: End-to-end test of the full parallel pipeline with a real spec, verify sequential fallback, and polish error messages.

**Complexity**: 1hr
**Dependencies**: Phase 3, Phase 5, Phase 6

**Tasks**:

1. **pw-7-1**: End-to-end parallel pipeline test
   - Create a small test spec (or use the live-preview spec if it has parallelizable phases) with:
     - At least 2 independent tasks in one phase
     - At least 1 dependent task that runs sequentially after the batch
     - At least 1 task with browser validation
   - Run `/work-next` and verify:
     - Batch is correctly identified
     - Worktrees are created
     - Coding-agents are dispatched in parallel
     - Validation-agents are dispatched in parallel
     - Merge-back succeeds
     - Post-merge validation passes
     - Documentation and commits are created
     - Worktrees are cleaned up
     - Phase boundary / pause threshold logic works correctly
   - Validation: Full end-to-end run with real task execution

2. **pw-7-2**: Sequential fallback verification
   - Verify that a spec with NO parallelizable phases (e.g., a linear chain of tasks) runs exactly as before:
     - No worktrees created
     - No parallel dispatch
     - Same coding → validation → docs → commit flow
     - Same narration and result display
   - Use a completed spec index (compound-fields, which has 0 parallelizable phases) as reference
   - Validation: Read compound-fields index, trace through work-next logic, verify sequential path is unchanged

3. **pw-7-3**: Polish narration and error messages
   - Review all narration points in the parallel mode section of work-next:
     - Batch identification narration: "Identified parallelizable batch of {N} tasks in Phase {P}: {task-ids}"
     - Worktree creation narration: "Creating worktree for task {task-id}..."
     - Parallel dispatch narration: "Dispatching {N} coding-agents in parallel..."
     - Merge narration: "Merging task {task-id} to main... [OK | CONFLICT]"
     - Post-merge validation narration: "Post-merge validation after {task-id}... [passed | failed]"
     - Error narration: Clear, actionable messages for each failure mode
   - Also review the structured result display — for parallel batches, show a multi-task result:
     ```
     Parallel batch complete: {N} tasks
     task-1: passed | task-2: passed | task-3: failed
     Post-merge validation: passed
     Progress: [done]/[total] tasks complete
     ```
   - Validation: Read through all narration points, verify they're clear and informative

**Gotchas**:
- The end-to-end test (pw-7-1) will be the first real validation of assumptions A1 (no merge conflicts), A2 (true parallel dispatch), and A5 (agents work with non-default working directory). Be prepared for deviations.
- The sequential fallback test (pw-7-2) is critical — we must verify zero behavioral changes for the existing flow. Any regression here breaks all sequential specs.

## Diagram Impact

No existing diagrams in `.claude/diagrams/` are affected by this spec. The parallel-worktrees spec modifies only Praxis infrastructure (skills, agents, scripts, Docker config), not application code. The existing architecture diagrams (crud-operations, overall-architecture, reconciliation-flow, validation-flow) document application data flows that are unchanged.

If needed, a new diagram could be created to visualize the parallel execution flow, but this is optional and can be done during Phase 7 polish.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - work-next skill: `.claude/skills/work-next/SKILL.md`
  - coding-agent: `.claude/agents/coding-agent.md:13` (Context Loading section)
  - validation-agent: `.claude/agents/validation-agent.md`
  - Docker compose: `docker/docker-compose.yml:8-9,32-35,44-47` (volume mounts)
  - Nginx config: `docker/nginx/default.conf` (server block pattern)
  - Vite build output: `vite.config.ts:54` (`outDir`)
  - Site `.env`: `site/.env` (DB_NAME, WP_HOME format)
  - Site `.gitignore`: `site/.gitignore` (what's tracked vs untracked)
  - Shell script pattern: `site/web/app/plugins/wp-component-editor/bin/install-wp-tests.sh`

- [x] No placeholders or TODOs in implementation steps

- [x] Every task has executable validation command
  - pw-1-1: "Run the script manually, verify worktree created, `npm run type-check` passes in worktree"
  - pw-3-1: "Invoke `/work-next` on a spec with a parallelizable phase"
  - pw-4-2: "`make restart`, then `curl -H 'Host: wt-1...' http://localhost`"
  - etc.

- [x] Integration points mapped to specific files
  - work-next SKILL.md sections: "Session Start", "Execution Sequence", "Continuation Logic"
  - docker-compose.yml volume sections: lines 8-9, 32-35, 44-47
  - Traefik labels: lines 15-23
  - coding-agent.md: Context Loading section at line 13
  - validation-agent.md: after "Receiving Validation Commands" section

- [x] Gotchas documented with mitigation strategies
  - Branch already exists → check and clean up first
  - Symlink paths → use absolute paths
  - WordPress core gitignored → symlink from main
  - /etc/hosts sudo → check access, fallback strategy documented
  - Traefik HTTP→HTTPS redirect → use web entrypoint, test in Phase 4

- [x] External dependencies have versions specified
  - No new external dependencies. All tools already exist: git (system), nginx (alpine, existing container), MySQL 8.0 (existing container), Traefik v3.6 (existing), WP-CLI (existing in php-cli container)

- [x] Edge cases listed with test approaches
  - Stale worktrees from interrupted sessions → cleanup-all script + registry detection
  - Merge conflicts → detect via exit code, abort, report to human
  - Post-merge validation failure → stop, report, human intervention
  - Zero parallelizable tasks → sequential fallback, no behavioral change
  - Task retries in worktrees → same retry flow, just in worktree directory

## Codebase Patterns Identified

- **Shell Scripts**: `site/web/app/plugins/wp-component-editor/bin/install-wp-tests.sh` — argument handling, exit codes, echo-based status reporting
- **Skill Instructions**: `.claude/skills/work-next/SKILL.md` — step-by-step orchestration with narration, structured results, continuation logic
- **Agent Instructions**: `.claude/agents/coding-agent.md` — context loading, brief interpretation, return summary format
- **Docker Configuration**: `docker/docker-compose.yml` — service definitions, volume mounts, Traefik labels, network configuration
- **Nginx Configuration**: `docker/nginx/default.conf` — server block structure, PHP-FPM passthrough, static file caching
- **WordPress Site Config**: `site/.env` — DB connection, WP_HOME/WP_SITEURL, development environment

## Deviation Budget

**Expected deviations**: 3-5 per 20 tasks (higher than usual)
**Reasoning**: This spec involves Docker/Traefik infrastructure, shell scripting, and modifying the orchestration layer itself. The Docker multi-site setup (Phase 4) and agent working directory handling (Phase 3) are the most likely deviation sources — infrastructure has more unknowns than application code. The Traefik HTTP→HTTPS redirect behavior and `/etc/hosts` permissions are explicitly flagged as assumptions that may need revision.

## Dependencies & Integration Points

**External dependencies**: None new. All existing tools.

**Integration points**:
- `.claude/skills/work-next/SKILL.md` — primary integration point, gains parallel mode
- `.claude/agents/coding-agent.md:13` — working directory instructions
- `.claude/agents/validation-agent.md` — working directory instructions
- `docker/docker-compose.yml:8-9,32-35,44-47` — volume mounts for worktree directory
- `docker/docker-compose.yml:15-23` — Traefik wildcard routing labels
- `docker/nginx/default.conf` — reference pattern for worktree server blocks
- `.claude/config/commands.json` — validation commands (read by agents, no changes)

## Risk Assessment

**High risk areas**:
- **Agent working directory compliance** (A5): If coding-agents don't reliably use the specified worktree path, they'll modify files in the wrong location. Mitigation: explicit instruction in agent definition + worktree path in every brief.
- **Task tool parallelism** (A2): If the Task tool serializes multiple calls instead of running them concurrently, the entire approach loses its value. Mitigation: test early in Phase 3, fall back to sequential if confirmed.

**Medium risk areas**:
- **Traefik routing** (A3): HTTP→HTTPS redirect may interfere with worktree sites. Mitigation: test in Phase 4, can disable redirect for wildcard route via middleware.
- **Merge conflicts** (A1): Independent tasks may still touch the same files unexpectedly. Mitigation: detect conflicts cleanly, abort and report to human.

**Low risk areas**:
- **Worktree creation overhead** (A4): git worktree add is well-known to be fast. Symlink creation is instant.
- **Shell script reliability**: All operations are standard git/docker/mysql commands.

## Success Criteria

- [ ] Parallelizable batches are correctly identified and dispatched in parallel
- [ ] Sequential mode is completely unchanged (zero behavioral regression)
- [ ] Worktrees are created, used, merged, and cleaned up reliably
- [ ] Post-merge validation catches integration issues
- [ ] Merge conflicts and failures are reported clearly for human intervention
- [ ] Docker multi-site setup provides working WordPress per worktree
- [ ] Stale worktrees from interrupted sessions are recovered automatically
- [ ] All validations passing (type-check, lint, test, build)
- [ ] No regression in existing specs' execution flow
