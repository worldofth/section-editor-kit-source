# Evaluator: psl-3-3 — The GitHub updater: update_plugins_github.com (basename guard, transient cache, force-check, fail-soft, package/version validation) and plugins_api View details

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a new PHP updater in the free plugin's `github` build. You run the PHP and release gates, confirm the class ships only in the `github` build, re-run the runtime-integration scenarios in a disposable sandbox, and review the code for the WordPress dimensions that matter to an HTTP client and two core filters, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-cross-source-parity.md`, the PHP evaluator's cross-source variant, selected by its rule in `templates/composition-diagram.md` (the task prescribes `cross-source-schema-parity`, the validations are PHP-only, and the PHPUnit test reads a shared fixture through a data provider). It inherits `php-evaluator.md` whole: the Docker Preflight (mandatory), PHPUnit `--testdox` named-test verification (one file per invocation), Error Capture, Baseline-Failure Triage (diagnostic only), PHP/WordPress Review Dimensions, verdict rules, process reflection and output format apply as written. Of its added blocks, apply the Cross-Source Parity Audit's test-case enumeration and no-fixture-case-hardcoded-in-test disciplines and its sentinel reason-string set check to `cases.json` and the validator's reason codes, and the briefed container-path live verification before `make test` (`docker compose -f docker/free-site/docker-compose.yml exec -T php-cli ls -la /var/www/html/web/app/plugins/section-editor-kit/tests/fixtures/update-json/`). Its pin-sentence, type-set membership and cross-plugin import blocks do not apply (no pin sentence and no typed set are prescribed; no cross-plugin import): say so in one line each. Its browser phase does not apply. It adds the Bespoke runtime-integration check from `.context/praxis/templates/evaluator/prompt.md` § Bespoke runtime-integration check (Optional), because the real risk is core's update path, which the unit tests stub.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-3/`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[php-test, release-free, plugin-check]`); `FREE/includes/Updater/GitHubUpdater.php`, `FREE/section-editor-kit.php`, `FREE/tests/Updater/GitHubUpdaterTest.php`, `FREE/tests/fixtures/update-json/cases.json`, `release-mirror/.github/README.md` (`git diff` for the changed files; the new files in full); core's `site/web/wp/wp-includes/update.php:508-600` and `site/web/wp/wp-admin/includes/plugin-install.php` (`plugins_api()`, `:145`).

Never run two of `package:free`, `check:package`, `release:free` or `plugin-check.sh` at once. One scratch dir from `mktemp -d`, printed, its literal path reused.

## Phase 1: Mechanical checks (collect-all, sequential)

1. Docker preflight (`make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free`).
1a. The briefed container-path check, before `make test`: `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli ls -la /var/www/html/web/app/plugins/section-editor-kit/tests/fixtures/update-json/` lists `cases.json`.
2. `make test`: both suites, totals recorded; attribute every `Deprecated`/`Notice`/`Warning` line (the template's Runtime-notice check). Then `--testdox` on `tests/Updater/GitHubUpdaterTest.php` alone (the template's free-suite invocation) and confirm every case the generator lists ran, including one yielded case per `cases.json` entry by name.
3. `git ls-files -- site/web/app/plugins/section-editor-kit/includes/Updater site/web/app/plugins/section-editor-kit/tests/Updater site/web/app/plugins/section-editor-kit/tests/fixtures` lists the three new files (intent-to-add counts); without it the packager would leave the class out.
4. `npm run release:free`: both channels `OK: every rule passed`.
5. By content, each with its exit captured: `unzip -Z1 build/github/section-editor-kit.zip > <scratch>/gh.txt` then `rg -c -F 'section-editor-kit/includes/Updater/GitHubUpdater.php' <scratch>/gh.txt` is `1`; the same on the `wporg` ZIP prints nothing with exit 1; `unzip -p build/github/section-editor-kit.zip section-editor-kit/vendor/composer/autoload_classmap.php | rg -c -F 'Updater\\GitHubUpdater'` is at least 1 and the `wporg` classmap has none; neither ZIP contains `tests/`.
6. `bash scripts/plugin-check.sh`: exit 0; read every pass in `build/pcp-report.json`: no `plugin_updater_detected`, no `update_modification_detected`; A and A_repo carry no first-party prefix item; V and V_repo carry only the accepted "sekeditor/theme" WARNING (psl-2-7 decision-1). The gate's own counts (plugin_repo ERRORs in A_repo, under `vendor/section-editor-kit/` in V_repo, under `src/` in K_repo) are 0, apart from the known `inlined_react_dom` if present; the ungated per-pass counts equal psl-3-1's recorded run (Phase 2 baseline: A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0). A difference is a finding to explain.

## Phase 2: Plugin Check patterns against the shipped main file

The loader line ships in the `wporg` build. Extract the eight plus three patterns from the installed `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php` (`:188-197`, `:233-237`) and run each against `build/wporg/section-editor-kit/section-editor-kit.php` and against `FREE/includes/Updater/GitHubUpdater.php` (case flags as in the file): zero hits in the main file is required; a hit in the class is a Medium finding (the `github` build is not judged by Plugin Check, but a clean class costs nothing and keeps a future scan quiet). The class name does not match `class [A-Z_]+_Plugin_Updater` (case-insensitive).

## Phase 3: Bespoke runtime-integration check (the `github` ZIP in a disposable WordPress)

Re-run the generator's scenarios yourself; do not rely on its output. Run each command as its own Bash call:

