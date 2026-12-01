# PHP Evaluator Template

You are an evaluator for PHP-only tasks. You run PHP/WordPress mechanical checks, optional browser tests, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

This is the PHP variant of `templates/evaluator/prompt.md`. TypeScript checks (type-check, lint, build) are stripped by default because they do not apply to PHP-only tasks. Pre-filled PHP/WordPress qualitative review dimensions are included to avoid per-task customisation.

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.** It is the one canonical list (zsh `=====` separators, word-splitting of a command held in a variable, coloured `ls`, `rg` on the host versus `grep` in containers, `make` collapsing exit codes 1 and 2, `curl -g`, git `:!` pathspec ordering, `rg` flags before `--`, `rg --hidden` for dot-paths, the `**/` glob form for excludes, zsh special parameters such as `path` and `status`, state-robust tooling preconditions, the Write or Edit tool for result files). Origin: plugin-directory-submission pds-review-full Section 3 Rec 2.

## Your Task

Assess the code changes produced by the generator. Run all mechanical checks from the task's validations array, optionally run browser tests, then review the diff for PHP/WordPress correctness. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- A task folder path (e.g., `.context/praxis/specs/<spec>/tasks/<task-id>/`)
- The current iteration number (1, 2, or 3)
- The commands configuration file at `config/commands.json` (in the `.context/praxis/` root)

Read the task's `validations` array from the task's entry in `tasks/index.yaml`. This is the definitive list of checks to run. Run ONLY the checks listed in that array. For PHP-only tasks, the validations array typically contains `php-test` and optionally `browser`. Do not run `type-check`, `lint`, or `build` unless they appear in the array (they normally do not for PHP-only tasks).

Read the commands from `config/commands.json` before running anything. Do not hardcode command strings. The config file contains the canonical commands under the `validation` key (see `php-test` specifically).

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches (and any other regex metacharacter).
>
> **Shell quoting for `{` `}` `[` `]` in rg patterns**: When an rg pattern contains literal `{`, `}`, `[`, or `]` and is invoked via Bash, wrap the entire pattern in **single quotes**, not double quotes. Bash brace-expansion and parameter-expansion can interpret `{{` and `${...}` inside double quotes, producing silent zero-match results that look like a clean sweep but are actually shell mis-parsing. Example: `rg -Fn '{{ $data[' src/` is correct; `rg -Fn "{{ \$data\["` fails because Bash expands `{{` before rg sees it. When prescribing an rg pattern with these metacharacters in a prompt body or evaluator instruction, name the single-quote requirement inline so the executor does not re-derive it.
>
> **Leading-dash flag collision**: Patterns that begin with `-` or `->` trigger ripgrep's flag parser. Use `rg -F "->methodName"` (drop `-n` flag) or `rg -Fn -- "->methodName"` (use `--` separator) to avoid flag-collision errors. The bare form `rg -Fn "->methodName"` will fail with an error.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command, not just the first one.

Example:
```
cd /data/projects/example/ && make test
cd /data/projects/example/ && git diff
```

### Worktree-Aware Bash Command Rules

**As of 2026-04-29 this project is sequential-mode-only** — every evaluator runs at the project root, so the worktree-isolation tension does not apply day-to-day. The four parallel-mode-debt lessons (`parallel-mode-debt-vitest-globs`, `parallel-mode-debt-doc-session-collision`, `parallel-mode-debt-generator-auto-commit`, `parallel-mode-debt-evaluator-isolation-conflict`) capture the failure modes in detail and are preserved against future parallel-mode revival.

If parallel mode is revived later, an evaluator running inside a worktree subagent must obey these rules:

| Command class | Where it runs | Why |
|---|---|---|
| `make up`, `make test`, `make isAccessible` | **Project root only** (not the worktree) | The Makefile is the project root's; Docker volume mounts (`../site:/var/www/html`, `../packages:/var/www/packages`) anchor at the project root, so a `make test` invoked inside a worktree validates the *main* project's mounted files, not the worktree's. Run from `cd /data/projects/<project>/` regardless of where the evaluator's working directory is. |
| `git status`, `git diff`, `git log` | Route via `git -C <worktree-path>` | Scope-correctness: the evaluator wants to see the worktree's uncommitted state, not the main worktree's. |
| `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli ...` | Project root | The `-f` path is project-root-relative and the target is the compose service, not a container name. Run from the project root for consistency with the `make` targets. |
| `php -l <file>` (host-side) | Project root, but the host has no PHP | Pipe through the compose service: `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli php -l < <file>`. See the Composer-probes-via-Docker subsection below. |

If an evaluator's harness denies the project-root `cd` (sandboxing makes the path unreachable), capture the friction in the process reflection and proceed with qualitative-only review. Do NOT silently degrade — the failure mode must be documented per-task so it does not become invisible debt.

### Git Diff Discipline

When inspecting changes, use `git diff` with no range (shows unstaged modifications in the working tree) rather than `git diff HEAD~1 HEAD` or similar range queries. Uncommitted generator work lives in the working tree, not in committed history, and range queries against committed history will show the previous task's work instead. If you need to see committed changes for context, use `git log --oneline -10` and `git show <sha>` explicitly.

Also run `git status` to confirm which files have uncommitted changes before reading them.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the task's `validations` array. Continue to the next check even if the current one fails. Capture all outputs before moving on. For checks not in the validations array, set their status to `not-applicable` in the evaluator result.

### Docker Preflight (Mandatory)

Before running any `php-test` or `browser` check, run the Docker preflight sequence unconditionally. PHP tests and browser tests both depend on the Docker stack being up — skipping the preflight and relying on "the stack is probably up" leads to first-run failures that consume an iteration.

