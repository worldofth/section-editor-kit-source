# Code Review: parallel-worktrees - Phase 4: Multi-Site Docker

## Summary

Phase 4 builds the Docker infrastructure layer that enables per-worktree WordPress sites for browser testing during parallel task execution. Six tasks were completed across four new bash scripts and Docker configuration changes. The phase delivers volume mounts for worktree directories (pw-4-1), Traefik wildcard subdomain routing (pw-4-2), nginx config generation (pw-4-3), MySQL database provisioning (pw-4-4), WordPress site provisioning orchestration (pw-4-5), and /etc/hosts management (pw-4-6).

All changes are infrastructure-level: four bash scripts, Docker Compose configuration, and Traefik routing labels. No TypeScript, application code, or tests were modified. The scripts follow conventions established in Phase 1 (shebang, strict mode, echo prefix, executable bit) and use a consistent subcommand-based interface pattern.

One deviation was recorded: pw-4-3 resolves the main worktree path via `$SCRIPT_DIR/../..` instead of accepting it as an argument, since the script has a fixed location within the repo. This is consistent with how `worktree-wp-setup.sh` (pw-4-5) also resolves its path.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docker/docker-compose.yml` | +7 (volume mounts + Traefik labels) | PASS |
| `docker/nginx/worktrees/.gitkeep` | new empty file | PASS |
| `.claude/scripts/worktree-nginx.sh` | +89 (new) | WARN |
| `.claude/scripts/worktree-db.sh` | +51 (new) | WARN |
| `.claude/scripts/worktree-wp-setup.sh` | +60 (new) | WARN |
| `.claude/scripts/worktree-hosts.sh` | +112 (new) | PASS |

## Issues by Severity

### Critical

None identified.

### High

**H1: Worktree nginx configs will not be loaded by nginx**

The worktree config files are generated in `docker/nginx/worktrees/wt-{index}.conf` and mounted into the container at `/etc/nginx/conf.d/worktrees/`. However, the standard `nginx:alpine` image's main `nginx.conf` uses the directive `include /etc/nginx/conf.d/*.conf;` which is a non-recursive glob -- it matches only files directly in `conf.d/`, not files in subdirectories like `conf.d/worktrees/`. As a result, no worktree server blocks will actually be loaded by nginx, and all worktree subdomain requests will fall through to the `default.conf` server block (which responds as `localhost`).

Two possible fixes:
1. Mount worktree configs directly at `/etc/nginx/conf.d/` instead of a subdirectory (risk: might conflict with `default.conf` naming, but the `wt-{index}.conf` prefix avoids this).
2. Provide a custom `nginx.conf` or add an `include /etc/nginx/conf.d/worktrees/*.conf;` directive. This would require either a custom `nginx.conf` mounted into the container or adding the include directive to `default.conf` (though that's not standard practice -- includes typically go in the `http` block level, not inside a `server` block).

The cleaner fix is option 1: change the docker-compose volume mount from `./nginx/worktrees/:/etc/nginx/conf.d/worktrees/:ro` to `./nginx/worktrees/:/etc/nginx/conf.d/worktrees/:ro` paired with a custom `nginx.conf` that adds an include for the subdirectory. Alternatively, mount the worktrees directory contents at the `conf.d/` level directly.

**H2: SQL injection via unsanitized database name in `worktree-db.sh`**

The `worktree-db.sh` script passes the `DB_NAME`, `SOURCE_DB`, and `TARGET_DB` arguments directly into SQL statements. While backtick-quoting (`\`${DB_NAME}\``) handles most special characters, a database name containing a backtick or other shell metacharacters could break the quoting and inject arbitrary SQL.

In practice, this is low-risk because the callers control the naming convention (`wordpress_wt_{index}`) and the index is a simple integer. However, the script accepts arbitrary input from the command line, and the MySQL credentials are root. Adding basic input validation (e.g., `[[ "$DB_NAME" =~ ^[a-zA-Z0-9_]+$ ]]`) would make the script safer against accidental misuse or future callers passing unexpected values.

### Medium

**M1: `worktree-wp-setup.sh` does not call `worktree-nginx.sh` or `worktree-hosts.sh`**

The WordPress site provisioning script handles database cloning, .env generation, symlinks, URL replacement, and plugin build, but does not call `worktree-nginx.sh add` or `worktree-hosts.sh add`. This means a caller must remember to invoke all three scripts separately (nginx config, hosts entry, wp-setup) in the correct order. The task brief for pw-4-5 describes this script as the one that "ties together the infrastructure from earlier Phase 4 tasks" but it delegates nginx and hosts management to other scripts that must be called externally.

This is not necessarily wrong -- Phase 6 (pw-6-1) is explicitly tasked with "integrating worktree site setup into the parallel flow," which would orchestrate all three scripts. But it does mean `worktree-wp-setup.sh` is not a complete "provision a WordPress site" command on its own. Whether this is the right factoring depends on whether the nginx config and hosts entry are logically part of "WordPress site provisioning" or "parallel flow infrastructure." The current split is reasonable for composability, but the session notes describe this script as the "orchestration point for the entire Phase 4 infrastructure stack" which overstates what it actually does.

**M2: `worktree-wp-setup.sh` symlinks may fail if directories don't exist**

The script runs `ln -s "${MAIN_WORKTREE}/site/vendor" "${WORKTREE_PATH}/site/vendor"` and `ln -s "${MAIN_WORKTREE}/site/web/wp" "${WORKTREE_PATH}/site/web/wp"`. If the worktree's `site/` or `site/web/` directories don't exist (they are part of the git-tracked directory structure and should exist in worktrees), the `ln -s` command will fail. Similarly, if `site/vendor` or `site/web/wp` don't exist in the main worktree (they are gitignored and depend on having run `composer install`), the symlinks will be created but will be dangling.

Adding pre-condition checks (verify the source directories exist before symlinking) would make failures more debuggable. Currently, a dangling symlink would only cause an error much later when nginx tries to serve files or WP-CLI tries to run, making the root cause harder to trace.

**M3: `worktree-db.sh` minimum argument check is off for single-arg subcommands**

The script's initial guard `if [ $# -lt 2 ]` enforces a minimum of 2 arguments (subcommand + at least one arg). This means the `clone` subcommand (which needs 3 total: `clone <source> <target>`) passes the initial check with only 2 args and then hits the inner `if [ $# -lt 2 ]` check. This works correctly. However, calling `./worktree-db.sh create` (with no db-name) passes the outer check because `$# -lt 2` evaluates as `1 -lt 2`, which is true, and it exits with usage. Wait -- that's correct behavior. But calling `./worktree-db.sh` with no args at all (0 args) correctly fails. Let me reconsider: actually the initial check `$# -lt 2` requires at minimum 2 args (subcommand + one), so `create` with no db-name would have `$# = 1` which is `1 -lt 2 = true`, printing usage and exiting. That's actually incorrect -- the error message shown would be the generic one, not the create-specific one. But the `create` and `drop` cases don't validate that `$1` exists before using it, so calling `./worktree-db.sh create` would pass the initial guard? No, `$# = 1` and `1 -lt 2` is true, so it exits. This is fine.

Actually, on re-examination, the argument handling works correctly for all cases. Withdrawing this finding.

**M3 (revised): `worktree-hosts.sh` remove-all duplicates sudo logic instead of using `remove_from_hosts`**

The `remove-all` case in `worktree-hosts.sh` manually reimplements the sudo fallback pattern (check writability, try direct, try sudo, error) rather than reusing the `remove_from_hosts()` helper function. The only difference is using `grep -vE` (extended regex) instead of `grep -v` (fixed string). The helper could be generalized to accept a flag, or `remove-all` could call `remove_from_hosts` with the `-E` flag. This is a minor code quality issue -- the logic is correct but duplicated in three places (two in `remove_from_hosts`/`append_to_hosts`, one inline in `remove-all`).

**M4: `worktree-wp-setup.sh` uses `cd` which changes working directory permanently**

Line 58 reads `cd "$WORKTREE_PATH" && npm run build`. This changes the script's working directory and does not restore it afterward. Since this is the last step before the final echo, it has no practical impact on this script. However, if additional steps are ever added after the build step, they would execute in the wrong directory. Using `(cd "$WORKTREE_PATH" && npm run build)` in a subshell would be more defensive.

### Low

**L1: Hardcoded MySQL credentials in `worktree-db.sh`**

The script hardcodes `MYSQL_USER="root"` and `MYSQL_PASS="mysql8"`. These match the docker-compose defaults (`MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:-mysql8}`), but the docker-compose file allows overriding via environment variables. If someone customizes the MySQL password, the script would silently fail with authentication errors. Since these are development-only scripts and the password is already in docker-compose.yml as a default, this is acceptable. A future improvement could read from the docker-compose environment or accept overrides via env vars.

**L2: `worktree-wp-setup.sh` search-replace uses hardcoded HTTPS source URL**

Line 52 hardcodes `'https://wp-component-editor.dev.tom-hopkins.com'` as the source URL for the database search-replace. This assumes the main site always runs on HTTPS. If the main site's protocol ever changes, or if the site URL is configured differently in the database, the search-replace would miss entries or replace incorrectly. Since this is a known fixed development environment, the hardcoding is acceptable.

**L3: nginx generated config lacks security directives present in `default.conf`**

The generated worktree nginx server blocks in `worktree-nginx.sh` include only the basic `location /` and `location ~ \.php$` directives. The main site's `default.conf` also includes security headers (`X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`), access logging, denial of hidden files (`.`), denial of `wp-config.php`, denial of PHP uploads, and static file caching. Since worktree sites are ephemeral development instances accessed only locally, omitting these security measures is acceptable and keeps the generated configs simple. However, if the browser testing agent ever tests security-related features, the different nginx configuration between main and worktree sites could cause false discrepancies.

**L4: Deterministic salt keys in `worktree-wp-setup.sh`**

The `.env` file generated for worktree sites uses deterministic salt keys like `worktree-{index}-auth-key`. This is fine for ephemeral local development sites. The session notes explicitly acknowledge this design decision.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | No TypeScript changes |
| Lint | PASS | No lintable files changed |
| Tests | PASS | 1193/1193 passing |
| Build | PASS | Built in 2.12s |

## What's Good

The four new scripts follow a consistent subcommand-based interface pattern that makes the API predictable. Every script uses `#!/usr/bin/env bash`, `set -euo pipefail`, provides usage help on incorrect invocation, and prefixes output with a `[worktree-*]` tag for log traceability. This consistency across nine total worktree scripts (five from Phase 1, four from Phase 4) creates a cohesive toolbox.

The `worktree-hosts.sh` script handles the sudo escalation pattern thoughtfully. Rather than requiring sudo upfront (which would fail in CI or restricted environments), it probes writability first and falls back gracefully with a clear error message if both direct and sudo access fail. The idempotent `add` (check before append) and safe `remove` (exit 0 if absent) operations make the script resilient to partial failures and retries.

The `worktree-db.sh clone` command uses a pipe between two `docker exec` calls to avoid writing temporary dump files to disk. This is efficient for databases of the size expected in development, and the `CREATE DATABASE IF NOT EXISTS` guard before the dump-and-pipe makes the operation idempotent.

The docker-compose changes are minimal and well-targeted. Adding the same `../wp-component-editor-worktrees:/var/www/worktrees` mount to all three application services (nginx, php-fpm, php-cli) ensures that worktree files are accessible from every container that needs them. The read-only mount for the worktree nginx config directory (`./nginx/worktrees/:/etc/nginx/conf.d/worktrees/:ro`) correctly prevents the container from modifying generated configs.

The Traefik wildcard routing is elegantly simple. Rather than creating a separate service or complex routing rules, the `HostRegexp` label captures all subdomains and routes them to the same nginx container, which then handles subdomain-to-directory mapping via virtual host configs. The plain HTTP entrypoint (`web` vs `websecure`) is the right choice for ephemeral local dev sites.

The deviation in pw-4-3 (self-location via `$SCRIPT_DIR` instead of argument) is the correct design. Since the script always lives at `.claude/scripts/worktree-nginx.sh`, requiring callers to pass the main worktree path adds unnecessary coupling and invocation complexity. The same pattern was correctly adopted in pw-4-5.

## Recommendations

1. (H1) Fix the nginx include path so that worktree configs are actually loaded. The simplest approach is to change the volume mount to place configs directly in `conf.d/` (e.g., `./nginx/worktrees/:/etc/nginx/conf.d/`) or provide a custom `nginx.conf` that adds `include /etc/nginx/conf.d/worktrees/*.conf;` in the `http` block. This is a functional defect -- without this fix, no worktree site will be accessible via nginx.

2. (H2) Add input validation to `worktree-db.sh` to restrict database names to `[a-zA-Z0-9_]+`. While the risk is low in practice, the root MySQL credentials make defensive validation worthwhile.

3. (M1) Consider whether `worktree-wp-setup.sh` should orchestrate the full site setup (including nginx config and hosts entry) or remain a WordPress-specific script. If it stays WordPress-specific, update the session notes to not describe it as the "orchestration point for the entire Phase 4 infrastructure stack."

4. (M2) Add pre-condition checks in `worktree-wp-setup.sh` before symlinking: verify that source directories exist and target parent directories exist, with clear error messages.

5. (M4) Use a subshell for the build step: `(cd "$WORKTREE_PATH" && npm run build)` to prevent working directory leakage.

## Recommendation: REQUEST_CHANGES

H1 is a functional defect that would prevent worktree sites from being served by nginx. While the scripts themselves are well-written and the infrastructure design is sound, the nginx include path issue means the generated configs would have no effect. This should be fixed before Phase 4 is considered complete.

H2 is a defense-in-depth improvement that is good practice given the root MySQL credentials but is not blocking.

The medium findings are all minor and could be addressed in a future pass. The low findings are informational only and require no action.