1. `ss -ltn 'sport = :8089' | tail -n +2` prints nothing (a line means something holds the port: stop and record it; do not kill it).
2. `bash scripts/pro-sandbox.sh up; echo "exit=$?"` (Bash timeout at least 600000 ms). If it fails only on the Freemius egress check, record it verbatim and use the Read-verify fallback (`evaluator/prompt.md` § Read-verify fallback) against the generator's recorded scenario output, saying so; any other failure is recorded and the teardown still runs.
3. `bash scripts/pro-sandbox.sh install-free "$PWD/build/github/section-editor-kit.zip"; echo "exit=$?"`, then `bash scripts/pro-sandbox.sh wp plugin list --fields=name,status,version` shows `section-editor-kit active 1.0.0`.
4. For each scenario, write a PHP snippet (no `<?php` tag) to a scratch file and run `bash scripts/pro-sandbox.sh wp eval "$(cat <file>)"`. Core POSTs to `api.wordpress.org/plugins/update-check/1.1/` first and returns before its `Update URI` loop when that fails (`site/web/wp/wp-includes/update.php:472-488`), so each snippet's `pre_http_request` filter answers that URL with a 200 and the body `{"plugins":[],"translations":[],"no_update":[]}` as well as the `update.json` URL (counting calls to each), and passes every other URL through. Each snippet deletes the updater's cache transients and `update_plugins`, adds the filter, calls `wp_update_plugins()`, and prints SEK's entry in `response` or `no_update` (`new_version`, `package`, `slug`) and the call counts:
   - **A.** valid manifest at `9.9.9`: under `response`, `new_version` `9.9.9`, `slug` `section-editor-kit`, one call;
   - **B.** valid manifest at `1.0.0`: under `no_update`;
   - **C.** package on `evil.example`: absent from both, and a failure is cached;
   - **D.** package `http://github.com/worldofth/section-editor-kit/releases/download/9.9.9/section-editor-kit.zip`: absent from both;
   - **E.** the cache: run A, then call `wp_update_plugins()` again after deleting only `update_plugins` (not the updater's cache): zero new requests to the `update.json` URL;
   - **F.** a foreign plugin: in the same snippet, call `apply_filters('update_plugins_github.com', false, [], 'other/other.php', [])` and a non-false first argument with the same foreign file: both returned unchanged (`===`);
   - **G.** after `require_once ABSPATH . 'wp-admin/includes/plugin-install.php';` (WP-CLI does not load it), `plugins_api('plugin_information', ['slug' => 'section-editor-kit'])` under the A stub with a changelog holding `<ul><li>x</li></ul><script>y</script>`: an object, `version` `9.9.9`, `download_link` equal to the package, the `<ul>` kept and the `<script>` gone; for slug `hello-dolly` the result is not SEK's object;
   - **H.** no `update.json` stub (the live URL; keep the wordpress.org stub so the result depends on GitHub only): record the HTTP status the updater saw, where SEK lands and whether a failure was cached, as found. At task creation the latest mirror release (1.0.0) has no `update.json`, so a cached failure and no update are the likely result; record what happens (lesson `live-checks-read-served-bytes`).
5. `bash scripts/pro-sandbox.sh down; echo "exit=$?"`, then `curl -sS -o /dev/null -w '%{http_code}\n' --max-time 5 http://127.0.0.1:8089/; echo "curl exit=$?"` (exit 7, `000`) and `docker ps --filter name=sek-pro-sandbox --format '{{.Names}}'` (empty). Always run this step (lesson `server-process-discovery-is-port-keyed`).

A scenario whose result differs from the expectation is a High finding (the updater misbehaves under core), unless it is H, which is recorded as found.

## Phase 4: Qualitative review (PHP/WordPress dimensions tuned to this class)

- **Hooks.** Exactly two filters; argument counts match core (`10, 4` and `10, 3`); the basename guard compares `plugin_basename()` of the main file; the first argument is returned unchanged on every non-SEK path and on every failure path of `plugins_api`.
- **HTTP.** `wp_safe_remote_get`, a timeout of 5 seconds, the `releases/latest/download/update.json` URL, never `api.github.com`; status and JSON-object checks before use; no `sslverify` override.
- **Validation.** One method holds the rules; `wp_parse_url`, exact host equality (never `str_contains`/`str_ends_with` on the host), path prefix check, a semver regex anchored at both ends; the reason codes match the fixture.
- **Cache.** Site transients with the success and failure TTLs the spec names (12 hours; about 1 hour); names that match no Plugin Check pattern; force-check read through a documented, sanitised, read-only path.
- **Output.** `sections` through `wp_kses_post`; no other HTML output; no annotation used where a code fix exists (lesson `prefer-escaping-fix-over-annotation`).
- **Inertness.** If `register()` checks the plugin's own `Update URI` header, dev sites add no filter (a dev-site request: `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli wp eval 'global $wp_filter; echo isset($wp_filter["plugins_api"]) ? count($wp_filter["plugins_api"]->callbacks) : 0;' --path=/var/www/html/web/wp` or the equivalent per `commands.json` → `wp-eval-bootstrap-globals`; compare with and without the class, or read the code path). If it does not, the handoff says why.
- **The main file.** One new constant and one guarded loader; nothing else changed (`git diff`).
- **Tests.** The data provider yields from `cases.json` (no hard-coded fixture case); the "no request" assertions count calls; hook-registration assertions read `$GLOBALS['wp_filter']`, not a `has_filter` count.
- **README.** § Updates is true for 1.0.1+ installs, says 1.0.0 installs need one manual upgrade, keeps the WordPress.org sentence a plan, and changes no other line; the `For psl-5-1:` line names `docs-site/src/content/docs/getting-started/download.mdx`.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
make_test: <free totals; premium totals>
github_has_updater: <yes|no>; wporg_has_updater: <yes|no>
plugin_check_wporg: <exit; gate result line>
sandbox: <A..H results in one line, or read-verify fallback: reason>

Then one entry per check (command, exit, verbatim output on failure), the pattern results, the scenario outputs verbatim, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