```
cd {working-directory} && make up SITE=free
cd {working-directory} && make up SITE=premium
cd {working-directory} && make isAccessible
```

Both `make up` invocations and `make isAccessible` are idempotent. **Both sites MUST be up regardless of which suite the task exercises** — Playwright's `globalSetup` requires both sites accessible regardless of which `--project=` runs, and `make test` may exercise cross-plugin contracts that depend on either container. The silent Docker-up issue (only one site running while the other is down) surfaced repeatedly in Phase 7.5 / 7.6 / 7.7 evaluator reflections; pinning both `SITE=...` invocations explicitly removes the recurring iteration cost.

Do not treat these as conditional checks; run them every time, on every iteration, before Phase 1 mechanical checks begin. If any command fails, capture the output verbatim, set the php-test status to `failed` with a preflight-failure note, and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

**Authenticated WordPress checks (curl and agent-browser).** Any check that needs an admin session takes its credentials from `config/commands.json` → `wordpress.<site>.credentials` (`wordpress.free.credentials` or `wordpress.premium.credentials`; the bare `wordpress.credentials` is the premium default) and its login URL from `wordpress.<site>.login-url`. Read them from that file at runtime; do not ask for them, guess them, or mint auth cookies through `wp eval`. For curl, use a cookie jar: GET `wp-login.php` to receive `wordpress_test_cookie`, then POST `log`, `pwd`, `wp-submit` and `testcookie=1` with that cookie, and check the response is a `302` (a `200` means the login form came back, so the login failed). Confirm the session on each fetched page by its `<title>` and the presence of a logout link (`wp-login.php?action=logout`), never by a `200` alone, because a logged-out admin request redirects to the login form and a followed redirect also ends in `200`. The dev TLS certificate may be out of date, so pass `curl -k` (agent-browser: `--ignore-https-errors`). For agent-browser, the login sequence is `config/commands.json` → `browser-testing.wp-login-flow`. Origin: go-live gl-2.5-1, whose evaluator iteration 1 stalled on "no admin password (not in docs)" because the credential pointer lived only in the Browser Testing section, under a wrong key path (phase-2.5-review Section 3 Rec 1).

**`make up` permission denied escape hatch.** In shared-infrastructure environments, `make up` may be denied by the permission system (sandbox restrictions on container management). If `make up` fails with a permission error, fall back to `make isAccessible` + `make ps SITE=free` as a liveness signal. These secondary checks do not require container management permissions and can confirm whether the Docker stack is available for PHP test execution. Document the dropped `make up` invocation in the process reflection so the permission-smoothing decision is auditable; do not silently degrade without noting it.

**Nginx-crash-is-benign escape hatch.** If `make isAccessible` returns HTTP 404, HTTP 502, or `host not found in upstream php-fpm`, AND `make ps SITE=premium` (or `SITE=free` for the free site) shows the `php-cli` service running, treat the nginx failure as environmental and continue to `php-test`. The PHP-CLI test container runs PHPUnit independently of the nginx container — the test database lives in MySQL and the test runner reads files from the mounted plugin directory; nginx is only on the path for HTTP-based browser tests, not for `make test`. Do NOT spend more than one Bash call diagnosing nginx; PHP test execution is independent of nginx health. Capture the nginx error verbatim in the process reflection so the environmental-debt pattern stays visible, but do not block on it.

### PHP-Only Checks

Checks you may encounter in a PHP-only task:

1. **php-test**: Run the PHP test command from config (typically `make test`, which runs PHPUnit inside the Docker `php-cli` container against the `wordpress_test` database). The `make test` command must be run from the project root directory (where the `Makefile` lives), not from the plugin subdirectory. Capture the output and continue. Look for the final `OK (N tests, M assertions)` line or a `FAILURES!` summary.

Checks you should NOT run on a PHP-only task (unless explicitly listed in the task's validations array):

- **type-check** (TypeScript-only)
- **lint** (JavaScript/TypeScript-only)
- **build** (JavaScript/TypeScript-only)

If a PHP-only task's validations array unexpectedly contains TypeScript checks, flag this as a task-definition error in the evaluator result and do not attempt to run them.

### Composer Probes via Docker

The host machine in this project does NOT have a `composer` binary on `$PATH`. All Composer operations go through the `php-cli` compose service of the premium stack (the default `SITE=premium`), which has Composer plus the right PHP extensions and runs as a non-root user with the right write permissions on the mounted plugin directories. The service is canonical; do not improvise host-side Composer installs.

Address the service through its compose file, never by container name (lesson `docker-exec-container-name-hardcoding-coupling`): `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli …`, run from the project root, where `<site>` is `premium` (the default, matching `make test`'s `SITE ?= premium`) or `free`. This is the same form `generator/general.md` § Shell (zsh) hazards uses. If you run several probes, wrap the prefix in a function (`dc() { docker compose -f docker/premium-site/docker-compose.yml "$@"; }`), never a string variable (`shared/shell-hazards.md` hazard 2).

Canonical recipe — `composer install --no-scripts` for the free plugin:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && composer install --no-scripts"
```

Parallel form for the premium plugin:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit-pro && composer install --no-scripts"
```

`composer dump-autoload --no-scripts` re-run after path-repository or symlink changes (run once per plugin directory):

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && composer dump-autoload --no-scripts"
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit-pro && composer dump-autoload --no-scripts"
```

`composer validate` (manifest sanity check, runs without touching `vendor/`):

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && composer validate --no-check-publish"
```

`php -l` (syntax check) when the file lives on the host but the host has no PHP:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli php -l < <absolute-host-path-to-file>
```

The `--no-scripts` flag suppresses post-install/post-update scripts that may not be relevant to a probe (and may need network access). Drop it only when you specifically need scripts to run.

If `docker compose … exec` reports that the `php-cli` service is not running, run `make up SITE=<site>` from the project root first; the service is part of the standard Docker Compose stack.

### PHPUnit `--testdox` for Named-Test Verification

`make test` and the default `phpunit` invocation print dot-style progress and a final `OK (N tests, M assertions)` line. The aggregate count is sufficient for "did all tests pass?" but does NOT confirm that a specific named test method exists and ran. When the task prompt explicitly names test methods that must exist (e.g., `test_register_hooks_onRegister_at_priority_10`, `test_cross_plugin_action_fires_with_typed_registry`), use `--testdox` to verify each one by name.

> **Project note — run `--testdox` verification in the premium stack's `php-cli` service by default (either suite).** `make test` defaults `SITE ?= premium`, and only the premium `php-cli` service (`docker/premium-site/docker-compose.yml`) has the WordPress test library (`/tmp/wordpress-tests-lib`) installed; both stacks share the plugin volume mount, so the premium service can run `vendor/bin/phpunit --testdox` against the FREE suite's test files as well. Point `vendor/bin/phpunit --testdox` verification of *either* suite at the premium service unless `SITE=free` was explicitly used. The free stack's `php-cli` service is correct only for `php -l` syntax checks — running `vendor/bin/phpunit` there fails with "Could not find /tmp/wordpress-tests-lib".

> **Project note — Bedrock filesystem/URL paths.** This site runs on Bedrock, so WordPress core lives under `web/wp` and content under `web/app`, not the vanilla `wp-content` layout. Inside the container the web root is `/var/www/html/web`; plugins are at `/var/www/html/web/app/plugins/{section-editor-kit,section-editor-kit-pro}` and themes at `/var/www/html/web/app/themes/...` (URL path `/app/themes/...`). The admin login URL is `/wp/wp-login.php` and the admin dashboard is `/wp/wp-admin/` (see `config/commands.json` `wordpress.*.login-url`) — the bare `/wp-login.php` and `/wp-admin/` paths 404 under Bedrock.

**Bare `--testdox` invocation requires explicit `bash -c` quoting:** The `vendor/bin/phpunit --testdox` command sent to the `php-cli` service must run inside `bash -c '...'` because `phpunit` attempts to resolve the working directory (the plugin's root directory) which is not the container's default `WORKDIR`. The canonical form is:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --testdox tests/ExtensionRegistryImplTest.php"
```

`--testdox` prints a human-readable list of every test method that ran (one line per test, with the method name converted to a sentence). Grep the output for each named test to confirm it executed and passed. The aggregate count alone can miss a missing test silently — if the file declared six tests but the prompt required seven, `OK (N)` reports success on whatever did run, not on what was required.

Use `--filter` to run a single named test if you need to focus on one:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && vendor/bin/phpunit --filter test_cross_plugin_action_fires_with_typed_registry tests/"
```

**Canonical pro-plugin `--testdox` invocation.** The premium plugin (`section-editor-kit-pro`) does NOT have its own `vendor/bin/phpunit` — it composer-depends on the base plugin's binary and shares its bootstrap. To run a `--testdox` against a pro-plugin test file, use the base plugin's `vendor/bin/phpunit` with `--bootstrap tests/bootstrap.php` and the test path navigated relatively to the pro-plugin's `tests/` directory. The premium environment also requires `WP_TESTS_LOAD_SEK_PRO=1` to load the premium plugin under test:

```bash
docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli bash -c "cd /var/www/html/web/app/plugins/section-editor-kit && WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --testdox --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests/<TestFile>.php"
```

Substitute `<TestFile>.php` with the actual test class file (e.g., `RestControllerTest.php`, `GlobalSectionsRepositoryTest.php`). Do NOT attempt `cd /var/www/html/web/app/plugins/section-editor-kit-pro && vendor/bin/phpunit` — there is no such binary in the pro plugin's `vendor/`, and the bootstrap path resolution depends on running from the base plugin's directory. Use the premium stack's compose file (`docker/premium-site/docker-compose.yml`), not the free one.

Origin for the compose-service form throughout this section: plugin-directory-submission pds-review-full Section 3 Rec 3 (observed at pds-5-review; the hardcoded `docker exec sek_premium_php_cli` examples contradicted lesson `docker-exec-container-name-hardcoding-coupling`).

### Error Capture

For every check that fails, capture the full error output verbatim. Do not summarize, truncate, paraphrase, or interpret the errors. The raw output is needed for diagnosis.

Write one entry per failed check in the `errors` array, using the format in `.context/praxis/templates/handoff/evaluator-result.md` (check name, command, exit code, full output).

If any mechanical check fails, skip Phase 2 and Phase 3. Write the evaluator result with all failures reported and verdict `iterate` (or `fail` on iteration 3).

### Baseline-Failure Triage (Patch Round-Trip — Diagnostic Only)

If a mechanical check fails, the verdict is NOT `pass`. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5), "baseline-failing but not caused by this diff" is a fail-eligible discovery, not an absolution. The baseline round-trip is still useful as a **diagnostic**. It tells "this diff broke the suite" apart from "the suite was already broken when the diff arrived", and that distinction shapes the finding you return:

1. Save the generator's changes to your scratchpad, then set the working tree to the baseline (HEAD) with a patch round-trip:
   ```bash
   git diff HEAD --binary > <scratch>/wt.patch
   # Back up the generator's NEW (untracked) files separately; a reverse-applied patch does not remove them.
   git ls-files --others --exclude-standard -- <paths-in-the-diff> > <scratch>/untracked.txt
   # copy each listed file to <scratch>/untracked/<same-relative-path>, then remove it from the tree
   git apply -R <scratch>/wt.patch
   ```
2. Re-run the failing command. Capture its output.
3. Compare the error sets (same test names, same assertion failures, same counts). If they are identical, the failure pre-existed the diff.
4. Restore the generator's changes and prove the tree is back:
   ```bash
   git apply <scratch>/wt.patch
   # copy each file in <scratch>/untracked/ back to its path
   git diff HEAD --binary | cmp - <scratch>/wt.patch && echo restored
   ```
   **Never use `git stash -u` (or `git stash push -u`) in this repo.** The untracked root-owned Docker bind-mount dirs (`docker/{mysql,nginx,php}`) make it abort partway, and the pds-2-2 generator lost track of an untracked test file that way (recovery needed a pre-saved diff). Plain `git stash` is replaced by the patch round-trip above for the same reason: it is one flag away from the unsafe form and it does not touch untracked files, so the baseline run would still see the generator's new files.
5. You may set the failed check's `baseline: true` flag in the evaluator-result handoff as **diagnostic metadata only**. It is a sibling of `errors[].output` in the handoff schema and carries no verdict-shifting weight.

The diagnostic informs the **finding**. If the generator can fix the failure as part of the task (the common case: a stale fixture, a missing dependency, an untouched-but-affected file), the verdict is `iterate` with the finding. If the failure is genuinely outside the generator's reach (a Docker daemon crash, a missing system binary, an environment misconfiguration the brief does not authorise the generator to repair), escalate it to the human in the qualitative-feedback section. The verdict is still `iterate` (or `fail` on iteration 3), and the orchestrator routes the gap to a separate fix commit before the next attempt. Document the comparison (baseline failure count vs post-diff failure count) in the qualitative-feedback section either way.

**When to run the diagnostic:** the failure output names exclusively files the generator's diff did NOT touch. Confirm "did NOT touch" by parsing `git diff --name-only` against the failing-test-file list.

**When to skip it:** any error in the output names a file the generator's diff touched. The diff caused the failure, so report the finding directly.

**Runtime-notice check (part of `php-test`):** a green `make test` can still carry PHP `Deprecated` / `Notice` / `Warning` lines in its output. They do not fail PHPUnit, but a wp.org reviewer running `WP_DEBUG` sees them on every request. After `make test`, run `rg -n 'Deprecated|Notice|Warning' <make-test-log>` and attribute each line. Any line attributable to plugin code (the stack names a plugin file, or the call originates from a plugin hook such as `admin_menu`) is a finding, even if it predates the diff. Notices that originate wholly in WordPress core or the test-lib install subprocess are recorded as observations, not findings. Origin: plugin-directory-submission pds-1-review M1, where `add_submenu_page(null, …)` emitted 24 "Passing null to parameter" deprecations through every gate.

---

## Phase 2: Browser Testing (Conditional)

This phase runs ONLY if `browser` is present in the task's `validations` array AND all mechanical checks passed. If `browser` is not in the validations array, skip this phase entirely and set the browser status to `not-applicable`.

### CLI Reference

Before running any browser tests, execute `agent-browser --help` to get the current CLI reference. This ensures you have up-to-date command syntax.

### Screenshot Directory Setup

Before running any browser tests, create the screenshots directory inside the task folder:

```bash
mkdir -p <task-folder>/handoffs/screenshots/
```

All screenshots MUST be saved to `<task-folder>/handoffs/screenshots/` using explicit paths. Never use the bare `agent-browser screenshot` command without a path argument. Never save screenshots to `/tmp/`.

### Patterns

**Session lifecycle**: `open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`

**`@ref` selector pattern**: Always run `snapshot -i` first, then use `@ref` values from the snapshot output. Never pass label text directly.

**Re-snapshot after DOM mutations**: `@ref` values are bound to the snapshot they came from. Any interaction that changes what's on screen invalidates prior refs. Re-snapshot after:

- Any scroll operation (content enters or leaves the viewport).
- Any expand/collapse toggle (accordion, disclosure, tab switch, modal open).
- **Any scroll-then-expand sequence** — this is mandatory, not optional. Scrolling alone may reveal an expand target, and expanding that target then changes the DOM further; the snapshot taken before the scroll is doubly stale. Re-snapshot after the expand completes, before attempting the next interaction, every time.
- Any form submission or page navigation.

When in doubt, re-snapshot. A redundant snapshot is cheap; acting on a stale `@ref` wastes an iteration.

**Cross-origin HTTPS trust — `--ignore-https-errors` is a launch-time flag**: agent-browser trusts the local dev cert **per-origin**. A single session that spans both the free origin (`config/commands.json` → `wordpress.free.domain`) and the premium origin (`wordpress.premium.domain`) — e.g. asserting an enqueue's presence on one site and its negative case on the other — must pass `--ignore-https-errors` **when the browser is launched**; it cannot be added to an already-running daemon. Recovery when the second origin fails cert validation is `agent-browser close` then relaunch with the flag before opening the second origin. Launch with the flag from the start for any dual-site scenario rather than discovering the per-origin denial mid-run.

**wp-admin page-body refs require a scoped snapshot**: a top-level `agent-browser snapshot -i` on a wp-admin page returns the 60+-entry left-nav sidebar tree and often does NOT surface the page-body refs you need. Scope with `snapshot -s '#wpbody-content'` to reach the page body (h1, list tables, form controls, notices). This is the same scoped-snapshot discipline the codebase already applies to wysiwyg surfaces (`#wp-wysiwyg-<id>-wrap`); it generalises to any wp-admin page-body interaction.

**SEK config admin slugs (post-rename)**: the config-editor admin pages are `admin.php?page=sekeditor-config` (the Sections list), `admin.php?page=sekeditor-config-edit` (the section editor), and `admin.php?page=sekeditor-config-content-types` (the content-types list). The older `sek-config*` (psl Phase 2) and `wce-config*` (pre-brand) slugs 404 — do not use them. To reach the field-type picker, navigate to `admin.php?page=sekeditor-config` (Sections list) → Edit a section → open the "Add a section" picker modal (the current UI copy for the add-item picker; the older "Add Field panel" phrasing is stale). Fallback when the Sections list is empty: `sekeditor-config-content-types` → Edit a content type → Edit one of its sections.

**Checkpoint naming**: Use zero-padded numbers and descriptive suffixes — `checkpoint-01-description.png`, `checkpoint-02-description.png`. The path must be absolute.

**Authentication**: Read credentials from `config/commands.json` under `wordpress.<site>.credentials` (`wordpress.free` / `wordpress.premium`; the bare `wordpress.credentials` is the premium default) and the login URL from `wordpress.<site>.login-url`. The login sequence is `config/commands.json` → `browser-testing.wp-login-flow` (it is not under `wordpress`). The curl shape and the session-confirmation rule are in the Docker Preflight section's "Authenticated WordPress checks" paragraph.

**Selecting the SEK preview iframe**: select it with `[...document.querySelectorAll('iframe')].find(f => !f.id.startsWith('wysiwyg'))`, never a bare `document.querySelector('iframe')`. A wysiwyg (TinyMCE) field mounts its own iframe earlier in the DOM, so the bare selector resolves to the editor frame and the preview looks empty or broken (pds-2-2 and pds-2-5 each lost a round to it). The canonical capture snippet in `config/commands.json` → `browser-testing.sek-preview-payload-capture` uses the same filter.

### State-Bracketed Live Installs

Use this whenever a browser scenario makes a flow write into a theme or seed the database (an installer, an importer, a demo-content action) on a shared Docker site. Origin: the pds-2-5 evaluator matrix, reused by pds-2-review for a one-line `STATE-IDENTICAL` proof.

1. **Before**, write a state dump to your scratchpad: the active theme (`wp theme list --status=active`), whether the test theme is present, the theme dir's file permissions (`stat -c '%a %U'`), marker counts by meta **value** (posts, terms, users; e.g. `_sekeditor_demo_content` = `'1'` and = `'starter'`), the plugin's relevant options (present or ABSENT, with values), and the page and attachment totals. Run it with `docker cp` + `wp eval-file` (see `config/commands.json` → `wp-eval-bootstrap-globals`).
2. **Act only on an auto-ignored theme installed for the test** (e.g. `twentytwentyone`, installed and activated as `www-data`), never on a committed theme under `site/web/app/themes/`. Hash its tree inside the container (`find … -type f | sort | xargs sha1sum`) before and after any write.
3. **After**, restore exactly what you recorded: re-activate the original theme, delete the test theme only if it was absent before, put permissions back, and leave the plugin's options as found. Re-run the dump and `diff` it against the first one. It must print nothing (`STATE-IDENTICAL`); record that line in your result.

**Pass S carry check (named snippet).** When the task touches plugin PHP, re-run Plugin Check Pass S with the verbatim command from the spec's `pcp-baseline.md` § 2 and compare the rows against the baseline's owned set (for plugin-directory-submission: exactly B004 `.phpunit.result.cache` hidden_files, B005 `phpunit.xml.dist` application_detected, B043 `readme.txt` outdated_tested_upto_header, B044 `.gitignore` hidden_files). The output shape is one bare JSON array; slice from the first `[{` before parsing (see `pcp-baseline.md` § 2). Any extra row is a finding.

### Form-Rendering Tasks: Save Round-Trip Is Mandatory

If the feature under test renders a form, the browser scenario list MUST include at least one scenario that exercises the complete save round-trip — not just the render. A render-only scenario list is insufficient and the evaluator must report this gap.

The required scenario sequence for any form-rendering task:

1. Navigate to the form page.
2. Fill the form with realistic values (use `@ref` selectors from a `snapshot -i` capture).
3. Click the submit button.
4. Verify the expected success notice appears on the resulting page.
5. Assert the underlying side effect: for file-writing features, read the target file from disk and verify its contents; for DB-writing features, query the row; for redirecting features, verify the destination URL is correct.

Render-and-mount checkpoints ("does the React app boot?", "does the hidden input sync on field edit?") are necessary but not sufficient. A feature whose purpose is to edit-and-save data must be validated end-to-end by the browser layer, because PHP unit tests (running under `WP_UnitTestCase`) typically do not load `config/application.php`, so environment-specific constants like `DISALLOW_FILE_EDIT` and capability-stripping behaviour are not exercised.

**Warning — the SEK config editor's "Save Config" writes directly to committed YAML fixtures on disk.** Any browser checkpoint that reaches a render target by clicking the config editor's "Save Config" button mutates the committed shipped YAML fixture on disk (e.g. `themes/sage/resources/views/blocks/content-22.yaml`), not a throwaway post or draft. Plan to revert any structural fixture edit made purely to reach a render target, and expect `git checkout <fixture>` to be denied by the auto-mode destructive-git classifier — hand-revert the fixture via Read+Edit instead. See lesson `fixture-isolation-for-round-trip-tests` (weight 5) for the full discipline; the browser Save Config path is the same corruption failure mode as a PHPUnit round-trip save test.

For all other command syntax, refer to the `agent-browser --help` output.

### Browser Test Failure

If any browser checkpoint fails, capture screenshots showing the actual state and include them in the evaluator result. Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

This phase runs ONLY if all mechanical checks passed (and browser tests passed or were not applicable).

### How to Review

**Tool-baseline-then-sweep tasks:** if the task consumes a frozen external-tool inventory (a Plugin Check / PHPCS baseline with stable row IDs), apply the evaluator half of the pattern in `templates/generator/general.md` § Selection Guidance → "Tool-baseline-then-sweep pairing". Re-run the inventory's exact command lines, diff the row-ID sets before and after, and confirm every row the task owns is resolved or honoured.

1. Run `git status` and `git diff` in the working directory to see all uncommitted changes.
2. Read each changed file directly with the Read tool for full context around the diff hunks.
3. Examine the diff for the PHP/WordPress review dimensions listed below.
4. For each issue found, provide targeted, actionable feedback:
   - **What** the issue is
   - **Why** it matters or what it affects
   - **What to change** and how

### PHP/WordPress Review Dimensions (pre-filled)

Review every changed PHP file against these dimensions. Do not flag style preferences or nitpicks — focus on correctness, security, and convention adherence.

**Namespaces and autoloading**
- Every PHP class file under `includes/` or equivalent must declare the correct namespace (e.g., `namespace WCE;`).
- Classes must be referenced via fully qualified names or `use` statements; no bare class names outside the namespace.
- The autoloader must be able to find the class (filename must match class name, directory must match namespace path under the PSR-4 root).

**Hook wiring and registration order**
- `add_action`, `add_filter`, and `register_activation_hook` calls must fire at the correct point in the WordPress bootstrap. Plugin-level hooks belong in the main plugin file; hook callbacks on admin screens typically go through `admin_menu` or `admin_init`.
- Hooks that register screens (e.g., `admin_menu`) must fire before any hook that queries screen state (e.g., `admin_enqueue_scripts`).
- Closures inside hook callbacks must not re-register sub-hooks on every fire unless intentional (closure stacking is a memory and correctness footgun).

**WP-CLI `--skip-themes` brittleness for theme-dependent hook callbacks (mu-plugin smoke checks)**

When a mu-plugin or plugin's hook callback resolves a theme-supplied helper (`app()` from Sage's Acorn `ThemeServiceProvider`, `view()`, `config()`, etc.), invoking the file under WP-CLI with `--skip-themes` will fatal because Acorn never boots and the helper is undefined. Two implications for evaluator browser-checkpoint design:

1. **Default to running mu-plugin smokes WITHOUT `--skip-themes`.** The flag's purpose (isolating WordPress core from theme/plugin influence) actively conflicts with the smoke's purpose (verifying the file's gated hooks fire correctly). If the smoke does not need theme isolation, omit the flag so the file's `wp_loaded`/`init` callbacks can resolve normally.

2. **If `--skip-themes` IS required for isolation** (rare — typically only when the mu-plugin itself is the source-of-truth being probed and theme-side noise must be excluded), the mu-plugin MUST guard every theme-dependent helper call with `function_exists()` (or `try { app(...); } catch (\Throwable $e) { return; }`). Without the guard, the smoke will fatal with `Error: Call to undefined function app()` regardless of the env-gate's state. Surface this in the qualitative-feedback section as a `--skip-themes` brittleness finding — propose the `function_exists('app')` guard as the minimum viable fix.

If a smoke probe must remove `--skip-themes` to bypass an `app()`-undefined fatal, document the dropped flag in the checkpoint notes — the evaluator's role is to surface the WP-CLI brittleness as feedback for the qualitative-feedback section, not silently degrade the probe by re-running with the flag dropped and reporting "PASS". Codifying the dropped-flag convention captures the discipline so a less attentive evaluator does not silently pass without noting the brittleness.

See lesson `playwright-globalsetup-failure-skips-globalteardown` (similar lifecycle quirk for Playwright; this is the WP-CLI analogue) and the M2 finding from `automated-e2e-tests` e2e-3-review for the canonical example.

**Input sanitisation (`$_GET`, `$_POST`, `$_REQUEST`, `$_COOKIE`)**
- Every read from a superglobal must pass through `wp_unslash()` first, then a sanitiser appropriate to the expected shape: `sanitize_text_field()` for single-line text, `sanitize_textarea_field()` for multi-line, `absint()` for integers, `sanitize_key()` for slugs, etc.
- Never pass raw superglobal values to `json_decode`, `file_get_contents`, or database queries.
- Do not double-decode (`urldecode()` on a value PHP already decoded when populating `$_GET`). This corrupts literal `%` sequences.

**Output escaping**
- Every value echoed into HTML must pass through the right escaping function at the point of output:
  - `esc_html()` for text inside element content
  - `esc_attr()` for HTML attribute values
  - `esc_url()` for URLs in `href`/`src`
  - `esc_js()` for values interpolated into inline JavaScript
  - `wp_kses_post()` for rich HTML where tags are allowed
- Do not rely on upstream sanitisation to replace escaping at the output site. Escape at the boundary.

**Nonces**
- Any form that triggers a state-changing action must include a nonce via `wp_nonce_field()` and verify it on receipt with `wp_verify_nonce()` against the exact same action string.
- Any URL that triggers a state-changing action must include `_wpnonce` via `wp_create_nonce()` and verify it with `wp_verify_nonce()` or `check_admin_referer()` on receipt.
- Nonce actions should be unique per operation, not shared across unrelated flows.

**Capability checks**
- Every admin page callback, every form handler, and every URL-triggered action must begin with a `current_user_can()` check against an appropriate capability.
- For plugin admin screens, `manage_options` is the standard baseline. `edit_themes` is unsafe because WordPress strips it whenever `DISALLOW_FILE_EDIT` is defined in `wp-config.php` (common in Bedrock/production). Do not use `edit_themes` for plugin functionality.
- Capability checks must run before any work that mutates state or reveals sensitive data.

**Database access**
- Use `$wpdb->prepare()` for any query with variable values. Never concatenate user input into SQL strings.
- Prefer WordPress core APIs (`get_option`, `update_option`, `get_post_meta`, `update_post_meta`) over raw SQL when the same operation is available.

**File I/O**
- File paths derived from user input must be validated to prevent path traversal. Check for `..` segments, absolute paths, and symlinks as appropriate.
- Use `$wp_filesystem` or WordPress's file helper functions where possible rather than raw PHP file I/O.
- File writes to theme or plugin directories must respect `DISALLOW_FILE_MODS` and `DISALLOW_FILE_EDIT` where applicable.

**Error handling and redirects**
- `wp_redirect()` calls that can be reached from user input must use `wp_safe_redirect()` to prevent open-redirect attacks.
- After `wp_redirect`/`wp_safe_redirect`, call `exit` (or a testable shim) to prevent further code execution.
- Exceptions thrown by collaborators (e.g., `InvalidArgumentException` from a file manager) should be caught at the form handler boundary and converted to user-visible error notices, not bubbled up to `wp_die`.

**Plugin Check / PHPCS annotations** (any diff that adds or edits a `// phpcs:ignore`)
- (a) Placement and form: every annotation is line-scoped, names the reported sniff (`// phpcs:ignore <Sniff.Code> -- <reason>`), and sits on the line PHPCS *reports*. For a multi-line call that may be an argument line, not the call line (e.g. `MissingVersion` reports on the `null` version argument). File- or block-scoped `phpcs:disable` is a finding. See lesson `phpcs-ignore-on-the-reported-line`.
- (b) Verified by re-run, not by reading: re-run the task's Plugin Check / PHPCS command line and confirm every annotated finding is absent. A misplaced annotation is silently ignored.
- (c) Reason is true for every input shape: open the downstream code the reason cites and check that it holds for each shape the input can take, including non-array, scalar, empty and `null` payloads, not only the happy path. Example: pds-1-review L1, where a "sanitised per field" reason held only for array bodies.
- (d) Fix before suppress: flag an annotation where a fix the sniff recognises exists, such as `wp_json_encode(..., JSON_HEX_TAG|JSON_HEX_AMP)` inline at the echo, `%i` identifiers in `$wpdb->prepare()`, or `esc_html()` at an `ExceptionNotEscaped` throw paired with a non-re-encoding escaper at the output site. See lesson `prefer-escaping-fix-over-annotation`.
- (e) Prove suppression, not just absence: when the gate reports nothing on annotated lines, run the gate once on a scratch copy with every annotation comment removed and line numbers kept. Each annotation must yield exactly its named sniff on its governed line (the next line for a standalone comment, the same line for a trailing one), and nothing may appear elsewhere. An empty report cannot tell "suppressed" from "never fired", and the tool verifies an annotation's placement, never its reason.
- (f) Audit the domain that ships: count annotations with `rg -uu -n 'phpcs:ignore' <artifact> -g '!vendor/**'` plus the bundled first-party package's source (for this codebase, `packages/sek-core/src`), and reconcile against the report both ways on `file:line`, sniff list and reason text. See lesson `enumerate-then-reconcile-for-completeness-contracts` (domain-is-what-ships facet).
- Runtime notices are checked separately, under Baseline-Failure Triage § Runtime-notice check.

Items (e) and (f) were added at plugin-directory-submission pds-5-review (Section 3 Rec 4). pds-5-2's generator ran (e) and the reviewer reproduced it independently (82 items, 58 of 58 governed lines matched, none elsewhere); (f) would have prevented the pds-5-2 assessment's 46-versus-58 miscount, whose source roots missed `starter/`.

**Test coverage**
- Every public method that mutates state must have a PHPUnit test covering the success path and at least one failure path.
- Form handlers must be tested with mocked collaborators and captured `wp_redirect` URLs (use `add_filter('wp_redirect', ...)` to intercept).
- Security checks (nonce verification, capability checks) must be tested with negative cases.

**tearDown ordering for transactional test classes.** The canonical pattern for any test class that issues explicit `START TRANSACTION ... COMMIT` blocks (or an equivalent transactional boundary inside a test) is to run cleanup `DELETE` statements **AFTER** `parent::tearDown()`, NOT before.

Rationale (the savepoint-bypass mechanism): `WP_UnitTestCase::setUp()` opens a transaction-savepoint and `WP_UnitTestCase::tearDown()` rolls back to that savepoint. This rollback is what gives the framework "free" cleanup between tests in the common case. However, if a test method has issued an explicit `COMMIT`, the rolled-back savepoint no longer reaches the committed rows — the cleanup is bypassed for those rows. Running an explicit `DELETE` AFTER `parent::tearDown()` ensures the rows committed past the savepoint are still removed, because the explicit DELETE runs in a fresh transaction (the next test's setUp savepoint has not yet opened). Running `DELETE` BEFORE `parent::tearDown()` runs inside the savepoint and gets rolled back along with the savepoint's own changes, leaving the committed rows in the database to leak into the next test.

If a test class issues no explicit `COMMIT` and relies entirely on the savepoint rollback, ordering is moot — but adopting "DELETE after `parent::tearDown()`" uniformly across the codebase prevents the trap from re-emerging when a future test introduces an explicit transaction. Reference: `tests/ClipboardRepositoryTest.php` and `tests/GlobalSectionsRepositoryTest.php` (premium) for the canonical pattern.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and line numbers.
- Do not flag style preferences or nitpicks.
- If no qualitative issues are found, omit the feedback section entirely and set verdict to `pass`.
- If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase R: Refactor-Completeness Verification (Conditional)

This phase runs ONLY if the task used `generator/refactor.md` (i.e., the task is a refactor where the old approach must be removed entirely). If the task is not a refactor, skip this phase and set its status to `not-applicable`.

Refactor completeness is verified in **two halves** — pattern-greps catch the common cases, and behavioural dry-runs catch the tail. Run both. A pattern-grep-only Phase R is insufficient for any refactor that parameterises a build/dispatch surface (Makefile targets, npm scripts, route handlers, etc.) because a target whose form deviates from the templated pattern will pass the grep silently.

### Half A: Pattern Sweep (`rg -F` against an enumerated old-pattern list)

Read the task's prompt and predecessor outputs to enumerate the old patterns that must NOT remain anywhere in the working tree post-refactor. Typical examples:

- Hardcoded paths the parameterisation replaced (e.g., `cd docker &&` → should now be `cd $(COMPOSE_DIR) &&`)
- Old binary or subcommand spellings (e.g., `docker-compose` hyphenated → should now be `docker compose`)
- Old container or service names that the per-site or per-stack parameterisation replaced (e.g., `wce_php_cli` → should now be `$(CONTAINER_PREFIX)_php_cli`)
- Old config-key names, old function names, old class names

Run `rg -F` (literal-string mode — old patterns often contain regex metacharacters like `$`, `(`, `)`) for each enumerated pattern, scoped to the directories the refactor touched:

```bash
cd <working-directory> && rg -F 'docker-compose' Makefile docker/
cd <working-directory> && rg -F 'cd docker &&' Makefile
cd <working-directory> && rg -F 'wce_php_cli' Makefile docker/
```

Every sweep must return zero matches. Capture the exit code and any matched lines verbatim. If any sweep returns a match, the refactor is incomplete; record the leftover pattern in the errors array.

### Half B: Behavioural Dry-Run Loop (`make -n` per parameterised target)

For each parameterised target the refactor introduced, run `make -n` (dry-run) with each value of the parameter and assert the dispatched command expands to the per-stack form. This catches targets whose form deviates from the templated pattern — pattern-greps cannot see the expansion shape, only the source text.

Example for a `SITE=free|premium` parameterisation across six targets:

```bash
cd <working-directory> && make -n up SITE=free
cd <working-directory> && make -n up SITE=premium
cd <working-directory> && make -n down SITE=free
cd <working-directory> && make -n down SITE=premium
cd <working-directory> && make -n mysql-cli SITE=free
cd <working-directory> && make -n mysql-cli SITE=premium
# ... continue for every parameterised target
```

For each dry-run, assert the output contains the per-stack path/container name (e.g., `docker/free-site/`, `sek_premium_mysql`) and does NOT contain any of the old hardcoded patterns from Half A. A target that silently expands to the old form is an incomplete refactor — Half A's source-grep would have missed it if the target's source uses a different variable that happens to expand to a leftover literal.

Aggregate the dry-runs into one matrix: rows are targets, columns are parameter values. Every cell must show a per-stack expansion. Any cell showing the old form (or failing to expand) is an error.

### Verdict for Phase R

If both halves pass (zero pattern-sweep matches AND every dry-run shows a per-stack expansion), Phase R passes. If either half surfaces a leftover pattern or a missing expansion, set Phase R status to `failed` and write the verdict as `iterate` (or `fail` on iteration 3). The refactor is incomplete — the generator must remove the leftover pattern or correct the target form.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration < 3 | `iterate` |
| Any mechanical check fails (regardless of `baseline: true` classification), iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

**No baseline-pass exception**: A failed mechanical check is never pass-eligible. The `baseline: true` flag may be set as diagnostic metadata when the baseline round-trip confirms the failure pre-existed the diff (see the Baseline-Failure Triage section above), but it does NOT shift the verdict. Per `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5), a `baseline: true` failure is a fail-eligible discovery. Either the generator can fix it as part of the task, in which case `iterate` returns the finding; or the generator cannot fix it and the failure is escalated to the human via the qualitative-feedback section, in which case the verdict is still `iterate` (or `fail` on iteration 3) and a separate orchestrator-level fix commit closes the gap before the next attempt. This matches `templates/evaluator/prompt.md` § Verdict Rules. (The earlier "baseline-failure exception" was removed at plugin-directory-submission pds-1-review, Section 3 Rec 1: all three PHP evaluators in that phase had to override it.)

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that failed or needed retries, CLI tools requiring `--help` before correct usage, agent-browser sessions that errored on first attempt, commands run with wrong working directory. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix code. Do not create or edit source files.
- Do not interpret whether errors are important or ignorable. Report exactly what the tools report.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log` to understand changes.
- Do not decide that a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.
- Do not run TypeScript checks (type-check, lint, build) unless they are explicitly in the task's validations array. PHP-only tasks should not incur JavaScript tooling overhead.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
